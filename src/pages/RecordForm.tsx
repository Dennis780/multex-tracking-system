import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Info, Save, ShieldCheck, UserCheck } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { LOCATIONS_OF_GOODS, PRODUCTS, TRANSIT_HUBS, UGANDA_HUBS } from '../lib/constants'
import { dateTime, litres, toLocalInput } from '../lib/format'
import { entryKey } from '../lib/calc'
import type { Compartment, FuelRecord, FuelRecordInput, WeightUnit } from '../lib/types'
import { Combobox } from '../components/Combobox'
import { CompartmentBuilder } from '../components/CompartmentBuilder'
import { BalanceBadge, Button, buttonClass, Card, cx, Field, Input, SectionTitle, Select, useToast } from '../components/ui'

interface FormState {
  client_id: string
  entry_number: string
  location_of_goods: string
  product: string
  weight: string
  weight_unit: WeightUnit
  entry_volume: string
  truck_number: string
  driver_name: string
  driver_id: string
  driver_phone: string
  compartments: Compartment[]
  exit_note_number: string
  destination: string
  volume_paid_for: string
  volume_taken: string
  exit_date: string
}

const defaultCompartments = (): Compartment[] => [1, 2, 3, 4].map((n) => ({ label: `Comp ${n}`, litres: 0, ullage_mm: 0 }))

function fromRecord(r: FuelRecord): FormState {
  return {
    client_id: r.client_id,
    entry_number: r.entry_number,
    location_of_goods: r.location_of_goods,
    product: r.product,
    weight: String(r.weight),
    weight_unit: r.weight_unit,
    entry_volume: String(r.entry_volume),
    truck_number: r.truck_number,
    driver_name: r.driver_name,
    driver_id: r.driver_id,
    driver_phone: r.driver_phone,
    compartments: r.compartments.map((c) => ({ ...c })),
    exit_note_number: r.exit_note_number,
    destination: r.destination,
    volume_paid_for: String(r.volume_paid_for),
    volume_taken: String(r.volume_taken),
    exit_date: toLocalInput(r.exit_date),
  }
}

const empty = (): FormState => ({
  client_id: '', entry_number: '', location_of_goods: '', product: '', weight: '', weight_unit: 'MT', entry_volume: '',
  truck_number: '', driver_name: '', driver_id: '', driver_phone: '', compartments: defaultCompartments(),
  exit_note_number: '', destination: '', volume_paid_for: '', volume_taken: '', exit_date: toLocalInput(new Date().toISOString()),
})

