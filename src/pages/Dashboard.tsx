import { Fragment, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, FileText, History, Layers, List, Pencil, Phone, Plus, Search, Trash2, Truck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { balanceOf, computeTotals, groupByEntry } from '../lib/calc'
import { dateOnly, dateTime, litres } from '../lib/format'
import type { FuelRecord } from '../lib/types'
import { KpiCards } from '../components/KpiCards'
import { BalanceBadge, Badge, buttonClass, Card, ConfirmDialog, cx, EmptyState, SectionTitle, useToast } from '../components/ui'

type ViewMode = 'all' | 'entry'

export default function Dashboard() {
  const { user, can, visibleRecords } = useAuth()
  const { clients, deleteRecord } = useData()
  const toast = useToast()
  const [mode, setMode] = useState<ViewMode>('all')
  const [q, setQ] = useState('')
  const [toDelete, setToDelete] = useState<FuelRecord | null>(null)

  const clientName = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c.name])), [clients])
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) return visibleRecords
    return visibleRecords.filter((r) =>
      [r.entry_number, clientName[r.client_id], r.truck_number, r.driver_name, r.driver_id, r.exit_note_number, r.destination, r.dispatch_number]
        .some((v) => v?.toLowerCase().includes(s)),
    )
  }, [visibleRecords, q, clientName])
  const totals = useMemo(() => computeTotals(filtered), [filtered])
  const groups = useMemo(() => groupByEntry(filtered), [filtered])
  const isClient = user?.role === 'client'

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow={isClient ? `Client portal · ${clientName[user!.client_id!] ?? ''}` : 'Operations overview'}
        title="Fuel Movement Dashboard"
        right={can.createRecord && (
          <Link to="/records/new" className={buttonClass('accent')}><Plus className="size-4" /> New Entry / Exit</Link>
        )}
      />

      <KpiCards totals={totals} />

      <Card className="animate-rise [animation-delay:200ms]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="inline-flex rounded-md bg-slate-100 p-1" role="tablist">
            {([['all', 'All Dispatches', List], ['entry', 'By URA Entry Number', Layers]] as const).map(([k, label, Icon]) => (
              <button
                key={k}
                role="tab"
                aria-selected={mode === k}
                onClick={() => setMode(k)}
                className={cx('inline-flex items-center gap-2 rounded px-3 py-1.5 text-sm font-semibold transition', mode === k ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-800')}
              >
                <Icon className="size-4" /> {label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-[420px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search entry no., client, truck, driver, exit note, destination…"
              className="h-10 w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-navy-600 focus:outline-none focus:ring-3 focus:ring-fuel-500/25"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={<Truck className="size-5" />} title={q ? 'No matching dispatches' : 'No dispatches yet'}>
            {q ? 'Try a different entry number, truck or driver.' : can.createRecord ? 'Record the first tanker exit to see it here.' : 'Dispatches for your company will appear here.'}
          </EmptyState>
        ) : mode === 'all' ? (
          <DispatchTable records={filtered} clientName={clientName} canEdit={can.editRecord} canDelete={can.deleteRecord} onDelete={setToDelete} />
        ) : (
          <EntryGroups groups={groups} clientName={clientName} />
        )}
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
          <span>{mode === 'all' ? `${filtered.length} dispatch${filtered.length === 1 ? '' : 'es'}` : `${groups.length} URA entr${groups.length === 1 ? 'y' : 'ies'}`}{q && ` matching “${q}”`}</span>
          <span className="font-mono tabular-nums">Balance key: <span className="text-red-600">● over-lifted</span> · <span className="text-amber-600">● outstanding</span> · <span className="text-emerald-600">● settled</span></span>
        </div>
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete fuel record?"
        message={toDelete && <>This permanently removes dispatch <span className="font-mono font-semibold text-navy-900">{toDelete.dispatch_number}</span> (truck {toDelete.truck_number}, exit note {toDelete.exit_note_number}). This cannot be undone.</>}
        onConfirm={() => { if (toDelete) { deleteRecord(toDelete.id); toast(`Deleted ${toDelete.dispatch_number}`) } }}
      />
    </div>
  )
}

function DispatchTable({ records, clientName, canEdit, canDelete, onDelete }: { records: FuelRecord[]; clientName: Record<string, string>; canEdit: boolean; canDelete: boolean; onDelete: (r: FuelRecord) => void }) {
  return (
    <div className="overflow-x-auto">
      <table className="tbl w-full min-w-[1320px]">
        <thead className="bg-slate-50/80">
          <tr>
            <th>Exit date</th>
            <th>Client</th>
            <th>Entry no. &amp; location</th>
            <th>Product</th>
            <th>Truck &amp; driver</th>
            <th>Exit note</th>
            <th>Destination</th>
            <th className="!text-right">Paid for</th>
            <th className="!text-right">Taken</th>
            <th className="!text-right">Balance</th>
            <th>Audit</th>
            <th className="!text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((r) => (
            <tr key={r.id}>
              <td className="whitespace-nowrap">
                <div className="font-medium text-slate-800">{dateOnly(r.exit_date)}</div>
                <div className="font-mono text-[11px] text-slate-400">{new Date(r.exit_date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} · {r.dispatch_number}</div>
              </td>
              <td className="max-w-[180px] font-medium text-slate-800">{clientName[r.client_id] ?? '—'}</td>
              <td>
                <div className="font-mono text-sm font-semibold text-navy-900">{r.entry_number}</div>
                <div className="text-xs text-slate-500">{r.location_of_goods}</div>
              </td>
              <td><Badge tone="slate">{r.product}</Badge></td>
              <td className="whitespace-nowrap">
                <div className="font-mono text-sm font-semibold text-navy-900">{r.truck_number}</div>
                <div className="text-xs text-slate-700">{r.driver_name}</div>
                <div className="font-mono text-[11px] text-slate-400">ID {r.driver_id}</div>
                <a href={`tel:${r.driver_phone.replace(/\s/g, '')}`} className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-navy-600 hover:text-fuel-600 hover:underline">
                  <Phone className="size-3" /> {r.driver_phone}
                </a>
              </td>
              <td className="font-mono text-sm">{r.exit_note_number}</td>
              <td className="whitespace-nowrap">{r.destination}</td>
              <td className="text-right font-mono tabular-nums">{litres(r.volume_paid_for)}</td>
              <td className="text-right font-mono tabular-nums">{litres(r.volume_taken)}</td>
              <td className="text-right"><BalanceBadge value={balanceOf(r)} /></td>
              <td>
                {r.updated_by_name ? (
                  <span title={`Last edited by ${r.updated_by_name} · ${dateTime(r.updated_at!)}`} className="inline-flex cursor-help items-start gap-1 text-xs text-slate-500">
                    <History className="mt-0.5 size-3.5 text-fuel-600" />
                    <span>Last edited by<br /><span className="font-medium text-slate-700">{r.updated_by_name}</span></span>
                  </span>
                ) : (
                  <span className="text-xs text-slate-400" title={`Recorded by ${r.officer_name}`}>By {r.officer_name}</span>
                )}
              </td>
              <td>
                <div className="flex justify-end gap-1">
                  <Link to={`/dispatch/${r.id}`} title="Print Dispatch Note" className="inline-flex h-8 items-center gap-1.5 rounded-md bg-navy-900 px-2.5 text-xs font-semibold text-white hover:bg-navy-800">
                    <FileText className="size-3.5" /> Dispatch Note
                  </Link>
                  {canEdit && (
                    <Link to={`/records/${r.id}/edit`} title="Edit" className="grid size-8 place-items-center rounded-md text-slate-500 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 hover:text-navy-900">
                      <Pencil className="size-3.5" />
                    </Link>
                  )}
                  {canDelete && (
                    <button onClick={() => onDelete(r)} title="Delete" className="grid size-8 place-items-center rounded-md text-slate-500 ring-1 ring-inset ring-slate-300 hover:bg-red-50 hover:text-red-600 hover:ring-red-300">
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EntryGroups({ groups, clientName }: { groups: ReturnType<typeof groupByEntry>; clientName: Record<string, string> }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="overflow-x-auto">
      <table className="tbl w-full min-w-[1080px]">
        <thead className="bg-slate-50/80">
          <tr>
            <th className="w-8" />
            <th>URA entry no.</th>
            <th>Client</th>
            <th>Product &amp; location</th>
            <th className="!text-right">Declared entry volume</th>
            <th className="!text-center">Trucks</th>
            <th className="!text-right">Cumulative taken</th>
            <th className="w-[220px]">Dispatch progress</th>
            <th className="!text-right">Remaining undispatched</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const pct = g.entryVolume ? Math.min(100, (g.taken / g.entryVolume) * 100) : 0
            const isOpen = open === g.key
            return (
              <Fragment key={g.key}>
                <tr className="cursor-pointer" onClick={() => setOpen(isOpen ? null : g.key)}>
                  <td className="text-slate-400">{isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}</td>
                  <td>
                    <div className="font-mono text-sm font-semibold text-navy-900">{g.entry_number}</div>
                    <div className="text-[11px] text-slate-400">Last exit {dateOnly(g.lastExit)}</div>
                  </td>
                  <td className="font-medium">{clientName[g.client_id]}</td>
                  <td><Badge tone="slate">{g.product}</Badge><div className="mt-1 text-xs text-slate-500">{g.location_of_goods}</div></td>
                  <td className="text-right font-mono font-semibold tabular-nums text-navy-900">{litres(g.entryVolume)}</td>
                  <td className="text-center"><span className="inline-flex items-center gap-1 font-mono tabular-nums"><Truck className="size-3.5 text-slate-400" />{g.trucks}</span></td>
                  <td className="text-right font-mono tabular-nums">{litres(g.taken)}</td>
                  <td>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className={cx('h-full rounded-full transition-all', g.remaining < 0 ? 'bg-red-500' : pct >= 100 ? 'bg-emerald-500' : 'bg-navy-700')} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">{pct.toFixed(1)}% dispatched</div>
                  </td>
                  <td className="text-right"><BalanceBadge value={g.remaining} /></td>
                </tr>
                {isOpen && (
                  <tr className="!bg-slate-50/60">
                    <td />
                    <td colSpan={8} className="!pt-0">
                      <div className="animate-fade overflow-hidden rounded-md border border-slate-200 bg-white">
                        <table className="w-full text-xs">
                          <tbody>
                            {g.records.map((r) => (
                              <tr key={r.id} className="border-t border-slate-100 first:border-0">
                                <td className="px-3 py-2 font-mono font-semibold text-navy-900">{r.truck_number}</td>
                                <td className="px-3 py-2">{r.driver_name}</td>
                                <td className="px-3 py-2 font-mono text-slate-500">{r.exit_note_number}</td>
                                <td className="px-3 py-2">{r.destination}</td>
                                <td className="px-3 py-2 text-slate-500">{dateTime(r.exit_date)}</td>
                                <td className="px-3 py-2 text-right font-mono tabular-nums">{litres(r.volume_taken)}</td>
                                <td className="px-3 py-2 text-right">
                                  <Link to={`/dispatch/${r.id}`} className="font-semibold text-navy-700 hover:text-fuel-600 hover:underline">Dispatch note →</Link>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
