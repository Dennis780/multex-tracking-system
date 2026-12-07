import { useMemo, useState } from 'react'
import { Building2, Mail, Phone, Plus, Search } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { computeTotals } from '../lib/calc'
import { dateOnly, litres } from '../lib/format'
import { BalanceBadge, Button, Card, EmptyState, Field, Input, Modal, SectionTitle, useToast } from '../components/ui'

export default function Clients() {
  const { clients, records, users, createClient } = useData()
  const { can } = useAuth()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', tin: '', contact_person: '', phone: '', email: '' })
  const [error, setError] = useState('')

  const stats = useMemo(() => {
    const m: Record<string, ReturnType<typeof computeTotals>> = {}
    for (const c of clients) m[c.id] = computeTotals(records.filter((r) => r.client_id === c.id))
    return m
  }, [clients, records])

  const list = clients.filter((c) => [c.name, c.tin, c.contact_person, c.email].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.tin.trim()) return setError('Company name and TIN are required.')
    if (clients.some((c) => c.name.toLowerCase() === form.name.trim().toLowerCase())) return setError('A client with this name is already registered.')
    const c = createClient({ name: form.name.trim(), tin: form.tin.trim(), contact_person: form.contact_person.trim(), phone: form.phone.trim(), email: form.email.trim().toLowerCase() })
    toast(`${c.name} registered`)
    setForm({ name: '', tin: '', contact_person: '', phone: '', email: '' })
    setError('')
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <SectionTitle
        eyebrow="Consignees"
        title="Client Companies"
        right={can.manageClients && <Button variant="accent" onClick={() => setOpen(true)}><Plus className="size-4" /> Add Client</Button>}
      />
      <Card>
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, TIN or contact…" className="pl-9" />
          </div>
        </div>
        {list.length === 0 ? (
          <EmptyState icon={<Building2 className="size-5" />} title="No clients found">Register a client company to start recording its fuel entries.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl w-full min-w-[960px]">
              <thead className="bg-slate-50/80">
                <tr>
                  <th>Company</th>
                  <th>Contact</th>
                  <th className="!text-center">Portal users</th>
                  <th className="!text-center">Dispatches</th>
                  <th className="!text-right">Entry volume</th>
                  <th className="!text-right">Taken</th>
                  <th className="!text-right">Balance</th>
                  <th>Registered</th>
                </tr>
              </thead>
              <tbody>
                {list.map((c) => {
                  const s = stats[c.id]
                  return (
                    <tr key={c.id}>
                      <td><div className="font-semibold text-navy-900">{c.name}</div><div className="font-mono text-[11px] text-slate-400">TIN {c.tin}</div></td>
                      <td>
                        <div className="text-slate-800">{c.contact_person || '—'}</div>
                        {c.phone && <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="flex items-center gap-1 font-mono text-[11px] text-navy-600 hover:underline"><Phone className="size-3" />{c.phone}</a>}
                        {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-[11px] text-slate-500 hover:underline"><Mail className="size-3" />{c.email}</a>}
                      </td>
                      <td className="text-center font-mono tabular-nums">{users.filter((u) => u.client_id === c.id).length}</td>
                      <td className="text-center font-mono tabular-nums">{s.count}</td>
                      <td className="text-right font-mono tabular-nums">{litres(s.entryVolume)}</td>
                      <td className="text-right font-mono tabular-nums">{litres(s.taken)}</td>
                      <td className="text-right"><BalanceBadge value={s.balance} /></td>
                      <td className="text-xs text-slate-500">{dateOnly(c.created_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Register Client Company" width="max-w-lg">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
          <Field label="Company name" required className="sm:col-span-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="TIN" required><Input value={form.tin} onChange={(e) => setForm({ ...form, tin: e.target.value })} className="font-mono" /></Field>
          <Field label="Contact person"><Input value={form.contact_person} onChange={(e) => setForm({ ...form, contact_person: e.target.value })} /></Field>
          <Field label="Telephone"><Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+256 7XX XXX XXX" className="font-mono" /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</div>}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Register client</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
