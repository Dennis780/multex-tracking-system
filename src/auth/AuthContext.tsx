import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useData } from '../data/store'
import type { FuelRecord, Role, UserProfile } from '../lib/types'

interface AuthContextValue {
  user: UserProfile | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
  changePassword: (password: string) => Promise<void>
  requestPasswordReset: (email: string) => Promise<void>
  bootstrapAdmin: (input: { full_name: string; email: string; password: string }) => Promise<void>
  can: Permissions
  /** Records the signed-in user may see — Clients only ever see their own company's records. */
  visibleRecords: FuelRecord[]
}

export interface Permissions {
  createRecord: boolean
  editRecord: boolean
  deleteRecord: boolean
  manageClients: boolean
  manageUsers: boolean
  exportBackup: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms))

export function permissionsFor(role: Role | undefined): Permissions {
  return {
    createRecord: role === 'admin' || role === 'officer',
    editRecord: role === 'admin' || role === 'officer',
    deleteRecord: role === 'admin',
    manageClients: role === 'admin' || role === 'officer',
    manageUsers: role === 'admin',
    exportBackup: role === 'admin',
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const data = useData()
  const [userId, setUserId] = useState<string | null>(null)
  const user = data.users.find((u) => u.id === userId) ?? null

  const signIn = useCallback(async (email: string, password: string) => {
    await wait()
    const e = email.trim().toLowerCase()
    const u = data.users.find((x) => x.email === e)
    if (!u || data.passwords[e] !== password) throw new Error('Invalid email or password.')
    setUserId(u.id)
  }, [data])

  const signOut = useCallback(() => setUserId(null), [])

  const changePassword = useCallback(async (password: string) => {
    await wait()
    if (!user) throw new Error('Not signed in.')
    data.setPassword(user.email, password)
  }, [data, user])

  const requestPasswordReset = useCallback(async (_email: string) => {
    await wait(700)
  }, [])

  const bootstrapAdmin = useCallback(async (input: { full_name: string; email: string; password: string }) => {
    await wait()
    if (data.hasAnyUsers()) throw new Error('Initial setup has already been completed.')
    const u = data.createUser({ ...input, role: 'admin', station: 'Head Office — Kampala' })
    setUserId(u.id)
  }, [data])

  const visibleRecords = useMemo(() => {
    if (!user) return []
    const rs = user.role === 'client' ? data.records.filter((r) => r.client_id === user.client_id) : data.records
    return [...rs].sort((a, b) => b.exit_date.localeCompare(a.exit_date))
  }, [data.records, user])

  const value = useMemo<AuthContextValue>(
    () => ({ user, signIn, signOut, changePassword, requestPasswordReset, bootstrapAdmin, can: permissionsFor(user?.role), visibleRecords }),
    [user, signIn, signOut, changePassword, requestPasswordReset, bootstrapAdmin, visibleRecords],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
