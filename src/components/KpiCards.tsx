import { ArrowDownToLine, ClipboardCheck, Gauge, Truck } from 'lucide-react'
import type { Totals } from '../lib/calc'
import { num } from '../lib/format'
import { cx } from './ui'

export function KpiCards({ totals, compact }: { totals: Totals; compact?: boolean }) {
  const items = [
    { label: 'Total Entry Volume', sub: 'Across unique URA entries', value: totals.entryVolume, icon: ArrowDownToLine },
    { label: 'Total Volume Paid For', sub: `${totals.count} dispatch${totals.count === 1 ? '' : 'es'}`, value: totals.paidFor, icon: ClipboardCheck },
    { label: 'Total Volume Taken', sub: 'Exited / loaded out', value: totals.taken, icon: Truck },
    { label: 'Remaining Balance', sub: 'Paid for − taken', value: totals.balance, icon: Gauge, balance: true },
  ]
  return (
    <div className={cx('grid gap-3 sm:grid-cols-2 xl:grid-cols-4', compact && 'print:grid-cols-4')}>
      {items.map((k, i) => {
        const Icon = k.icon
        const tone = !k.balance ? '' : k.value < 0 ? 'text-red-600' : k.value > 0 ? 'text-amber-600' : 'text-emerald-600'
        return (
          <div key={k.label} style={{ animationDelay: `${i * 60}ms` }} className="relative animate-rise overflow-hidden rounded-lg border border-slate-200/80 bg-white p-4 print:border-slate-400 print:p-2">
            <div className="absolute inset-y-0 left-0 w-1 bg-navy-900 print:hidden" style={k.balance ? { background: 'var(--color-fuel-500)' } : undefined} />
            <div className="flex items-start justify-between">
              <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-500">{k.label}</div>
              <Icon className="size-4 text-slate-300 print:hidden" />
            </div>
            <div className={cx('mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight text-navy-900 print:text-base', tone)}>
              {k.balance && k.value < 0 ? '−' : ''}{num(Math.abs(k.value))}<span className="ml-1 text-sm font-medium text-slate-400">L</span>
            </div>
            <div className="mt-0.5 text-xs text-slate-500 print:hidden">{k.sub}</div>
          </div>
        )
      })}
    </div>
  )
}
