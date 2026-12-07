import { useMemo, useState } from 'react'
import { KeyRound, Pencil, ShieldCheck, Trash2, UserPlus, Wand2 } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { STATIONS } from '../lib/constants'
import { dateOnly } from '../lib/format'
import { ROLE_LABEL, type Role, type UserProfile } from '../lib/types'
import { Button, Card, ConfirmDialog, cx, Field, Input, Modal, RoleBadge, SectionTitle, Select, useToast } from '../components/ui'

const tempPassword = () => {
  const words = ['Malaba', 'Elegu', 'Jinja', 'Busia', 'Gulu', 'Tororo', 'Hoima', 'Kasese']
  return `${words[Math.floor(Math.random() * words.length)]}#${Math.floor(1000 + Math.random() * 9000)}`
}

const blank = { full_name: '', email: '', password: '', role: 'officer' as Role, station: '', client_id: '' }

export default function AdminUsers() {
  const { users, clients, createUser, updateUser, deleteUser, setPassword } = useData()
  const { user: me } = useAuth()
  const toast = useToast()
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<UserProfile | null>(null)
  const [resetting, setResetting] = useState<UserProfile | null>(null)
  const [deleting, setDeleting] = useState<UserProfile | null>(null)
  const [filter, setFilter] = useState<Role | 'all'>('all')

  const clientName = useMemo(() => Object.fromEntries(clients.map((c) => [c.id, c.name])), [clients])
  const adminCount = users.filter((u) => u.role === 'admin').length
  const list = users.filter((u) => filter === 'all' || u.role === filter)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) return setError('Temporary password must be at least 8 characters.')
    if (form.role === 'client' && !form.client_id) return setError('Select the client company this user belongs to.')
    setBusy(true)
    await new Promise((r) => setTimeout(r, 400))
    try {
      const u = createUser({ ...form, station: form.station || null, client_id: form.client_id || null })
      toast(`${ROLE_LABEL[u.role]} account created for ${u.full_name}`)
      setForm(blank)
    } catch (x) {
      setError((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const changeRole = (u: UserProfile, role: Role) => {
    if (u.role === 'admin' && role !== 'admin' && adminCount <= 1) return toast('At least one Administrator is required', 'error')
    if (role === 'client') return setEditing({ ...u, role })
    updateUser(u.id, { role })
    toast(`${u.full_name} is now ${ROLE_LABEL[role] === 'Administrator' ? 'an' : 'a'} ${ROLE_LABEL[role]}`)
  }

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Administration" title="Users & Roles" />
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Card className="overflow-hidden xl:sticky xl:top-20 xl:self-start">
          <div className="flex items-center gap-2 bg-navy-900 px-5 py-3.5 text-white">
            <UserPlus className="size-4 text-fuel-400" />
            <div className="font-display text-lg font-semibold">Create New User</div>
          </div>
          <form onSubmit={submit} className="space-y-3 p-5">
            <Field label="Full name" required><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></Field>
            <Field label="Email address" required><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></Field>
            <Field label="Temporary password" required hint="Share securely — the user should change it after first sign-in.">
              <div className="flex gap-2">
                <Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="font-mono" required />
                <Button type="button" variant="secondary" onClick={() => setForm({ ...form, password: tempPassword() })} title="Generate"><Wand2 className="size-4" /></Button>
              </div>
            </Field>
            <Field label="Assigned role" required>
              <div className="grid grid-cols-3 gap-1 rounded-md bg-slate-100 p-1">
                {(['admin', 'officer', 'client'] as Role[]).map((r) => (
                  <button type="button" key={r} onClick={() => setForm({ ...form, role: r })} className={cx('rounded px-2 py-1.5 text-xs font-semibold transition', form.role === r ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-slate-800')}>
                    {ROLE_LABEL[r]}
                  </button>
                ))}
              </div>
            </Field>
            {form.role === 'client' ? (
              <Field label="Linked client company" required>
                <Select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}>
                  <option value="">Select company…</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </Field>
            ) : (
              <Field label="Assigned station">
                <Select value={form.station} onChange={(e) => setForm({ ...form, station: e.target.value })}>
                  <option value="">Select station…</option>
                  {STATIONS.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
            )}
            {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
            <Button type="submit" className="w-full" loading={busy}><UserPlus className="size-4" /> Create account</Button>
            <p className="text-[11px] leading-relaxed text-slate-500">Accounts are created on the server, so your own session stays signed in.</p>
          </form>
        </Card>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
            <div className="inline-flex rounded-md bg-slate-100 p-1">
              {(['all', 'admin', 'officer', 'client'] as const).map((r) => (
                <button key={r} onClick={() => setFilter(r)} className={cx('rounded px-3 py-1.5 text-xs font-semibold', filter === r ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500')}>
                  {r === 'all' ? 'All' : ROLE_LABEL[r]} <span className="ml-1 font-mono text-slate-400">{r === 'all' ? users.length : users.filter((u) => u.role === r).length}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="size-4 text-emerald-600" /> Clients only ever see their own company’s records.</div>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl w-full min-w-[860px]">
              <thead className="bg-slate-50/80">
                <tr><th>User</th><th>Role</th><th>Station / company</th><th>Created</th><th className="!text-right">Actions</th></tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <div className="grid size-8 place-items-center rounded-full bg-navy-900 font-display text-sm font-semibold text-fuel-400">{u.full_name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</div>
                        <div>
                          <div className="font-semibold text-navy-900">{u.full_name}{u.id === me?.id && <span className="ml-1.5 text-[11px] font-medium text-slate-400">(you)</span>}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <RoleBadge role={u.role} />
                        <select aria-label={`Change role for ${u.full_name}`} value={u.role} onChange={(e) => changeRole(u, e.target.value as Role)} disabled={u.id === me?.id} className="h-7 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-600 disabled:opacity-40">
                          {(['admin', 'officer', 'client'] as Role[]).map((r) => <option key={r} value={r}>{r === 'admin' && u.role === 'officer' ? 'Promote to Administrator' : ROLE_LABEL[r]}</option>)}
                        </select>
                      </div>
                    </td>
                    <td className="text-sm">{u.role === 'client' ? <span className="font-medium">{clientName[u.client_id ?? ''] ?? <span className="text-red-600">Unlinked</span>}</span> : <span className="text-slate-600">{u.station ?? '—'}</span>}</td>
                    <td className="text-xs text-slate-500">{dateOnly(u.created_at)}</td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="secondary" onClick={() => setEditing(u)}><Pencil className="size-3.5" /> Edit</Button>
                        <Button size="sm" variant="secondary" onClick={() => setResetting(u)}><KeyRound className="size-3.5" /> Reset Password</Button>
                        <button onClick={() => setDeleting(u)} disabled={u.id === me?.id} title="Delete user" className="grid size-8 place-items-center rounded-md text-slate-500 ring-1 ring-inset ring-slate-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent">
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {editing && (
        <EditUserModal
          user={editing}
          isSelf={editing.id === me?.id}
          onClose={() => setEditing(null)}
          onSave={(patch) => { updateUser(editing.id, patch); toast(`Updated ${editing.full_name}`); setEditing(null) }}
        />
      )}
      {resetting && (
        <ResetPasswordModal
          user={resetting}
          onClose={() => setResetting(null)}
          onSave={(pw) => { setPassword(resetting.email, pw); toast(`Temporary password issued to ${resetting.full_name}`); setResetting(null) }}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete user?"
        message={deleting && <><b className="text-navy-900">{deleting.full_name}</b> ({deleting.email}) will lose access immediately. Fuel records they created are kept.</>}
        onConfirm={() => {
          if (!deleting) return
          if (deleting.role === 'admin' && adminCount <= 1) return toast('At least one Administrator is required', 'error')
          deleteUser(deleting.id)
          toast(`Deleted ${deleting.full_name}`)
        }}
      />
    </div>
  )
}

function EditUserModal({ user, isSelf, onClose, onSave }: { user: UserProfile; isSelf: boolean; onClose: () => void; onSave: (p: Partial<UserProfile>) => void }) {
  const { clients } = useData()
  const [full_name, setName] = useState(user.full_name)
  const [role, setRole] = useState<Role>(user.role)
  const [station, setStation] = useState(user.station ?? '')
  const [client_id, setClient] = useState(user.client_id ?? '')
  const [error, setError] = useState('')
  return (
    <Modal open onClose={onClose} title={`Edit ${user.full_name}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (role === 'client' && !client_id) return setError('Client users must be linked to a company.')
          onSave({ full_name, role, station: station || null, client_id: client_id || null })
        }}
        className="space-y-3"
      >
        <Field label="Full name"><Input value={full_name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="Role">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)} disabled={isSelf}>
            {(['admin', 'officer', 'client'] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </Select>
        </Field>
        {role === 'client' ? (
          <Field label="Linked client company" required error={error}>
            <Select value={client_id} onChange={(e) => setClient(e.target.value)} invalid={!!error}>
              <option value="">Select company…</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        ) : (
          <Field label="Assigned station">
            <Select value={station} onChange={(e) => setStation(e.target.value)}>
              <option value="">—</option>
              {STATIONS.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </Modal>
  )
}

function ResetPasswordModal({ user, onClose, onSave }: { user: UserProfile; onClose: () => void; onSave: (pw: string) => void }) {
  const [pw, setPw] = useState(tempPassword())
  const [busy, setBusy] = useState(false)
  return (
    <Modal open onClose={onClose} title="Reset Password">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (pw.length < 8) return
          setBusy(true)
          await new Promise((r) => setTimeout(r, 400))
          onSave(pw)
        }}
        className="space-y-4"
      >
        <p className="text-sm text-slate-600">Issue a new temporary password for <b className="text-navy-900">{user.full_name}</b>. Their current password stops working immediately.</p>
        <Field label="New temporary password" hint="At least 8 characters.">
          <div className="flex gap-2">
            <Input value={pw} onChange={(e) => setPw(e.target.value)} className="font-mono" minLength={8} required />
            <Button type="button" variant="secondary" onClick={() => setPw(tempPassword())} title="Generate"><Wand2 className="size-4" /></Button>
          </div>
        </Field>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={busy}><KeyRound className="size-4" /> Issue password</Button>
        </div>
      </form>
    </Modal>
  )
}
