import { useEffect, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Crosshair,
  FileJson2,
  MapPin,
  Navigation,
  Search,
  ShieldAlert,
  Store,
  Users,
  X,
} from 'lucide-react'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const CHECKLISTS = {
  'General Trade': [
    'Verify shelf stock and visibility',
    'Review outstanding payment',
    'Share current scheme and pricing',
    'Confirm next order requirement',
    'Check competitor activity',
  ],
  'Mobile Specialist': [
    'Check demo units and display',
    'Review model-wise stock cover',
    'Confirm promoter or staff readiness',
    'Share product and scheme updates',
    'Capture replenishment requirement',
  ],
  'Premium Reseller': [
    'Audit premium display standards',
    'Review sell-through by model',
    'Check high-value stock availability',
    'Discuss upcoming launches',
    'Agree premium range replenishment',
  ],
  'Multi-Yard': [
    'Review stock across yards',
    'Confirm branch-level order needs',
    'Check payment and credit exposure',
    'Share scheme with each location',
    'Agree consolidated replenishment',
  ],
}

const FLAG_LABELS = {
  missingDuration: 'Missing duration',
  shortDuration: 'Short duration',
  repeatedRemark: 'Repeated remark',
  lowValueFocus: 'Low-value focus',
}

const HEALTH_STYLES = {
  Quiet: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
  Declining: 'border-amber-300/20 bg-amber-300/10 text-amber-200',
  Active: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function money(value) {
  return currency.format(Number(value) || 0)
}

function number(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value) || 0)
}

function readSavedVisits() {
  try {
    return JSON.parse(localStorage.getItem('field-ops-visits') || '[]')
  } catch {
    return []
  }
}

function IconButton({ label, children, className = '', ...props }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

function HealthBadge({ health }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${HEALTH_STYLES[health] || HEALTH_STYLES.Quiet}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {health}
    </span>
  )
}

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300/80">{eyebrow}</p>}
        <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

