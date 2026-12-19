import csv
import json
import math
import re
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUTPUT_PATH = ROOT / "public" / "data" / "app_data.json"

EXPECTED_COLUMNS = {
    "bdms.csv": ["BDM Code", "Name", "Territory", "Phone", "Joined"],
    "outlets.csv": [
        "Outlet Code", "Outlet Name", "Type", "Town", "Owner Name", "Phone",
        "Onboarded", "Credit Days", "Latitude", "Longitude", "Status",
    ],
    "billing-monthly.csv": ["Outlet Code", "Month", "Units", "Value"],
    "visit-log.csv": [
        "Visit ID", "BDM Code", "BDM Name", "Outlet Code", "Outlet Name",
        "Visit Date", "Check In", "Duration (mins)", "Purpose", "Remarks",
    ],
}


def read_csv(filename):
    with (DATA_DIR / filename).open("r", encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        if reader.fieldnames != EXPECTED_COLUMNS[filename]:
            raise ValueError(f"Unexpected columns in {filename}: {reader.fieldnames}")
        return list(reader)


def clean_phone(value):
    phone = re.sub(r"[-\s]", "", (value or "").strip())
    return None if phone in ("", "0") else phone


def clean_town(value):
    town = (value or "").strip().title()
    if town.lower() == "madras":
        town = "Chennai"
    return town or None


def clean_status(value):
    return (value or "").strip().title() or "Unknown"


def clean_date(value):
    value = (value or "").strip()
    if not value:
        return None
    for date_format in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(value, date_format).date().isoformat()
        except ValueError:
            pass
    return None


def parse_number(value):
    value = (value or "").strip()
    if not value:
        return None
    try:
        number = float(value.replace(",", ""))
    except ValueError:
        return None
    if not math.isfinite(number):
        return None
    return int(number) if number.is_integer() else number


def clean_credit_days(value):
    raw = (value or "").strip()
    if not raw or raw.upper() == "COD":
        return 0, True
    match = re.search(r"\d+", raw)
    return (int(match.group()) if match else 0), False


def clean_coordinates(latitude, longitude):
    lat = parse_number(latitude)
    lon = parse_number(longitude)
    if lat is None or lon is None or not (-90 <= lat <= 90 and -180 <= lon <= 180):
        return None, None
    return lat, lon


def haversine_meters(first, second):
    latitude_one, longitude_one = map(math.radians, first)
    latitude_two, longitude_two = map(math.radians, second)
    latitude_delta = latitude_two - latitude_one
    longitude_delta = longitude_two - longitude_one
    haversine = (
        math.sin(latitude_delta / 2) ** 2
        + math.cos(latitude_one) * math.cos(latitude_two)
        * math.sin(longitude_delta / 2) ** 2
    )
    return 6_371_000 * 2 * math.asin(math.sqrt(min(1, haversine)))


def month_range(latest_month, count=6):
    if latest_month is None:
        return []
    latest = datetime.strptime(latest_month, "%Y-%m")
    latest_index = latest.year * 12 + latest.month - 1
    months = []
    for offset in range(count - 1, -1, -1):
        year, month_index = divmod(latest_index - offset, 12)
        months.append(f"{year:04d}-{month_index + 1:02d}")
    return months


def build_billing(rows):
    totals = defaultdict(lambda: {"units": 0, "value": 0})
    all_months = []
    for row in rows:
        month = (row["Month"] or "").strip()
        try:
            datetime.strptime(month, "%Y-%m")
        except ValueError:
            continue
        units = parse_number(row["Units"]) or 0
        value = parse_number(row["Value"]) or 0
        key = (row["Outlet Code"].strip(), month)
        totals[key]["units"] += units
        totals[key]["value"] += value
        all_months.append(month)
    latest_month = max(all_months) if all_months else None
    return totals, month_range(latest_month), latest_month


def attach_nearby_outlets(outlets):
    for outlet in outlets:
        outlet["nearbyOutlets"] = []
    for first_index, first in enumerate(outlets):
        if first["latitude"] is None:
            continue
        for second in outlets[first_index + 1:]:
            if second["latitude"] is None:
                continue
            distance = haversine_meters(
                (first["latitude"], first["longitude"]),
                (second["latitude"], second["longitude"]),
            )
            if distance <= 100:
                first["nearbyOutlets"].append({
                    "outletCode": second["outletCode"],
                    "outletName": second["outletName"],
                    "ownerName": second["ownerName"],
                    "type": second["type"],
                    "distanceMeters": round(distance, 1),
                })
                second["nearbyOutlets"].append({
                    "outletCode": first["outletCode"],
                    "outletName": first["outletName"],
                    "ownerName": first["ownerName"],
                    "type": first["type"],
                    "distanceMeters": round(distance, 1),
                })


def summarize_visits(visits, bdm_rows):
    grouped = defaultdict(list)
    for visit in visits:
        grouped[visit["bdmCode"]].append(visit)

    def summarize(items):
        durations = [visit["durationMins"] for visit in items if visit["durationMins"] is not None]
        return {
            "visits": len(items),
            "uniqueOutlets": len({visit["outletCode"] for visit in items if visit["outletCode"]}),
            "averageDurationMins": round(sum(durations) / len(durations), 1) if durations else None,
            "missingDuration": sum(visit["integrity"]["missingDuration"] for visit in items),
            "shortDuration": sum(visit["integrity"]["shortDuration"] for visit in items),
            "repeatedRemark": sum(visit["integrity"]["repeatedRemark"] for visit in items),
            "lowValueFocus": sum(visit["integrity"]["lowValueFocus"] for visit in items),
        }

    bdm_by_code = {row["bdmCode"]: row["name"] for row in bdm_rows}
    summary_by_bdm = []
    for code in sorted(set(bdm_by_code) | set(grouped)):
        summary_by_bdm.append({
            "bdmCode": code,
            "bdmName": bdm_by_code.get(code) or next(
                (visit["bdmName"] for visit in grouped[code] if visit["bdmName"]), None
            ),
            **summarize(grouped[code]),
        })
    return {"overall": summarize(visits), "byBdm": summary_by_bdm}


def main():
    bdm_rows = [
        {
            "bdmCode": row["BDM Code"].strip(),
            "name": row["Name"].strip(),
            "territory": clean_town(row["Territory"]),
            "phone": clean_phone(row["Phone"]),
            "joined": clean_date(row["Joined"]),
        }
        for row in read_csv("bdms.csv")
    ]
    outlets = []
    for row in read_csv("outlets.csv"):
        credit_days, credit_days_is_null = clean_credit_days(row["Credit Days"])
        latitude, longitude = clean_coordinates(row["Latitude"], row["Longitude"])
        outlets.append({
            "outletCode": row["Outlet Code"].strip(),
            "outletName": row["Outlet Name"].strip(),
            "type": row["Type"].strip() or None,
            "town": clean_town(row["Town"]),
            "ownerName": row["Owner Name"].strip() or None,
            "phone": clean_phone(row["Phone"]),
            "onboarded": clean_date(row["Onboarded"]),
            "creditDays": credit_days,
            "creditDaysIsNull": credit_days_is_null,
            "latitude": latitude,
            "longitude": longitude,
            "status": clean_status(row["Status"]),
        })

    billing, history_months, latest_month = build_billing(read_csv("billing-monthly.csv"))
    for outlet in outlets:
        history = []
        for month in history_months:
            totals = billing.get((outlet["outletCode"], month), {"units": 0, "value": 0})
            history.append({"month": month, "units": totals["units"], "value": totals["value"]})
        latest_value = history[-1]["value"] if history else 0
        previous_value = history[-2]["value"] if len(history) > 1 else 0
        outlet.update({
            "billingHistory": history,
            "latestMonth": latest_month,
            "lastMonthValue": latest_value,
            "prevMonthValue": previous_value,
            "momChangePct": round((latest_value - previous_value) / previous_value * 100, 1)
            if previous_value else None,
            "health": "Quiet" if latest_value == 0 else (
                "Declining" if latest_value < previous_value else "Active"
            ),
        })

    attach_nearby_outlets(outlets)
    latest_values = [outlet["lastMonthValue"] for outlet in outlets if outlet["lastMonthValue"] > 0]
    low_value_threshold = sorted(latest_values)[(len(latest_values) - 1) // 2] if latest_values else 0
    visit_rows = read_csv("visit-log.csv")
    remarks = Counter(
        re.sub(r"\s+", " ", (row["Remarks"] or "").strip()).casefold()
        for row in visit_rows
        if (row["Remarks"] or "").strip()
    )
    outlet_values = {outlet["outletCode"]: outlet["lastMonthValue"] for outlet in outlets}
    visits = []
    for row in visit_rows:
        duration = parse_number(row["Duration (mins)"])
        remark = re.sub(r"\s+", " ", (row["Remarks"] or "").strip()).casefold()
        outlet_value = outlet_values.get(row["Outlet Code"].strip(), 0)
        visits.append({
            "visitId": row["Visit ID"].strip(),
            "bdmCode": row["BDM Code"].strip(),
            "bdmName": row["BDM Name"].strip() or None,
            "outletCode": row["Outlet Code"].strip(),
            "outletName": row["Outlet Name"].strip() or None,
            "visitDate": clean_date(row["Visit Date"]),
            "checkIn": row["Check In"].strip() or None,
            "durationMins": duration,
            "purpose": (row["Purpose"] or "").strip().title() or None,
            "remarks": row["Remarks"].strip() or None,
            "integrity": {
                "missingDuration": duration is None,
                "shortDuration": duration is not None and duration < 10,
                "repeatedRemark": bool(remark and remarks[remark] > 1),
                "lowValueFocus": outlet_value < low_value_threshold,
            },
        })

    result = {
        "bdms": bdm_rows,
        "outlets": outlets,
        "visits": visits,
        "summary": summarize_visits(visits, bdm_rows),
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_PATH.open("w", encoding="utf-8", newline="") as destination:
        json.dump(result, destination, ensure_ascii=False, separators=(",", ":"), allow_nan=False)


if __name__ == "__main__":
    main()