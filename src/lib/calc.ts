import type { FuelRecord } from './types'

export const balanceOf = (r: Pick<FuelRecord, 'volume_paid_for' | 'volume_taken'>) => r.volume_paid_for - r.volume_taken

export const compartmentTotal = (r: Pick<FuelRecord, 'compartments'>) =>
  r.compartments.reduce((s, c) => s + (Number(c.litres) || 0), 0)

export const entryKey = (r: Pick<FuelRecord, 'entry_number' | 'client_id'>) =>
  `${r.client_id}::${r.entry_number.trim().toUpperCase()}`

export interface Totals {
  entryVolume: number
  paidFor: number
  taken: number
  balance: number
  count: number
}

/** Entry volume is declared once per URA entry, so it is summed across unique entry numbers (per client). */
export function computeTotals(records: FuelRecord[]): Totals {
  const entries = new Map<string, number>()
  let paidFor = 0
  let taken = 0
  for (const r of records) {
    const k = entryKey(r)
    entries.set(k, Math.max(entries.get(k) ?? 0, r.entry_volume))
    paidFor += r.volume_paid_for
    taken += r.volume_taken
  }
  const entryVolume = [...entries.values()].reduce((a, b) => a + b, 0)
  return { entryVolume, paidFor, taken, balance: paidFor - taken, count: records.length }
}

export interface EntryGroup {
  key: string
  entry_number: string
  client_id: string
  location_of_goods: string
  product: string
  entryVolume: number
  trucks: number
  taken: number
  paidFor: number
  remaining: number
  lastExit: string
  records: FuelRecord[]
}

export function groupByEntry(records: FuelRecord[]): EntryGroup[] {
  const map = new Map<string, EntryGroup>()
  for (const r of records) {
    const k = entryKey(r)
    let g = map.get(k)
    if (!g) {
      g = {
        key: k,
        entry_number: r.entry_number,
        client_id: r.client_id,
        location_of_goods: r.location_of_goods,
        product: r.product,
        entryVolume: 0,
        trucks: 0,
        taken: 0,
        paidFor: 0,
        remaining: 0,
        lastExit: r.exit_date,
        records: [],
      }
      map.set(k, g)
    }
    g.entryVolume = Math.max(g.entryVolume, r.entry_volume)
    g.trucks += 1
    g.taken += r.volume_taken
    g.paidFor += r.volume_paid_for
    if (r.exit_date > g.lastExit) g.lastExit = r.exit_date
    g.records.push(r)
  }
  for (const g of map.values()) g.remaining = g.entryVolume - g.taken
  return [...map.values()].sort((a, b) => b.lastExit.localeCompare(a.lastExit))
}