function BeatView({
  bdm,
  outlets,
  visits,
  search,
  setSearch,
  startVisit,
  localVisits,
  onResumeVisit,
}) {
  const groupedOutlets = ['Quiet', 'Declining', 'Active'].map((health) => ({
    health,
    outlets: outlets.filter((outlet) => outlet.health === health),
  }))

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-7 sm:px-7 lg:px-10 lg:pt-10">
      <section className="relative mb-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#10151b] p-5 sm:p-7">
        <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full border border-lime-200/10" />
        <div className="absolute -right-1 top-4 h-40 w-40 rounded-full border border-lime-200/[0.06]" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-lime-300">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-300" /> Field route / {bdm?.territory || 'All territories'}
            </p>
            <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              Make every counter <span className="text-lime-300">count.</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
              {bdm ? `${bdm.name}'s territory` : 'All territories'} · {number(outlets.length)} outlets · {number(visits.length)} logged visits
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 md:min-w-[330px]">
            {groupedOutlets.map(({ health, outlets: healthOutlets }) => (
              <div key={health} className="rounded-xl border border-white/[0.07] bg-black/20 px-3 py-3">
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{health}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-white">{healthOutlets.length}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {localVisits.length > 0 && (
        <button
          onClick={onResumeVisit}
          className="mb-6 flex w-full items-center justify-between gap-3 rounded-xl border border-lime-300/20 bg-lime-300/[0.07] px-4 py-3 text-left transition hover:bg-lime-300/[0.11]"
        >
          <span className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-lime-300" />
            <span><span className="block text-sm font-medium text-white">{localVisits.length} visit{localVisits.length === 1 ? '' : 's'} saved on this device</span><span className="text-xs text-slate-400">Most recent: {new Date(localVisits[localVisits.length - 1].timestamp).toLocaleString()}</span></span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-lime-300" />
        </button>
      )}

      <section>
        <SectionHeading
          eyebrow="Territory stops"
          title="Outlet health"
          action={<span className="hidden text-xs text-slate-500 sm:block">Grouped by latest billing performance</span>}
        />
        <label className="mb-5 flex h-11 max-w-xl items-center gap-3 rounded-xl border border-white/10 bg-[#0b0f14] px-3.5 text-slate-500 focus-within:border-lime-300/50">
          <Search className="h-4 w-4 shrink-0" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search outlet, code, or town"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-600"
          />
          {search && <IconButton label="Clear search" onClick={() => setSearch('')} className="h-7 w-7 border-0 bg-transparent"><X className="h-3.5 w-3.5" /></IconButton>}
        </label>

        <div className="space-y-7">
          {groupedOutlets.map(({ health, outlets: healthOutlets }) => (
            <div key={health}>
              <div className="mb-3 flex items-center gap-2.5">
                <HealthBadge health={health} />
                <span className="text-xs tabular-nums text-slate-500">{healthOutlets.length} stops</span>
                <div className="h-px flex-1 bg-white/[0.07]" />
              </div>
              {healthOutlets.length ? (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {healthOutlets.map((outlet) => (
                    <article key={outlet.outletCode} className="group rounded-xl border border-white/[0.08] bg-[#10151b] p-4 transition hover:border-white/[0.16] hover:bg-[#131a21]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{outlet.outletCode} <span className="px-1 text-slate-700">/</span> {outlet.town || 'Town unknown'}</p>
                          <h3 className="mt-1.5 truncate text-base font-semibold text-white">{outlet.outletName}</h3>
                          <p className="mt-1 truncate text-xs text-slate-400">{outlet.ownerName || 'Owner not listed'} · {outlet.type || 'Type unknown'}</p>
                        </div>
                        {outlet.nearbyOutlets?.length > 0 && (
                          <span title={`${outlet.nearbyOutlets.length} nearby outlets`} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-300/20 bg-sky-300/[0.08] px-2 py-1 text-[10px] font-semibold text-sky-200">
                            <MapPin className="h-3 w-3" /> Nearby
                          </span>
                        )}
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3">
                        <div><p className="text-[10px] uppercase tracking-wide text-slate-600">Latest billing</p><p className="mt-1 text-sm font-semibold tabular-nums text-slate-200">{money(outlet.lastMonthValue)}</p></div>
                        <div><p className="text-[10px] uppercase tracking-wide text-slate-600">Month over month</p><p className={`mt-1 text-sm font-semibold tabular-nums ${outlet.momChangePct > 0 ? 'text-emerald-300' : outlet.momChangePct < 0 ? 'text-rose-300' : 'text-slate-300'}`}>{outlet.momChangePct == null ? '—' : `${outlet.momChangePct > 0 ? '+' : ''}${outlet.momChangePct}%`}</p></div>
                      </div>
                      <button onClick={() => startVisit(outlet)} className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-lime-300 px-3 text-sm font-bold text-[#11170b] transition hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200">
                        <Crosshair className="h-4 w-4" /> Check in
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-sm text-slate-600">No {health.toLowerCase()} outlets match this search.</p>
              )}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function VisitView({ outlet, bdm, visits, onBack, onComplete }) {
  const [checklist, setChecklist] = useState([])
  const [blocker, setBlocker] = useState('')
  const [supportAction, setSupportAction] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('Not discussed')
  const [orderEstimate, setOrderEstimate] = useState('')
  const tasks = CHECKLISTS[outlet.type] || CHECKLISTS['General Trade']
  const history = outlet.billingHistory || []
  const latest = history[history.length - 1] || { month: 'No data', units: 0, value: 0 }
  const previous = history[history.length - 2] || { month: 'Previous', units: 0, value: 0 }
  const lastVisit = visits
    .filter((visit) => visit.outletCode === outlet.outletCode && visit.remarks)
    .sort((first, second) => (second.visitDate || '').localeCompare(first.visitDate || ''))[0]
  const toggleTask = (task) => setChecklist((current) => current.includes(task) ? current.filter((item) => item !== task) : [...current, task])

  return (
    <main className="mx-auto max-w-[1300px] px-4 pb-16 pt-6 sm:px-7 lg:px-10 lg:pt-9">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white"><ArrowLeft className="h-4 w-4" /> Back to territory</button>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-lime-300">Counter visit / {bdm?.name || 'Field team'}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{outlet.outletName}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400"><span>{outlet.outletCode}</span><span className="text-slate-700">/</span><span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{outlet.town}</span><span className="text-slate-700">/</span><span>{outlet.type}</span></p>
        </div>
        <HealthBadge health={outlet.health} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="space-y-5">
          <section className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
            <SectionHeading eyebrow="Billing pulse" title="Six-month run rate" action={<span className="text-xs text-slate-500">{history.length ? `${history[0].month} — ${latest.month}` : 'No billing history'}</span>} />
            <div className="h-56 w-full">
              {history.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={history} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
                    <CartesianGrid stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="month" tickFormatter={(value) => value.slice(5)} tick={{ fill: '#77818e', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="units" tick={{ fill: '#77818e', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="value" orientation="right" tickFormatter={(value) => `${Math.round(value / 1000)}k`} tick={{ fill: '#77818e', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#121820', border: '1px solid #29313b', borderRadius: 10, color: '#f8fafc', fontSize: 12 }} formatter={(value, name) => [name === 'Value' ? money(value) : number(value), name]} labelStyle={{ color: '#a8b2bf' }} />
                    <Bar yAxisId="units" dataKey="units" name="Units" fill="#b7f36b" radius={[4, 4, 0, 0]} maxBarSize={34} />
                    <Line yAxisId="value" dataKey="value" name="Value" type="monotone" stroke="#5bd6d0" strokeWidth={2} dot={{ r: 3, fill: '#5bd6d0', strokeWidth: 0 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              ) : <div className="grid h-full place-items-center text-sm text-slate-600">Billing history unavailable</div>}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/[0.06] bg-black/20 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{latest.month} · latest</p><p className="mt-1 text-sm font-semibold text-white">{number(latest.units)} units <span className="px-1 text-slate-700">/</span> {money(latest.value)}</p></div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{previous.month} · previous</p><p className="mt-1 text-sm font-semibold text-white">{number(previous.units)} units <span className="px-1 text-slate-700">/</span> {money(previous.value)}</p></div>
            </div>
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
            <SectionHeading eyebrow="At the counter" title={`Visit checklist · ${outlet.type || 'General Trade'}`} action={<span className="text-xs tabular-nums text-slate-500">{checklist.length} / 5</span>} />
            <div className="space-y-2">
              {tasks.slice(0, 5).map((task) => {
                const checked = checklist.includes(task)
                return (
                  <button key={task} onClick={() => toggleTask(task)} className={`flex min-h-12 w-full items-center gap-3 rounded-lg border px-3 text-left transition ${checked ? 'border-lime-300/25 bg-lime-300/[0.07]' : 'border-white/[0.06] bg-black/10 hover:border-white/15'}`}>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${checked ? 'border-lime-300 bg-lime-300 text-[#11170b]' : 'border-slate-600 text-transparent'}`}>{checked && <Check className="h-3.5 w-3.5" />}</span>
                    <span className={`text-sm ${checked ? 'text-white' : 'text-slate-300'}`}>{task}</span>
                  </button>
                )
              })}
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
            <SectionHeading eyebrow="Account details" title="Counter snapshot" />
            <dl className="space-y-3">
              <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-3"><dt className="flex items-center gap-2 text-sm text-slate-400"><Clock3 className="h-4 w-4 text-slate-500" /> Credit terms</dt><dd className="text-sm font-semibold text-white">{outlet.creditDaysIsNull ? 'COD / not set' : `${outlet.creditDays} days`}</dd></div>
              <div className="flex items-center justify-between gap-3"><dt className="flex items-center gap-2 text-sm text-slate-400"><Store className="h-4 w-4 text-slate-500" /> Account owner</dt><dd className="truncate text-sm font-semibold text-white">{outlet.ownerName || 'Not listed'}</dd></div>
            </dl>
            <div className="mt-4 rounded-lg border border-sky-300/10 bg-sky-300/[0.04] p-3.5">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-sky-200/80">Last visit remark</p>
              {lastVisit ? <><p className="text-sm leading-5 text-slate-200">“{lastVisit.remarks}”</p><p className="mt-2 text-[11px] text-slate-500">{lastVisit.visitDate} · {lastVisit.bdmName || lastVisit.bdmCode}</p></> : <p className="text-sm text-slate-500">No previous remark recorded.</p>}
            </div>
          </section>

          <section className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
            <SectionHeading eyebrow="Visit notes" title="Close the loop" />
            <div className="space-y-3.5">
              <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">Blocker note</span><textarea value={blocker} onChange={(event) => setBlocker(event.target.value)} rows={2} placeholder="What is stopping the next order?" className="w-full resize-y rounded-lg border border-white/10 bg-[#0a0e12] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/50" /></label>
              <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">Agreed support action</span><input value={supportAction} onChange={(event) => setSupportAction(event.target.value)} placeholder="Owner and next action" className="h-10 w-full rounded-lg border border-white/10 bg-[#0a0e12] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/50" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">Payment status</span><div className="relative"><select value={paymentStatus} onChange={(event) => setPaymentStatus(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-white/10 bg-[#0a0e12] px-3 pr-8 text-sm text-white outline-none focus:border-lime-300/50"><option>Not discussed</option><option>Paid</option><option>Part paid</option><option>Pending</option><option>Overdue</option><option>COD</option></select><ChevronDown className="pointer-events-none absolute right-2.5 top-3 h-4 w-4 text-slate-500" /></div></label>
                <label className="block"><span className="mb-1.5 block text-xs font-medium text-slate-400">Next order estimate</span><input type="number" min="0" inputMode="decimal" value={orderEstimate} onChange={(event) => setOrderEstimate(event.target.value)} placeholder="₹ Amount" className="h-10 w-full rounded-lg border border-white/10 bg-[#0a0e12] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-lime-300/50" /></label>
              </div>
            </div>
            <button onClick={() => onComplete({ checklist, blocker, supportAction, paymentStatus, orderEstimate })} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-lime-300 px-4 text-sm font-bold text-[#11170b] transition hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-200"><CheckCircle2 className="h-4 w-4" /> Complete visit</button>
            <p className="mt-2 text-center text-[10px] leading-4 text-slate-600">Saved on this device with timestamp. GPS is optional and permission-based.</p>
          </section>
        </div>
      </div>
    </main>
  )
}

function MetricCard({ label, value, detail, icon: Icon, accent = 'text-lime-300' }) {
  return (
    <article className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3"><p className="text-xs font-medium text-slate-400">{label}</p><Icon className={`h-4 w-4 ${accent}`} /></div>
      <p className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-white">{number(value)}</p>
      <p className="mt-1 text-[11px] text-slate-500">{detail}</p>
    </article>
  )
}

function ManagerView({ data, outlets, visits, bdmFilter, localVisits }) {
  const [flagFilter, setFlagFilter] = useState('all')
  const flagged = visits.filter((visit) => Object.values(visit.integrity || {}).some(Boolean))
  const shownFlagged = flagged.filter((visit) => flagFilter === 'all' || visit.integrity?.[flagFilter])
  const activeOutlets = outlets.filter((outlet) => outlet.lastMonthValue > 0).length
  const quietOutlets = outlets.filter((outlet) => outlet.health === 'Quiet').length
  const flags = ['missingDuration', 'repeatedRemark', 'lowValueFocus']
  const flagCounts = flags.map((flag) => ({ key: flag, count: visits.filter((visit) => visit.integrity?.[flag]).length }))
  const bdmVisitCounts = new Map()
  visits.forEach((visit) => bdmVisitCounts.set(visit.bdmCode, (bdmVisitCounts.get(visit.bdmCode) || 0) + 1))

  return (
    <main className="mx-auto max-w-[1440px] px-4 pb-14 pt-7 sm:px-7 lg:px-10 lg:pt-10">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">Operations / oversight</p><h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Manager view<span className="text-cyan-300">.</span></h1><p className="mt-2 text-sm text-slate-400">Territory health, visit quality, and field coverage at a glance.</p></div>
        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-white/[0.08] bg-[#10151b] px-3 py-2 text-xs text-slate-400 sm:self-auto"><Activity className="h-4 w-4 text-cyan-300" /> Live dataset · {data.outlets.length} outlets</div>
      </div>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        <MetricCard label="Total outlets" value={outlets.length} detail="Selected territory scope" icon={Store} accent="text-sky-300" />
        <MetricCard label="Active billing" value={activeOutlets} detail="Latest month with sales" icon={Activity} accent="text-emerald-300" />
        <MetricCard label="Quiet outlets" value={quietOutlets} detail="No sales in latest month" icon={AlertTriangle} accent="text-rose-300" />
        <MetricCard label="Total visits" value={visits.length + localVisits.length} detail={`${localVisits.length} completed on this device`} icon={MapPin} accent="text-lime-300" />
        <MetricCard label="Flagged visits" value={flagged.length} detail="One or more integrity flags" icon={ShieldAlert} accent="text-amber-200" />
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
          <SectionHeading eyebrow="Visit trust & integrity" title="Signals to review" />
          <div className="space-y-2">
            {flagCounts.map(({ key, count }) => (
              <div key={key} className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.06] bg-black/10 px-3.5 py-3">
                <span className="flex items-center gap-2.5 text-sm text-slate-300"><span className="grid h-7 w-7 place-items-center rounded-md bg-amber-300/10 text-amber-200"><AlertTriangle className="h-3.5 w-3.5" /></span>{FLAG_LABELS[key]}</span>
                <span className="text-lg font-semibold tabular-nums text-white">{number(count)}</span>
              </div>
            ))}
            <div className="rounded-lg border border-white/[0.06] bg-black/10 px-3.5 py-3"><div className="flex items-center justify-between text-xs text-slate-400"><span>Short visits under 10 min</span><span className="font-semibold tabular-nums text-slate-200">{number(visits.filter((visit) => visit.integrity?.shortDuration).length)}</span></div><div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]"><div className="h-full rounded-full bg-amber-300" style={{ width: `${visits.length ? Math.min(100, visits.filter((visit) => visit.integrity?.shortDuration).length / visits.length * 100) : 0}%` }} /></div></div>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
          <SectionHeading
            eyebrow="Needs attention"
            title="Flagged visits"
            action={<div className="relative"><select value={flagFilter} onChange={(event) => setFlagFilter(event.target.value)} className="h-9 appearance-none rounded-lg border border-white/10 bg-[#0a0e12] pl-3 pr-8 text-xs text-slate-300 outline-none focus:border-cyan-300/50"><option value="all">All flags</option>{Object.entries(FLAG_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select><ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-500" /></div>}
          />
          <div className="max-h-[390px] overflow-auto rounded-lg border border-white/[0.06]">
            <table className="w-full min-w-[690px] border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-[#141a21] text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-3 py-3 font-semibold">Visit / date</th><th className="px-3 py-3 font-semibold">BDM</th><th className="px-3 py-3 font-semibold">Outlet</th><th className="px-3 py-3 font-semibold">Integrity flags</th></tr></thead>
              <tbody className="divide-y divide-white/[0.05]">
                {shownFlagged.slice(0, 150).map((visit) => (
                  <tr key={visit.visitId} className="hover:bg-white/[0.025]"><td className="whitespace-nowrap px-3 py-3 text-slate-400"><span className="block font-medium text-slate-200">{visit.visitId}</span>{visit.visitDate || 'Date missing'}</td><td className="px-3 py-3"><span className="block text-slate-200">{visit.bdmName || visit.bdmCode}</span><span className="text-slate-600">{visit.bdmCode}</span></td><td className="max-w-[200px] px-3 py-3"><span className="block truncate text-slate-200">{visit.outletName || 'Outlet name missing'}</span><span className="text-slate-600">{visit.outletCode}</span></td><td className="px-3 py-3"><div className="flex max-w-[300px] flex-wrap gap-1">{Object.entries(visit.integrity || {}).filter(([, value]) => value).map(([key]) => <span key={key} className="rounded-full border border-amber-300/15 bg-amber-300/[0.07] px-2 py-1 text-[10px] text-amber-100/80">{FLAG_LABELS[key]}</span>)}</div></td></tr>
                ))}
                {!shownFlagged.length && <tr><td colSpan="4" className="px-4 py-10 text-center text-sm text-slate-500">No flagged visits for this filter.</td></tr>}
              </tbody>
            </table>
          </div>
          {shownFlagged.length > 150 && <p className="mt-2 text-right text-[10px] text-slate-600">Showing 150 of {number(shownFlagged.length)} flagged visits.</p>}
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-white/[0.08] bg-[#10151b] p-4 sm:p-5">
        <SectionHeading eyebrow="Field allocation" title="BDM territory coverage" action={<span className="flex items-center gap-1.5 text-xs text-slate-500"><Users className="h-3.5 w-3.5" />{data.bdms.length} BDMs</span>} />
        <div className="overflow-auto rounded-lg border border-white/[0.06]">
          <table className="w-full min-w-[620px] border-collapse text-left text-sm">
            <thead className="bg-[#141a21] text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3 font-semibold">BDM</th><th className="px-4 py-3 font-semibold">Territory</th><th className="px-4 py-3 text-right font-semibold">Outlets</th><th className="px-4 py-3 text-right font-semibold">Active billing</th><th className="px-4 py-3 text-right font-semibold">Logged visits</th><th className="px-4 py-3 text-right font-semibold">Coverage</th></tr></thead>
            <tbody className="divide-y divide-white/[0.05]">
              {data.bdms.filter((bdm) => bdmFilter === 'all' || bdm.bdmCode === bdmFilter).map((bdm) => {
                const territoryOutlets = outlets.filter((outlet) => outlet.town?.toLowerCase() === bdm.territory?.toLowerCase())
                const active = territoryOutlets.filter((outlet) => outlet.lastMonthValue > 0).length
                const count = bdmVisitCounts.get(bdm.bdmCode) || 0
                return <tr key={bdm.bdmCode} className="hover:bg-white/[0.025]"><td className="px-4 py-3.5"><span className="font-medium text-white">{bdm.name}</span><span className="ml-2 text-[10px] text-slate-600">{bdm.bdmCode}</span></td><td className="px-4 py-3.5 text-slate-400">{bdm.territory}</td><td className="px-4 py-3.5 text-right tabular-nums text-slate-300">{number(territoryOutlets.length)}</td><td className="px-4 py-3.5 text-right tabular-nums text-emerald-200">{number(active)}</td><td className="px-4 py-3.5 text-right tabular-nums text-slate-300">{number(count)}</td><td className="px-4 py-3.5"><div className="ml-auto flex max-w-24 items-center justify-end gap-2"><div className="h-1.5 w-14 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-cyan-300" style={{ width: `${territoryOutlets.length ? active / territoryOutlets.length * 100 : 0}%` }} /></div><span className="w-9 text-right text-[10px] tabular-nums text-slate-500">{territoryOutlets.length ? Math.round(active / territoryOutlets.length * 100) : 0}%</span></div></td></tr>
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}

function App() {
  const [data, setData] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [mode, setMode] = useState('beat')
  const [selectedBdmId, setSelectedBdmId] = useState('all')
  const [search, setSearch] = useState('')
  const [currentOutlet, setCurrentOutlet] = useState(null)
  const [nearbyModal, setNearbyModal] = useState(null)
  const [localVisits, setLocalVisits] = useState(readSavedVisits)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    fetch('/data/app_data.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load field data (${response.status})`)
        return response.json()
      })
      .then(setData)
      .catch((error) => setLoadError(error.message || 'Could not load field data.'))
  }, [])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timer)
  }, [notice])

  const bdms = data?.bdms || []
  const selectedBdm = bdms.find((bdm) => bdm.bdmCode === selectedBdmId) || null

  const territoryOutlets = (data?.outlets || []).filter((outlet) => (
    selectedBdm ? outlet.town?.toLowerCase() === selectedBdm.territory?.toLowerCase() : true
  ))
  const filteredOutlets = territoryOutlets.filter((outlet) => {
    const query = search.trim().toLowerCase()
    return !query || [outlet.outletName, outlet.outletCode, outlet.town, outlet.ownerName].some((value) => value?.toLowerCase().includes(query))
  })
  const displayedVisits = (data?.visits || []).filter((visit) => !selectedBdm || visit.bdmCode === selectedBdm.bdmCode)
  const filteredLocalVisits = localVisits.filter((visit) => !selectedBdm || visit.bdmCode === selectedBdm.bdmCode)

  function startOutletVisit(outlet) {
    if (outlet.nearbyOutlets?.length) {
      setNearbyModal({ outletCode: outlet.outletCode, selectedCode: outlet.outletCode })
      return
    }
    setCurrentOutlet(outlet)
  }

  function beginSelectedVisit() {
    const chosenCode = nearbyModal?.selectedCode
    const chosenOutlet = data.outlets.find((outlet) => outlet.outletCode === chosenCode)
    if (chosenOutlet) setCurrentOutlet(chosenOutlet)
    setNearbyModal(null)
  }

  function completeVisit(details, gps = null) {
    const savedVisit = {
      id: `LOCAL-${Date.now()}`,
      timestamp: new Date().toISOString(),
      bdmCode: selectedBdm?.bdmCode || 'UNASSIGNED',
      bdmName: selectedBdm?.name || 'Field team',
      outletCode: currentOutlet.outletCode,
      outletName: currentOutlet.outletName,
      checklist: details.checklist,
      blocker: details.blocker,
      supportAction: details.supportAction,
      paymentStatus: details.paymentStatus,
      nextOrderEstimate: details.orderEstimate === '' ? null : Number(details.orderEstimate),
      gps,
    }
    const nextVisits = [...readSavedVisits(), savedVisit]
    localStorage.setItem('field-ops-visits', JSON.stringify(nextVisits))
    setLocalVisits(nextVisits)
    setCurrentOutlet(null)
    setNotice(`Visit saved for ${savedVisit.outletName}`)
  }

  function handleCompleteVisit(details) {
    if (!navigator.geolocation) {
      completeVisit(details)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => completeVisit(details, {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
      }),
      () => completeVisit(details),
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 },
    )
  }

  function exportVisits() {
    const visits = [...(data?.visits || []), ...localVisits]
    const blob = new Blob([JSON.stringify(visits, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `field-visits-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  if (loadError) {
    return <div className="grid min-h-screen place-items-center bg-[#080b0f] px-5 text-center text-white"><div className="max-w-md"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl border border-rose-300/20 bg-rose-300/10 text-rose-200"><AlertTriangle className="h-5 w-5" /></div><h1 className="text-xl font-semibold">Field data unavailable</h1><p className="mt-2 text-sm leading-6 text-slate-400">{loadError}. Confirm that the app data file is available at <code className="text-slate-200">/data/app_data.json</code>.</p><button onClick={() => window.location.reload()} className="mt-5 rounded-lg bg-lime-300 px-4 py-2 text-sm font-bold text-[#11170b]">Try again</button></div></div>
  }

  if (!data) {
    return <div className="grid min-h-screen place-items-center bg-[#080b0f] text-sm text-slate-400"><span className="flex items-center gap-3"><span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-700 border-t-lime-300" />Loading territory data</span></div>
  }

  return (
    <div className="min-h-screen bg-[#080b0f] text-slate-100 selection:bg-lime-300/30">
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080b0f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1560px] flex-wrap items-center gap-3 px-4 py-3 sm:px-7 lg:flex-nowrap lg:px-10">
          <div className="mr-auto flex min-w-[170px] items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-lime-300 text-[#10170a]"><Navigation className="h-[18px] w-[18px]" /></div>
            <div><p className="text-[13px] font-bold tracking-tight text-white">FIELD<span className="text-lime-300">/</span>OPS</p><p className="text-[9px] font-semibold uppercase tracking-[0.17em] text-slate-500">Counter intelligence</p></div>
          </div>

          <div className="order-3 flex w-full items-center gap-2 lg:order-none lg:w-auto">
            <label htmlFor="bdm-select" className="sr-only">Select BDM</label>
            <div className="relative min-w-0 flex-1 lg:w-52 lg:flex-none"><select id="bdm-select" value={selectedBdmId} onChange={(event) => setSelectedBdmId(event.target.value)} className="h-10 w-full appearance-none rounded-lg border border-white/10 bg-[#11161d] pl-3 pr-9 text-sm text-slate-200 outline-none transition focus:border-lime-300/50"><option value="all">All BDMs</option>{bdms.map((bdm) => <option key={bdm.bdmCode} value={bdm.bdmCode}>{bdm.name} · {bdm.territory}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" /></div>
          </div>

          <div className="flex h-10 shrink-0 items-center rounded-lg border border-white/[0.08] bg-[#11161d] p-1">
            <button onClick={() => { setMode('beat'); setCurrentOutlet(null) }} className={`h-8 rounded-md px-3 text-xs font-semibold transition ${mode === 'beat' ? 'bg-lime-300 text-[#11170b]' : 'text-slate-400 hover:text-white'}`}>BDM Beat</button>
            <button onClick={() => { setMode('manager'); setCurrentOutlet(null) }} className={`h-8 rounded-md px-3 text-xs font-semibold transition ${mode === 'manager' ? 'bg-cyan-300 text-[#081516]' : 'text-slate-400 hover:text-white'}`}>Manager View</button>
          </div>

          <button onClick={exportVisits} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08] sm:px-3.5"><FileJson2 className="h-4 w-4 text-lime-300" /><span className="hidden sm:inline">Export Visits JSON</span><span className="sm:hidden">Export</span><ArrowDownToLine className="hidden h-3.5 w-3.5 text-slate-500 sm:block" /></button>
        </div>
      </header>

      {currentOutlet ? (
        <VisitView key={currentOutlet.outletCode} outlet={currentOutlet} bdm={selectedBdm} visits={data.visits} onBack={() => setCurrentOutlet(null)} onComplete={handleCompleteVisit} />
      ) : mode === 'beat' ? (
        <BeatView bdm={selectedBdm} outlets={filteredOutlets} visits={displayedVisits} search={search} setSearch={setSearch} startVisit={startOutletVisit} localVisits={filteredLocalVisits} onResumeVisit={() => setMode('manager')} />
      ) : (
        <ManagerView data={data} outlets={territoryOutlets} visits={displayedVisits} bdmFilter={selectedBdmId} localVisits={filteredLocalVisits} />
      )}

      {nearbyModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setNearbyModal(null) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="nearby-title" className="max-h-[90vh] w-full max-w-xl overflow-auto rounded-t-2xl border border-white/10 bg-[#11171e] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4"><div><p className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-sky-200"><MapPin className="h-3 w-3" /> Location check</p><h2 id="nearby-title" className="text-xl font-semibold text-white">Nearby outlets detected</h2><p className="mt-1 text-sm leading-5 text-slate-400">Confirm the correct counter before starting your visit.</p></div><IconButton label="Close picker" onClick={() => setNearbyModal(null)}><X className="h-4 w-4" /></IconButton></div>
            <div className="mt-5 space-y-2">
              {[data.outlets.find((outlet) => outlet.outletCode === nearbyModal.outletCode), ...(data.outlets.find((outlet) => outlet.outletCode === nearbyModal.outletCode)?.nearbyOutlets || []).map((nearby) => ({ ...nearby, distanceMeters: nearby.distanceMeters, isNearby: true }))].filter(Boolean).map((outlet) => {
                const isNearby = outlet.isNearby
                const fullOutlet = data.outlets.find((item) => item.outletCode === outlet.outletCode)
                const selected = nearbyModal.selectedCode === outlet.outletCode
                return <button key={outlet.outletCode} onClick={() => setNearbyModal((current) => ({ ...current, selectedCode: outlet.outletCode }))} className={`w-full rounded-xl border p-3.5 text-left transition ${selected ? 'border-lime-300/45 bg-lime-300/[0.07]' : 'border-white/[0.08] bg-black/15 hover:border-white/20'}`}><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">{outlet.outletCode}</p><p className="mt-1 truncate text-sm font-semibold text-white">{outlet.outletName}</p><p className="mt-1 truncate text-xs text-slate-400">{outlet.ownerName || 'Owner not listed'} · {outlet.type || 'Type not listed'}</p></div><div className="flex shrink-0 items-center gap-2"><span className="rounded-full bg-white/[0.06] px-2 py-1 text-[10px] tabular-nums text-slate-300">{isNearby ? `${outlet.distanceMeters} m` : 'Selected outlet'}</span><span className={`grid h-5 w-5 place-items-center rounded-full border ${selected ? 'border-lime-300 bg-lime-300 text-[#10170a]' : 'border-slate-600 text-transparent'}`}>{selected && <Check className="h-3 w-3" />}</span></div></div><span className="sr-only">{fullOutlet?.town}</span></button>
              })}
            </div>
            <button onClick={beginSelectedVisit} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-lime-300 text-sm font-bold text-[#11170b] transition hover:bg-lime-200"><Crosshair className="h-4 w-4" /> Confirm outlet and check in</button>
          </section>
        </div>
      )}

      {notice && <div role="status" className="fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-lg border border-lime-300/20 bg-[#17200e] px-4 py-3 text-sm font-medium text-lime-100 shadow-xl"><CheckCircle2 className="h-4 w-4 text-lime-300" />{notice}</div>}
    </div>
  )
}

export default App
