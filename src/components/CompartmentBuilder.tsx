import { Plus, Trash2 } from 'lucide-react'
import type { Compartment } from '../lib/types'
import { litres } from '../lib/format'

export function CompartmentBuilder({ value, onChange }: { value: Compartment[]; onChange: (v: Compartment[]) => void }) {
  const total = value.reduce((s, c) => s + (Number(c.litres) || 0), 0)
  const set = (i: number, patch: Partial<Compartment>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)))
  const add = () => onChange([...value, { label: `Comp ${value.length + 1}`, litres: 0, ullage_mm: 0 }])
  const remove = (i: number) => onChange(value.filter((_, j) => j !== i).map((c, j) => ({ ...c, label: /^Comp \d+$/.test(c.label) ? `Comp ${j + 1}` : c.label })))

  return (
    <div className="overflow-hidden rounded-md border border-slate-200">
      <div className="grid grid-cols-[1fr_1fr_1fr_36px] gap-px bg-slate-200 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
        <div className="bg-slate-50 px-3 py-2">Compartment</div>
        <div className="bg-slate-50 px-3 py-2">Litres</div>
        <div className="bg-slate-50 px-3 py-2">Ullage / Dip (mm)</div>
        <div className="bg-slate-50" />
      </div>
      {value.map((c, i) => (
        <div key={i} className="grid grid-cols-[1fr_1fr_1fr_36px] items-center border-t border-slate-100">
          <input className="h-10 border-r border-slate-100 px-3 text-sm font-medium focus:bg-fuel-500/5 focus:outline-none" value={c.label} onChange={(e) => set(i, { label: e.target.value })} aria-label={`Compartment ${i + 1} label`} />
          <input type="number" min={0} step="1" className="h-10 border-r border-slate-100 px-3 font-mono text-sm tabular-nums focus:bg-fuel-500/5 focus:outline-none" value={c.litres || ''} placeholder="0" onChange={(e) => set(i, { litres: Number(e.target.value) })} aria-label={`${c.label} litres`} />
          <input type="number" min={0} step="1" className="h-10 border-r border-slate-100 px-3 font-mono text-sm tabular-nums focus:bg-fuel-500/5 focus:outline-none" value={c.ullage_mm || ''} placeholder="0" onChange={(e) => set(i, { ullage_mm: Number(e.target.value) })} aria-label={`${c.label} ullage`} />
          <button type="button" onClick={() => remove(i)} className="grid h-10 place-items-center text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Remove ${c.label}`}>
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-3 py-2">
        <button type="button" onClick={add} className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-700 hover:text-navy-900" disabled={value.length >= 8}>
          <Plus className="size-3.5" /> Add compartment
        </button>
        <div className="text-xs text-slate-500">
          Total calibrated volume <span className="ml-2 font-mono text-sm font-semibold tabular-nums text-navy-900">{litres(total)}</span>
        </div>
      </div>
    </div>
  )
}
