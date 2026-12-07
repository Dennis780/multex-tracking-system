import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronsUpDown, Plus } from 'lucide-react'
import { cx } from './ui'

interface Group { label: string; options: string[] }

/** Searchable dropdown that also accepts free-text custom values. */
export function Combobox({ value, onChange, groups, placeholder, invalid, id }: { value: string; onChange: (v: string) => void; groups: Group[]; placeholder?: string; invalid?: boolean; id?: string }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const q = query.trim().toLowerCase()
  const filtered = useMemo(
    () => groups.map((g) => ({ ...g, options: g.options.filter((o) => o.toLowerCase().includes(q)) })).filter((g) => g.options.length),
    [groups, q],
  )
  const flat = filtered.flatMap((g) => g.options)
  const exact = flat.some((o) => o.toLowerCase() === q)
  const items = [...flat, ...(q && !exact ? [`__custom__${query.trim()}`] : [])]

  const pick = (v: string) => {
    onChange(v.startsWith('__custom__') ? v.slice(10) : v)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={ref} className="relative">
      <div className={cx('flex h-10 items-center rounded-md border bg-white pr-2 transition focus-within:border-navy-600 focus-within:ring-3 focus-within:ring-fuel-500/25', invalid ? 'border-red-400' : 'border-slate-300')}>
        <input
          id={id}
          ref={inputRef}
          className="h-full w-full rounded-md bg-transparent px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          placeholder={value || placeholder}
          value={open ? query : value}
          onFocus={() => { setOpen(true); setActive(0) }}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, items.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
            else if (e.key === 'Enter' && open && items[active]) { e.preventDefault(); pick(items[active]) }
            else if (e.key === 'Escape') setOpen(false)
          }}
          role="combobox"
          aria-expanded={open}
          autoComplete="off"
        />
        <button type="button" tabIndex={-1} onClick={() => { setOpen((o) => !o); inputRef.current?.focus() }} className="text-slate-400 hover:text-slate-600">
          <ChevronsUpDown className="size-4" />
        </button>
      </div>
      {open && (
        <div className="absolute z-30 mt-1 max-h-72 w-full animate-pop overflow-y-auto rounded-md border border-slate-200 bg-white py-1 shadow-xl shadow-navy-950/10">
          {filtered.map((g) => (
            <div key={g.label}>
              <div className="px-3 pb-1 pt-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">{g.label}</div>
              {g.options.map((o) => {
                const idx = items.indexOf(o)
                return (
                  <button type="button" key={o} onMouseEnter={() => setActive(idx)} onClick={() => pick(o)} className={cx('flex w-full items-center justify-between px-3 py-1.5 text-left text-sm', idx === active ? 'bg-navy-900 text-white' : 'text-slate-700')}>
                    {o}
                    {o === value && <Check className="size-3.5" />}
                  </button>
                )
              })}
            </div>
          ))}
          {q && !exact && (
            <button type="button" onMouseEnter={() => setActive(items.length - 1)} onClick={() => pick(items[items.length - 1])} className={cx('mt-1 flex w-full items-center gap-2 border-t border-slate-100 px-3 py-2 text-left text-sm', active === items.length - 1 ? 'bg-fuel-500/15 text-navy-900' : 'text-slate-700')}>
              <Plus className="size-3.5 text-fuel-600" /> Use “<span className="font-semibold">{query.trim()}</span>”
            </button>
          )}
          {!items.length && <div className="px-3 py-3 text-sm text-slate-500">Type to add a custom value.</div>}
        </div>
      )}
    </div>
  )
}
