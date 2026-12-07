import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { DatabaseBackup, Download, FileSearch, Printer, RotateCcw } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { AGENCY } from '../lib/constants'
import { balanceOf, computeTotals } from '../lib/calc'
import { dateOnly, dateTime, litres } from '../lib/format'
import { downloadCsv, recordsToCsv } from '../lib/csv'
import { KpiCards } from '../components/KpiCards'
import { LogoMark } from '../components/Logo'
import { BalanceBadge, Button, Card, EmptyState, Field, Input, SectionTitle, Select, useToast } from '../components/ui'

export default function Reports() {
  const { user, visibleRecords, can } = useAuth()
  const { clients } = useData()
  const toast = useToast()
  const isClient = user?.role === 'client'
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [clientId, setClientId] = useState('')
  const [entry, setEntry] = useState('')

  const clientName = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c.name])), [clients])
  const lockedClient = isClient ? user!.client_id! : clientId

  const rows = useMemo(() => {
    const e = entry.trim().toLowerCase()
    const fromT = from ? new Date(`${from}T00:00:00`).getTime() : -Infinity
    const toT = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity
    return visibleRecords.filter((r) => {
      const t = new Date(r.exit_date).getTime()
      return t >= fromT && t <= toT && (!lockedClient || r.client_id === lockedClient) && (!e || r.entry_number.toLowerCase().includes(e))
    })
  }, [visibleRecords, from, to, lockedClient, entry])
  const totals = useMemo(() => computeTotals(rows), [rows])

  const reset = () => { setFrom(''); setTo(''); setClientId(''); setEntry('') }
  const exportCsv = () => {
    const stamp = new Date().toISOString().slice(0, 10)
    const who = lockedClient ? clientName[lockedClient]?.replace(/[^a-z0-9]+/gi, '-').toLowerCase() : 'all-clients'
    downloadCsv(`fuel-statement-${who}-${stamp}.csv`, recordsToCsv(rows, clients))
    toast(`Exported ${rows.length} record${rows.length === 1 ? '' : 's'}`)
  }

  const exportBackup = () => {
    downloadCsv(`fuel-records-backup-${new Date().toISOString().slice(0, 10)}.csv`, recordsToCsv(visibleRecords, clients))
    toast(`Backup exported · ${visibleRecords.length} records`)
  }

  const filterSummary = [
    `Client: ${lockedClient ? clientName[lockedClient] : 'All clients'}`,
    `Period: ${from ? dateOnly(from) : 'Start'} – ${to ? dateOnly(to) : 'Today'}`,
    entry && `Entry no.: ${entry.toUpperCase()}`,
  ].filter(Boolean).join('  ·  ')

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <SectionTitle
          eyebrow="Statements"
          title="Reports & Fuel Movement Statements"
          right={
            <div className="flex flex-wrap gap-2">
              {can.exportBackup && <Button variant="ghost" onClick={exportBackup}><DatabaseBackup className="size-4" /> Full CSV Backup</Button>}
              <Button variant="secondary" onClick={exportCsv} disabled={!rows.length}><Download className="size-4" /> Export Excel / CSV</Button>
              <Button variant="accent" onClick={() => window.print()} disabled={!rows.length}><Printer className="size-4" /> Print / Save PDF</Button>
            </div>
          }
        />
      </div>

      {/* Print-only statement header */}
      <div className="hidden print:block">
        <div className="flex items-start justify-between border-b-2 border-navy-900 pb-3">
          <div className="flex gap-3">
            <LogoMark className="size-10" />
            <div>
              <div className="font-display text-xl font-bold text-navy-900">{AGENCY.legalName}</div>
              <div className="text-[10px] text-slate-600">{AGENCY.address} · {AGENCY.contact}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-semibold uppercase text-navy-900">Fuel Movement Statement</div>
            <div className="text-[10px] text-slate-500">Generated {dateTime(new Date().toISOString())} by {user?.full_name}</div>
          </div>
        </div>
        <div className="my-3 text-[11px] text-slate-700">{filterSummary}</div>
      </div>

      <Card className="p-4 print:hidden">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.4fr_1.2fr_auto] lg:items-end">
          <Field label="From date"><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} max={to || undefined} /></Field>
          <Field label="To date"><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} min={from || undefined} /></Field>
          <Field label="Client name">
            {isClient ? (
              <Input value={clientName[user!.client_id!] ?? ''} readOnly title="Locked to your company" />
            ) : (
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">All clients</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Entry number"><Input value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="e.g. C-482" className="font-mono" /></Field>
          <Button variant="ghost" onClick={reset}><RotateCcw className="size-4" /> Reset Filters</Button>
        </div>
      </Card>

      <KpiCards totals={totals} compact />

      <Card className="overflow-hidden print:rounded-none print:border-0">
        {rows.length === 0 ? (
          <EmptyState icon={<FileSearch className="size-5" />} title="No records match these filters">Widen the date range or clear the entry number search.</EmptyState>
        ) : (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="tbl w-full min-w-[1100px] print:min-w-0">
              <thead className="bg-slate-50/80 print:bg-slate-100">
                <tr>
                  <th>Exit date</th>
                  {!isClient && <th>Client</th>}
                  <th>Entry no.</th>
                  <th>Product</th>
                  <th>Truck / driver</th>
                  <th>Exit note</th>
                  <th>Destination</th>
                  <th className="!text-right">Entry vol.</th>
                  <th className="!text-right">Paid for</th>
                  <th className="!text-right">Taken</th>
                  <th className="!text-right">Balance</th>
                  <th className="print:hidden" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="print-avoid-break">
                    <td className="whitespace-nowrap">{dateOnly(r.exit_date)}</td>
                    {!isClient && <td>{clientName[r.client_id]}</td>}
                    <td className="font-mono font-semibold text-navy-900">{r.entry_number}</td>
                    <td className="whitespace-nowrap">{r.product}</td>
                    <td><div className="font-mono font-semibold">{r.truck_number}</div><div className="text-xs text-slate-500">{r.driver_name}</div></td>
                    <td className="font-mono">{r.exit_note_number}</td>
                    <td>{r.destination}</td>
                    <td className="text-right font-mono tabular-nums">{litres(r.entry_volume)}</td>
                    <td className="text-right font-mono tabular-nums">{litres(r.volume_paid_for)}</td>
                    <td className="text-right font-mono tabular-nums">{litres(r.volume_taken)}</td>
                    <td className="text-right"><BalanceBadge value={balanceOf(r)} /></td>
                    <td className="text-right print:hidden"><Link to={`/dispatch/${r.id}`} className="text-xs font-semibold text-navy-700 hover:text-fuel-600 hover:underline">Note →</Link></td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-navy-900 bg-slate-50 font-semibold text-navy-900 print:bg-transparent">
                  <td colSpan={isClient ? 6 : 7} className="px-3 py-3 text-sm">Totals · {rows.length} dispatch{rows.length === 1 ? '' : 'es'}</td>
                  <td className="px-3 py-3 text-right font-mono text-sm tabular-nums">{litres(totals.entryVolume)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sm tabular-nums">{litres(totals.paidFor)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sm tabular-nums">{litres(totals.taken)}</td>
                  <td className="px-3 py-3 text-right"><BalanceBadge value={totals.balance} /></td>
                  <td className="print:hidden" />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </Card>
      <div className="hidden text-[10px] text-slate-500 print:block">Entry volume totals count each URA entry once. Volumes in litres. This statement contains volume and logistics data only.</div>
    </div>
  )
}
