import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Lock, ShieldAlert, UserCog } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { Button, Field, Input } from '../components/ui'
import { PasswordFields, validatePassword } from '../components/ChangePasswordModal'
import { AuthLayout } from './AuthLayout'

export default function Login() {
  const { user } = useAuth()
  const { hasAnyUsers } = useData()
  const loc = useLocation()
  if (user) return <Navigate to={(loc.state as { from?: string } | null)?.from ?? '/dashboard'} replace />

  return (
    <AuthLayout>
      {hasAnyUsers() ? <SignIn /> : <InitialSetup />}
    </AuthLayout>
  )
}

function SignIn() {
  const { signIn } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await signIn(email, password)
      nav('/dashboard')
    } catch (x) {
      setError((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-navy-900">Sign in</h2>
      <p className="mt-1 text-sm text-slate-500">Use the credentials issued by your Administrator.</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        <Field label="Email address">
          <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="name@company.co.ug" />
        </Field>
        <Field label="Password">
          <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <Button type="submit" className="mt-4 w-full" loading={busy}><Lock className="size-4" /> Sign In</Button>
      </form>
      <div className="mt-6 flex gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-fuel-600" />
        Access is restricted to authorized personnel and registered clients. Contact your Administrator for login credentials.
      </div>
    </>
  )
}

function InitialSetup() {
  const { bootstrapAdmin } = useAuth()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validatePassword(pw, confirm)
    if (err) return setError(err)
    setBusy(true)
    try {
      await bootstrapAdmin({ full_name: name, email, password: pw })
      nav('/dashboard')
    } catch (x) {
      setError((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-fuel-500/15 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-fuel-600"><UserCog className="size-3.5" /> One-time setup</div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-navy-900">Initial Administrator Setup</h2>
      <p className="mt-1 text-sm text-slate-500">No accounts exist yet. Create the primary Administrator — this screen disappears permanently afterwards.</p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
        <Field label="Email address"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
        <PasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} error={error} />
        <Button type="submit" className="w-full" loading={busy}>Create Administrator</Button>
      </form>
    </>
  )
}
