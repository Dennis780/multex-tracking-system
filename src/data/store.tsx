/**
 * In-session data store for Milestone 1.
 * The API here (list/create/update/delete) mirrors the backend planned in PLAN.md,
 * so screens won't change when this is swapped for real persistence.
 * Changes live in memory and reset on page reload.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Client, FuelRecord, FuelRecordInput, Role, UserProfile } from '../lib/types'
import { fixtureClients, fixturePasswords, fixtureRecords, fixtureUsers } from './fixtures'
import { generateDispatchNumber, uid } from '../lib/format'

export interface NewUserInput {
  full_name: string
  email: string
  password: string
  role: Role
  station?: string | null
  client_id?: string | null
}

interface DataContextValue {
  records: FuelRecord[]
  clients: Client[]
  users: UserProfile[]
  passwords: Record<string, string>
  hasAnyUsers: () => boolean
  createRecord: (input: FuelRecordInput, by: UserProfile) => FuelRecord
  updateRecord: (id: string, input: FuelRecordInput, by: UserProfile) => FuelRecord
  deleteRecord: (id: string) => void
  createClient: (c: Omit<Client, 'id' | 'created_at'>) => Client
  createUser: (u: NewUserInput) => UserProfile
  updateUser: (id: string, patch: Partial<Pick<UserProfile, 'role' | 'station' | 'client_id' | 'full_name'>>) => void
  deleteUser: (id: string) => void
  setPassword: (email: string, password: string) => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<FuelRecord[]>(fixtureRecords)
  const [clients, setClients] = useState<Client[]>(fixtureClients)
  const [users, setUsers] = useState<UserProfile[]>(fixtureUsers)
  const [passwords, setPasswords] = useState<Record<string, string>>(() => {
    const base: Record<string, string> = {}
    for (const u of fixtureUsers) base[u.email] = fixturePasswords[u.email] ?? 'Welcome#2026'
    return base
  })

  const hasAnyUsers = useCallback(() => users.length > 0, [users])

  const createRecord = useCallback((input: FuelRecordInput, by: UserProfile) => {
    const now = new Date().toISOString()
    const rec: FuelRecord = {
      ...input,
      id: `r-${uid()}`,
      dispatch_number: generateDispatchNumber(new Date(input.exit_date)),
      officer_id: by.id,
      officer_name: by.full_name,
      created_at: now,
      updated_by: null,
      updated_by_name: null,
      updated_at: null,
    }
    setRecords((rs) => [rec, ...rs])
    return rec
  }, [])

  const updateRecord = useCallback((id: string, input: FuelRecordInput, by: UserProfile) => {
    let out!: FuelRecord
    setRecords((rs) =>
      rs.map((r) => {
        if (r.id !== id) return r
        out = { ...r, ...input, updated_by: by.id, updated_by_name: by.full_name, updated_at: new Date().toISOString() }
        return out
      }),
    )
    const existing = records.find((r) => r.id === id)!
    return out ?? { ...existing, ...input, updated_by: by.id, updated_by_name: by.full_name, updated_at: new Date().toISOString() }
  }, [records])

  const deleteRecord = useCallback((id: string) => setRecords((rs) => rs.filter((r) => r.id !== id)), [])

  const createClient = useCallback((c: Omit<Client, 'id' | 'created_at'>) => {
    const client: Client = { ...c, id: `c-${uid()}`, created_at: new Date().toISOString() }
    setClients((cs) => [...cs, client].sort((a, b) => a.name.localeCompare(b.name)))
    return client
  }, [])

  const createUser = useCallback((u: NewUserInput) => {
    const email = u.email.trim().toLowerCase()
    if (users.some((x) => x.email === email)) throw new Error('A user with this email address already exists.')
    const profile: UserProfile = {
      id: `u-${uid()}`,
      full_name: u.full_name.trim(),
      email,
      role: u.role,
      station: u.role === 'client' ? null : u.station ?? null,
      client_id: u.role === 'client' ? u.client_id ?? null : null,
      created_at: new Date().toISOString(),
    }
    setUsers((us) => [...us, profile])
    setPasswords((p) => ({ ...p, [email]: u.password }))
    return profile
  }, [users])

  const updateUser = useCallback<DataContextValue['updateUser']>((id, patch) => {
    setUsers((us) =>
      us.map((u) => {
        if (u.id !== id) return u
        const next = { ...u, ...patch }
        if (next.role === 'client') next.station = null
        else next.client_id = null
        return next
      }),
    )
  }, [])

  const deleteUser = useCallback((id: string) => setUsers((us) => us.filter((u) => u.id !== id)), [])

  const setPassword = useCallback((email: string, password: string) => {
    setPasswords((p) => ({ ...p, [email.toLowerCase()]: password }))
  }, [])

  const value = useMemo<DataContextValue>(
    () => ({ records, clients, users, passwords, hasAnyUsers, createRecord, updateRecord, deleteRecord, createClient, createUser, updateUser, deleteUser, setPassword }),
    [records, clients, users, passwords, hasAnyUsers, createRecord, updateRecord, deleteRecord, createClient, createUser, updateUser, deleteUser, setPassword],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside <DataProvider>')
  return ctx
}
