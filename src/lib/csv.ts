import type { Client, FuelRecord } from './types'
import { balanceOf, compartmentTotal } from './calc'

const esc = (v: unknown) => {
  const s = v == null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function recordsToCsv(records: FuelRecord[], clients: Client[]) {
  const name = Object.fromEntries(clients.map((c) => [c.id, c.name]))
  const header = [
    'Dispatch Number', 'Exit Date', 'Client', 'Entry Number', 'Location of Goods', 'Product', 'Weight', 'Weight Unit',
    'Entry Volume (L)', 'Truck Number', 'Driver Name', 'Driver ID', 'Driver Telephone', 'Compartment Readings',
    'Total Calibrated (L)', 'Exit Note Number', 'Destination of Goods', 'Volume Paid For (L)', 'Volume Taken (L)',
    'Balance of Volume (L)', 'Assigned Officer', 'Last Edited By', 'Last Edited At',
  ]
  const rows = records.map((r) => [
    r.dispatch_number, r.exit_date, name[r.client_id] ?? '', r.entry_number, r.location_of_goods, r.product, r.weight, r.weight_unit,
    r.entry_volume, r.truck_number, r.driver_name, r.driver_id, r.driver_phone,
    r.compartments.map((c) => `${c.label}: ${c.litres} L @ ${c.ullage_mm} mm`).join('; '),
    compartmentTotal(r), r.exit_note_number, r.destination, r.volume_paid_for, r.volume_taken, balanceOf(r),
    r.officer_name, r.updated_by_name ?? '', r.updated_at ?? '',
  ])
  return [header, ...rows].map((row) => row.map(esc).join(',')).join('\r\n')
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