export default function RecordForm() {
  const { id } = useParams()
  const { records, clients, createRecord, updateRecord } = useData()
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const existing = id ? records.find((r) => r.id === id) : undefined
  const [f, setF] = useState<FormState>(() => (existing ? fromRecord(existing) : empty()))
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [busy, setBusy] = useState(false)

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((s) => ({ ...s, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const paid = Number(f.volume_paid_for) || 0
  const taken = Number(f.volume_taken) || 0
  const balance = paid - taken
  const calibrated = f.compartments.reduce((s, c) => s + (Number(c.litres) || 0), 0)

  const prior = useMemo(() => {
    if (!f.client_id || !f.entry_number.trim()) return null
    const k = entryKey({ client_id: f.client_id, entry_number: f.entry_number })
    const rs = records.filter((r) => entryKey(r) === k && r.id !== id)
    if (!rs.length) return null
    const declared = Math.max(...rs.map((r) => r.entry_volume))
    const dispatched = rs.reduce((s, r) => s + r.volume_taken, 0)
    return { rs, declared, dispatched, remaining: declared - dispatched, sample: rs[0] }
  }, [f.client_id, f.entry_number, records, id])

  if (id && !existing) return <Navigate to="/dashboard" replace />

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {}
    const req: (keyof FormState)[] = ['client_id', 'entry_number', 'location_of_goods', 'product', 'weight', 'entry_volume', 'truck_number', 'driver_name', 'driver_id', 'driver_phone', 'exit_note_number', 'destination', 'volume_paid_for', 'volume_taken', 'exit_date']
    for (const k of req) if (!String(f[k]).trim()) e[k] = 'Required'
    for (const k of ['weight', 'entry_volume', 'volume_paid_for', 'volume_taken'] as const) if (f[k] && Number(f[k]) < 0) e[k] = 'Must be zero or more'
    const exn = f.exit_note_number.trim().toUpperCase()
    if (exn && records.some((r) => r.id !== id && r.exit_note_number.trim().toUpperCase() === exn)) e.exit_note_number = 'This exit note number is already recorded'
    if (f.driver_phone && !/^\+?[\d\s-]{9,16}$/.test(f.driver_phone.trim())) e.driver_phone = 'Enter a valid phone number'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!user || !validate()) {
      toast('Please complete the highlighted fields', 'error')
      return
    }
    setBusy(true)
    await new Promise((r) => setTimeout(r, 300))
    const input: FuelRecordInput = {
      client_id: f.client_id,
      entry_number: f.entry_number.trim().toUpperCase(),
      location_of_goods: f.location_of_goods.trim(),
      product: f.product,
      weight: Number(f.weight),
      weight_unit: f.weight_unit,
      entry_volume: Number(f.entry_volume),
      truck_number: f.truck_number.trim().toUpperCase(),
      driver_name: f.driver_name.trim(),
      driver_id: f.driver_id.trim().toUpperCase(),
      driver_phone: f.driver_phone.trim(),
      compartments: f.compartments.filter((c) => c.label.trim() || c.litres),
      exit_note_number: f.exit_note_number.trim().toUpperCase(),
      destination: f.destination.trim(),
      volume_paid_for: paid,
      volume_taken: taken,
      exit_date: new Date(f.exit_date).toISOString(),
    }
    const saved = existing ? updateRecord(existing.id, input, user) : createRecord(input, user)
    toast(existing ? `Updated ${saved.dispatch_number}` : `Dispatch ${saved.dispatch_number} created`)
    nav(`/dispatch/${saved.id}`)
  }

  const err = (k: keyof FormState) => errors[k]

  return (
    <form onSubmit={submit} className="space-y-6 pb-24">
      <div>
        <Link to="/dashboard" className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900"><ArrowLeft className="size-4" /> Dashboard</Link>
        <SectionTitle
          eyebrow={existing ? `Editing ${existing.dispatch_number}` : 'Customs entry & tanker exit'}
          title={existing ? 'Edit Fuel Record' : 'New Fuel Entry / Exit'}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-5">
            <Field label="Client / Consignee" required error={err('client_id')}>
              <Select value={f.client_id} onChange={(e) => set('client_id', e.target.value)} invalid={!!err('client_id')}>
                <option value="">Select a registered client…</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name} — TIN {c.tin}</option>)}
              </Select>
            </Field>
          </Card>

          <FormSection letter="A" title="Customs Entry Details" sub="URA declaration for the consignment">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Entry number" required error={err('entry_number')} hint="URA C-Number, e.g. C-48213">
                <Input value={f.entry_number} onChange={(e) => set('entry_number', e.target.value)} placeholder="C-00000" className="font-mono uppercase" invalid={!!err('entry_number')} />
              </Field>
              <Field label="Location of goods" required error={err('location_of_goods')}>
                <Combobox value={f.location_of_goods} onChange={(v) => set('location_of_goods', v)} groups={[{ label: 'Customs points & depots', options: LOCATIONS_OF_GOODS }]} placeholder="Select or type a location" invalid={!!err('location_of_goods')} />
              </Field>
              {prior && (
                <div className="animate-pop sm:col-span-2">
                  <div className="flex flex-col gap-3 rounded-md border border-sky-200 bg-sky-50 p-3.5 text-sm text-sky-900 sm:flex-row sm:items-center">
                    <Info className="size-5 shrink-0 text-sky-600" />
                    <div className="flex-1">
                      Entry <span className="font-mono font-semibold">{f.entry_number.toUpperCase()}</span> already has <b>{prior.rs.length}</b> dispatch{prior.rs.length > 1 ? 'es' : ''} for this client.
                      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs tabular-nums">
                        <span>Declared {litres(prior.declared)}</span>
                        <span>Previously dispatched {litres(prior.dispatched)}</span>
                        <span className={cx('font-semibold', prior.remaining < 0 ? 'text-red-700' : 'text-sky-900')}>Remaining {litres(prior.remaining)}</span>
                      </div>
                    </div>
                    <Button type="button" size="sm" variant="secondary" onClick={() => setF((s) => ({ ...s, location_of_goods: prior.sample.location_of_goods, product: prior.sample.product, weight: String(prior.sample.weight), weight_unit: prior.sample.weight_unit, entry_volume: String(prior.sample.entry_volume) }))}>
                      Use entry details
                    </Button>
                  </div>
                </div>
              )}
              <Field label="Product" required error={err('product')}>
                <Select value={f.product} onChange={(e) => set('product', e.target.value)} invalid={!!err('product')}>
                  <option value="">Select product…</option>
                  {PRODUCTS.map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Weight" required error={err('weight')}>
                <div className="flex">
                  <Input type="number" step="0.001" min={0} value={f.weight} onChange={(e) => set('weight', e.target.value)} className="rounded-r-none font-mono" invalid={!!err('weight')} />
                  <div className="flex rounded-r-md border border-l-0 border-slate-300 bg-slate-50 p-0.5">
                    {(['MT', 'KG'] as const).map((u) => (
                      <button type="button" key={u} onClick={() => set('weight_unit', u)} className={cx('rounded px-2.5 font-mono text-xs font-semibold', f.weight_unit === u ? 'bg-navy-900 text-white' : 'text-slate-500')}>{u}</button>
                    ))}
                  </div>
                </div>
              </Field>
              <Field label="Entry volume (litres)" required error={err('entry_volume')} className="sm:col-span-2" hint="Total litres declared on this URA entry">
                <Input type="number" min={0} value={f.entry_volume} onChange={(e) => set('entry_volume', e.target.value)} className="font-mono" invalid={!!err('entry_volume')} />
              </Field>
            </div>
          </FormSection>

          <FormSection letter="B" title="Dispatch, Driver & Exit Details" sub="Tanker loading-out and driver information">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Truck number" required error={err('truck_number')}>
                <Input value={f.truck_number} onChange={(e) => set('truck_number', e.target.value)} placeholder="UBA 412K" className="font-mono uppercase" invalid={!!err('truck_number')} />
              </Field>
              <Field label="Driver name" required error={err('driver_name')}>
                <Input value={f.driver_name} onChange={(e) => set('driver_name', e.target.value)} placeholder="Full name of tanker driver" invalid={!!err('driver_name')} />
              </Field>
              <Field label="Driver ID / permit number" required error={err('driver_id')} hint="National ID (NIN) or driving permit">
                <Input value={f.driver_id} onChange={(e) => set('driver_id', e.target.value)} placeholder="CM00000000XXXX" className="font-mono uppercase" invalid={!!err('driver_id')} />
              </Field>
              <Field label="Driver telephone" required error={err('driver_phone')}>
                <Input type="tel" value={f.driver_phone} onChange={(e) => set('driver_phone', e.target.value)} placeholder="+256 7XX XXX XXX" className="font-mono" invalid={!!err('driver_phone')} />
              </Field>
              <div className="sm:col-span-2">
                <div className="mb-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600">Tank compartment calibration readings</div>
                <CompartmentBuilder value={f.compartments} onChange={(v) => set('compartments', v)} />
              </div>
              <Field label="Exit note number" required error={err('exit_note_number')} hint="Must be unique">
                <Input value={f.exit_note_number} onChange={(e) => set('exit_note_number', e.target.value)} placeholder="EXN-00000" className="font-mono uppercase" invalid={!!err('exit_note_number')} />
              </Field>
              <Field label="Destination of goods" required error={err('destination')}>
                <Combobox value={f.destination} onChange={(v) => set('destination', v)} groups={[{ label: 'Uganda hubs', options: UGANDA_HUBS }, { label: 'Regional transit', options: TRANSIT_HUBS }]} placeholder="Search or type a destination" invalid={!!err('destination')} />
              </Field>
              <Field label="Volume paid for (litres)" required error={err('volume_paid_for')}>
                <Input type="number" min={0} value={f.volume_paid_for} onChange={(e) => set('volume_paid_for', e.target.value)} className="font-mono" invalid={!!err('volume_paid_for')} />
              </Field>
              <Field label="Volume taken (litres)" required error={err('volume_taken')} hint={calibrated > 0 ? <button type="button" className="font-semibold text-navy-700 hover:underline" onClick={() => set('volume_taken', String(calibrated))}>Use calibrated total ({litres(calibrated)})</button> : undefined}>
                <Input type="number" min={0} value={f.volume_taken} onChange={(e) => set('volume_taken', e.target.value)} className="font-mono" invalid={!!err('volume_taken')} />
              </Field>
              <Field label="Balance of volume (litres)" hint="Volume paid for − volume taken">
                <div className={cx('flex h-10 items-center justify-between rounded-md border px-3 font-mono text-sm font-semibold tabular-nums', balance < 0 ? 'border-red-200 bg-red-50 text-red-700' : balance > 0 ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-emerald-200 bg-emerald-50 text-emerald-700')}>
                  {balance < 0 ? '−' : ''}{litres(Math.abs(balance))}
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-wider">{balance < 0 ? 'Over-lifted' : balance > 0 ? 'Outstanding' : 'Settled'}</span>
                </div>
              </Field>
              <Field label="Exit date & time" required error={err('exit_date')}>
                <Input type="datetime-local" value={f.exit_date} onChange={(e) => set('exit_date', e.target.value)} className="font-mono" invalid={!!err('exit_date')} />
              </Field>
            </div>
          </FormSection>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <Card className="overflow-hidden">
            <div className="bg-navy-900 px-4 py-3 text-white">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-fuel-400">Load summary</div>
              <div className="mt-1 font-display text-xl font-semibold">{f.truck_number.toUpperCase() || 'Truck —'}</div>
              <div className="text-xs text-slate-400">{f.product || 'Product —'} · {f.destination || 'Destination —'}</div>
            </div>
            <dl className="divide-y divide-slate-100 text-sm">
              {[
                ['Entry volume', litres(Number(f.entry_volume) || 0)],
                ['Calibrated total', litres(calibrated)],
                ['Paid for', litres(paid)],
                ['Taken', litres(taken)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between px-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="font-mono tabular-nums text-navy-900">{v}</dd></div>
              ))}
              <div className="flex items-center justify-between px-4 py-2.5"><dt className="text-slate-500">Balance</dt><dd><BalanceBadge value={balance} /></dd></div>
            </dl>
            {calibrated > 0 && taken > 0 && calibrated !== taken && (
              <div className="border-t border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">Calibrated total differs from volume taken by {litres(Math.abs(calibrated - taken))}.</div>
            )}
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600"><UserCheck className="size-4 text-fuel-600" /> Officer &amp; audit</div>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2"><span className="text-slate-500">Assigned officer</span><span className="font-medium">{existing?.officer_name ?? user?.full_name}</span></div>
              {existing && <div className="flex justify-between gap-2"><span className="text-slate-500">Dispatch no.</span><span className="font-mono text-xs">{existing.dispatch_number}</span></div>}
              {existing?.updated_by_name && <div className="flex justify-between gap-2"><span className="text-slate-500">Last edited</span><span className="text-right text-xs">{existing.updated_by_name}<br />{dateTime(existing.updated_at!)}</span></div>}
              {existing && <div className="rounded bg-slate-50 px-2.5 py-2 text-xs text-slate-500">Saving stamps this record as edited by <b className="text-slate-700">{user?.full_name}</b>.</div>}
              {!existing && <div className="rounded bg-slate-50 px-2.5 py-2 text-xs text-slate-500">A dispatch number (DSP-YYYYMMDD-XXXX) is generated on save.</div>}
            </div>
          </Card>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/90 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex"><ShieldCheck className="size-4 text-emerald-600" /> Volumes, weights and customs data only — no billing fields.</div>
          <div className="ml-auto flex gap-2">
            <Link to="/dashboard" className={buttonClass('secondary')}>Cancel</Link>
            <Button type="submit" variant="accent" loading={busy}><Save className="size-4" /> {existing ? 'Save changes' : 'Save & open dispatch note'}</Button>
          </div>
        </div>
      </div>
    </form>
  )
}

function FormSection({ letter, title, sub, children }: { letter: string; title: string; sub: string; children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5">
        <div className="grid size-8 place-items-center rounded bg-navy-900 font-display text-lg font-bold text-fuel-400">{letter}</div>
        <div>
          <div className="font-display text-lg font-semibold leading-tight text-navy-900">Section {letter} — {title}</div>
          <div className="text-xs text-slate-500">{sub}</div>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  )
}

