export type Role = 'admin' | 'officer' | 'client'

export const ROLE_LABEL: Record<Role, string> = {
  admin: 'Administrator',
  officer: 'Officer',
  client: 'Client',
}

export interface UserProfile {
  id: string
  full_name: string
  email: string
  role: Role
  /** Staff station (Administrators & Officers) */
  station?: string | null
  /** Linked client company — required for Client users */
  client_id?: string | null
  created_at: string
}

export interface Client {
  id: string
  name: string
  tin: string
  contact_person: string
  phone: string
  email: string
  created_at: string
}

export interface Compartment {
  label: string
  litres: number
  ullage_mm: number
}

export type WeightUnit = 'MT' | 'KG'

export interface FuelRecord {
  id: string
  dispatch_number: string
  client_id: string
  // Section A — customs entry
  entry_number: string
  location_of_goods: string
  product: string
  weight: number
  weight_unit: WeightUnit
  entry_volume: number
  // Section B — dispatch, driver & exit
  truck_number: string
  driver_name: string
  driver_id: string
  driver_phone: string
  compartments: Compartment[]
  exit_note_number: string
  destination: string
  volume_paid_for: number
  volume_taken: number
  exit_date: string
  // Officer & audit
  officer_id: string
  officer_name: string
  created_at: string
  updated_by?: string | null
  updated_by_name?: string | null
  updated_at?: string | null
}

export type FuelRecordInput = Omit<
  FuelRecord,
  'id' | 'dispatch_number' | 'created_at' | 'officer_id' | 'officer_name' | 'updated_by' | 'updated_by_name' | 'updated_at'
>
