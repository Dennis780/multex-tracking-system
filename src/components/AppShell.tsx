import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Building2, FileBarChart2, KeyRound, LayoutDashboard, LogOut, Menu, PlusSquare, ShieldCheck, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { ChangePasswordModal } from './ChangePasswordModal'
import { Wordmark } from './Logo'
import { cx, RoleBadge } from './ui'

export function AppShell() {
  const { user, can, signOut } = useAuth()
  const { clients } = useData()
  const nav = useNavigate()
  const [pwOpen, setPwOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  if (!user) return null
  const company = user.client_id ? clients.find((c) => c.id === user.client_id)?.name : null

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/records/new', label: 'New Entry / Exit', icon: PlusSquare, show: can.createRecord },
    { to: '/reports', label: 'Reports & Statements', icon: FileBarChart2, show: true },
    { to: '/clients', label: 'Clients', icon: Building2, show: can.manageClients },
    { to: '/admin/users', label: 'Users & Roles', icon: ShieldCheck, show: can.manageUsers },
  ].filter((l) => l.show)

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-5"><Wordmark light /></div>
      <div className="px-3">
        <div className="px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Operations</div>
        <nav className="space-y-0.5">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/dashboard'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cx(
                  'group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cx('absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-fuel-500 transition', isActive ? 'opacity-100' : 'opacity-0')} />
                  <l.icon className={cx('size-4', isActive ? 'text-fuel-400' : 'text-slate-500 group-hover:text-slate-300')} />
                  {l.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mt-auto p-3">
        <div className="rounded-md border border-white/[0.06] bg-white/[0.03] p-3">
          <div className="text-sm font-semibold text-white">{user.full_name}</div>
          <div className="truncate text-xs text-slate-400">{user.email}</div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <RoleBadge role={user.role} />
            {user.station && <span className="text-[11px] text-slate-400">{user.station}</span>}
          </div>
          {company && <div className="mt-2 text-[11px] text-slate-400">Company · <span className="text-slate-200">{company}</span></div>}
        </div>
        <div className="hazard mt-3 h-1 rounded-full opacity-60" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen lg:pl-64 print:pl-0">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block print:hidden">{sidebar}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden print:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 animate-rise bg-navy-900">
            <button className="absolute right-3 top-4 text-slate-400" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur sm:px-6 print:hidden">
        <button className="rounded p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu className="size-5" /></button>
        <div className="hidden items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-slate-500 sm:flex">
          <span className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20" />
          {company ? `Client portal · ${company}` : user.station ?? 'Operations'}
        </div>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={() => setPwOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            <KeyRound className="size-4" /> <span className="hidden sm:inline">Change Password</span>
          </button>
          <button onClick={() => { signOut(); nav('/login') }} className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            <LogOut className="size-4" /> <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8 print:max-w-none print:p-0">
        <Outlet />
      </main>
      <ChangePasswordModal open={pwOpen} onClose={() => setPwOpen(false)} />
    </div>
  )
}
