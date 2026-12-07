import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, FileX, Pencil, Printer } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { AGENCY } from '../lib/constants'
import { balanceOf, compartmentTotal, entryKey } from '../lib/calc'
import { dateTime, litres, num } from '../lib/format'
import { LogoMark } from '../components/Logo'
import { Button, buttonClass, Card, EmptyState } from '../components/ui'

export default function DispatchNote() {
  const { id } = useParams()
  const { visibleRecords, can } = useAuth()
  const { clients, records } = useData()
  const r = visibleRecords.find((x) => x.id === id)

  if (!r) {
    return (
      <Card>
        <EmptyState icon={<FileX className="size-5" />} title="Dispatch note not found">
          This record doesn’t exist or isn’t available to your account. <Link to="/dashboard" className="font-semibold text-navy-700 underline">Back to dashboard</Link>
        </EmptyState>
      </Card>
    )
  }

  const client = clients.find((c) => c.id === r.client_id)
  const sameEntry = records.filter((x) => entryKey(x) === entryKey(r))
  const takenToDate = sameEntry.filter((x) => x.exit_date <= r.exit_date).reduce((s, x) => s + x.volume_taken, 0)
  const entryRemaining = r.entry_volume - takenToDate
  const calibrated = compartmentTotal(r)
  const balance = balanceOf(r)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900"><ArrowLeft className="size-4" /> Dashboard</Link>
        <div className="flex gap-2">
          {can.editRecord && <Link to={`/records/${r.id}/edit`} className={buttonClass('secondary')}><Pencil className="size-4" /> Edit record</Link>}
          <Button variant="accent" onClick={() => window.print()}><Printer className="size-4" /> Print / Save as PDF</Button>
        </div>
      </div>

      <article className="mx-auto w-full max-w-[210mm] bg-white shadow-xl shadow-navy-950/10 ring-1 ring-slate-200 print:max-w-none print:shadow-none print:ring-0">
        <div className="hazard h-2 print:h-1.5" />
        <div className="p-8 sm:p-10 print:p-0 print:pt-4">
          {/* Letterhead */}
          <header className="flex items-start justify-between gap-6 border-b-2 border-navy-900 pb-5">
            <div className="flex gap-3">
              <LogoMark className="size-12 shrink-0" />
              <div>
                <div className="font-display text-2xl font-bold leading-tight text-navy-900">{AGENCY.legalName}</div>
                <div className="text-xs text-slate-600">{AGENCY.tagline}</div>
                <div className="mt-1 text-[11px] text-slate-500">{AGENCY.address}</div>
                <div className="text-[11px] text-slate-500">{AGENCY.contact} · {AGENCY.uraLicence}</div>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">Dispatch no.</div>
              <div className="font-mono text-lg font-semibold text-navy-900">{r.dispatch_number}</div>
              <Barcode value={r.dispatch_number} />
            </div>
          </header>

          <div className="my-6 flex items-end justify-between">
            <h1 className="font-display text-3xl font-semibold uppercase tracking-wide text-navy-900">Fuel Dispatch &amp; Exit Note</h1>
            <div className="text-right text-xs text-slate-500">Exit date &amp; time<div className="font-mono text-sm font-semibold text-navy-900">{dateTime(r.exit_date)}</div></div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <Block title="Consignee / Client">
              <Row k="Company" v={client?.name ?? '—'} />
              <Row k="TIN" v={client?.tin ?? '—'} mono />
              <Row k="Contact" v={client ? `${client.contact_person} · ${client.phone}` : '—'} />
            </Block>
            <Block title="URA Customs Entry">
              <Row k="Entry number" v={r.entry_number} mono strong />
              <Row k="Location of goods" v={r.location_of_goods} />
              <Row k="Product" v={r.product} />
              <Row k="Weight" v={`${num(r.weight)} ${r.weight_unit}`} mono />
              <Row k="Entry volume" v={litres(r.entry_volume)} mono />
            </Block>
            <Block title="Truck & Driver">
              <Row k="Truck number" v={r.truck_number} mono strong />
              <Row k="Driver name" v={r.driver_name} />
              <Row k="Driver ID / permit" v={r.driver_id} mono />
              <Row k="Driver telephone" v={r.driver_phone} mono />
            </Block>
            <Block title="Exit & Destination">
              <Row k="Exit note number" v={r.exit_note_number} mono strong />
              <Row k="Destination of goods" v={r.destination} strong />
              <Row k="Dispatching officer" v={r.officer_name} />
              <Row k="Entry remaining after load" v={litres(entryRemaining)} mono />
            </Block>
          </div>

          <div className="print-avoid-break mt-6 grid grid-cols-[1.25fr_1fr] gap-5">
            <Block title="Tank Compartment Calibration">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-300 text-left text-[10px] uppercase tracking-wider text-slate-500">
                    <th className="py-1.5 font-semibold">Compartment</th>
                    <th className="py-1.5 text-right font-semibold">Litres</th>
                    <th className="py-1.5 text-right font-semibold">Ullage / Dip (mm)</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {r.compartments.map((c) => (
                    <tr key={c.label} className="border-b border-slate-100">
                      <td className="py-1.5 font-sans">{c.label}</td>
                      <td className="py-1.5 text-right">{num(c.litres)}</td>
                      <td className="py-1.5 text-right">{num(c.ullage_mm)}</td>
                    </tr>
                  ))}
                  {r.compartments.length === 0 && <tr><td colSpan={3} className="py-2 font-sans text-slate-400">No readings recorded</td></tr>}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-navy-900 font-semibold text-navy-900">
                    <td className="py-1.5">Total calibrated</td>
                    <td className="py-1.5 text-right font-mono tabular-nums">{litres(calibrated)}</td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </Block>
            <Block title="Volume Reconciliation">
              <div className="space-y-2.5 pt-1">
                <Big k="Volume paid for" v={litres(r.volume_paid_for)} />
                <Big k="Volume taken" v={litres(r.volume_taken)} />
                <div className="border-t-2 border-navy-900 pt-2.5">
                  <Big k="Balance of volume" v={`${balance < 0 ? '−' : ''}${litres(Math.abs(balance))}`} tone={balance < 0 ? 'text-red-700' : balance > 0 ? 'text-amber-700' : 'text-emerald-700'} />
                  <div className="mt-0.5 text-right text-[10px] uppercase tracking-wider text-slate-500">{balance < 0 ? 'Over-lifted' : balance > 0 ? 'Outstanding to client' : 'Fully settled'}</div>
                </div>
              </div>
            </Block>
          </div>

          <div className="print-avoid-break mt-10 grid grid-cols-3 gap-6">
            {['Dispatching Officer', 'Driver', 'URA Customs Officer'].map((s, i) => (
              <div key={s}>
                <div className="h-14 border-b border-slate-400" />
                <div className="mt-1.5 text-xs font-semibold text-navy-900">{s}</div>
                <div className="text-[11px] text-slate-500">{i === 0 ? r.officer_name : i === 1 ? r.driver_name : 'Name, signature & stamp'}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">Date: ____________</div>
              </div>
            ))}
          </div>

          <footer className="mt-10 flex justify-between border-t border-slate-200 pt-3 text-[10px] text-slate-400">
            <span>Generated {dateTime(new Date().toISOString())}{r.updated_by_name && ` · Last edited by ${r.updated_by_name}, ${dateTime(r.updated_at!)}`}</span>
            <span>Carry this note with the consignment until delivery at destination.</span>
          </footer>
        </div>
      </article>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded border border-slate-300">
      <div className="border-b border-slate-300 bg-slate-50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-900 print:bg-slate-100">{title}</div>
      <div className="px-3 py-2">{children}</div>
    </section>
  )
}

