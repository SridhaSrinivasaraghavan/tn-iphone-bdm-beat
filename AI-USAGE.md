## Tools Used

- **Chat / Planning Assistant:** Structuring the BDM-first scope, data-cleaning checklist, README/AI-USAGE drafts, and demo walkthrough.
- **VS Code Copilot:** Generating `scripts/clean_data.py` (stdlib CSV cleaning, Haversine clustering, billing/visit flags) and the React/Tailwind UI in `src/App.jsx`.
- **Antigravity (initial planning context):** Early architecture framing before switching to low-credit VS Code Copilot execution.

## Task Breakdown

- **Data profiling & cleaning spec:** Identified mixed date formats, casing inconsistencies, missing coordinates/durations, and canned remarks across `bdms.csv`, `outlets.csv`, `billing-monthly.csv`, and `visit-log.csv`.
- **Preprocessing script:** Built `scripts/clean_data.py` to emit `public/data/app_data.json`.
- **Frontend UI:** Built territory beat prioritization, shared-wall disambiguation modal, 5-item outlet-type checklists, `localStorage` logging/export, and the Manager integrity view.

## Specific AI Mistake Caught & Fixed

- **Where to fill in your verified catch:** Inspect `scripts/clean_data.py` and `src/App.jsx` after generation and document one concrete bug you caught—for example:
  - Ambiguous `DD/MM/YYYY` vs. `MM/DD/YYYY` date parsing on days `<= 12`, **or**
  - Town/territory normalization (`Madras` -> `Chennai` or `KARUR` -> `Karur`) dropping outlets from a BDM's territory filter, **or**
  - Checklist length exceeding 5 items for one of the four outlet types (`General Trade`, `Mobile Specialist`, `Premium Reseller`, `Multi-Yard`).
- **How I caught it:** *(Describe the exact check/diff you ran and the one-line fix you applied.)*