function Row({ k, v, mono, strong }: { k: string; v: string; mono?: boolean; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3 border-b border-dotted border-slate-200 py-1.5 text-sm last:border-0">
      <span className="text-slate-500">{k}</span>
      <span className={`text-right ${mono ? 'font-mono tabular-nums' : ''} ${strong ? 'font-semibold text-navy-900' : 'text-slate-800'}`}>{v}</span>
    </div>
  )
}

function Big({ k, v, tone = 'text-navy-900' }: { k: string; v: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-sm text-slate-600">{k}</span>
      <span className={`font-mono text-lg font-semibold tabular-nums ${tone}`}>{v}</span>
    </div>
  )
}

/** Decorative code-128-style stripe derived from the dispatch number. */
function Barcode({ value }: { value: string }) {
  const bars = [...value].flatMap((ch) => {
    const c = ch.charCodeAt(0)
    return [(c % 3) + 1, ((c >> 2) % 2) + 1, (c % 4) + 1]
  })
  let x = 0
  return (
    <svg viewBox={`0 0 ${bars.reduce((a, b) => a + b + 1, 0)} 20`} className="ml-auto mt-1 h-7 w-40" preserveAspectRatio="none" aria-hidden>
      {bars.map((w, i) => {
        const rect = i % 2 === 0 ? <rect key={i} x={x} y={0} width={w} height={20} fill="#0d1a2b" /> : null
        x += w + 1
        return rect
      })}
    </svg>
  )
}
