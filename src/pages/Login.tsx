import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Lock, MailCheck, ShieldAlert, UserCog } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useData } from '../data/store'
import { fixturePasswords } from '../data/fixtures'
import { Button, Field, Input } from '../components/ui'
import { PasswordFields, validatePassword } from '../components/ChangePasswordModal'
import { AuthLayout } from './AuthLayout'

type View = 'signin' | 'forgot'

export default function Login() {
  const { user } = useAuth()
  const { hasAnyUsers } = useData()
  const [view, setView] = useState<View>('signin')
  const loc = useLocation()
  if (user) return <Navigate to={(loc.state as { from?: string } | null)?.from ?? '/dashboard'} replace />

  return (
    <AuthLayout>
      {!hasAnyUsers() ? <InitialSetup /> : view === 'signin' ? <SignIn onForgot={() => setView('forgot')} /> : <ForgotPassword onBack={() => setView('signin')} />}
    </AuthLayout>
  )
}

function SignIn({ onForgot }: { onForgot: () => void }) {
  const { signIn } = useAuth()
  const { users } = useData()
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

  const demo = Object.keys(fixturePasswords)
    .map((em) => users.find((u) => u.email === em))
    .filter(Boolean)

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
        <div className="flex justify-end">
          <button type="button" onClick={onForgot} className="text-sm font-semibold text-navy-700 underline-offset-4 hover:text-navy-900 hover:underline">Forgot Password?</button>
        </div>
        {error && <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <Button type="submit" className="w-full" loading={busy}><Lock className="size-4" /> Sign In</Button>
      </form>
      <div className="mt-6 flex gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-fuel-600" />
        Access is restricted to authorized personnel and registered clients. Contact your Administrator for login credentials.
      </div>

      <div className="mt-8 border-t border-dashed border-slate-200 pt-5">
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">Preview accounts</div>
        <div className="mt-2 grid gap-1.5">
          {demo.map((u) => (
            <button
              key={u!.id}
              type="button"
              onClick={() => { setEmail(u!.email); setPassword(fixturePasswords[u!.email]) }}
              className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-left text-xs transition hover:border-navy-600 hover:bg-slate-50"
            >
              <span><span className="font-semibold text-navy-900">{u!.full_name}</span> <span className="text-slate-500">· {u!.email}</span></span>
              <span className="font-mono text-[10px] uppercase tracking-wider text-fuel-600">{u!.role}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

function ForgotPassword({ onBack }: { onBack: () => void }) {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    await requestPasswordReset(email)
    setBusy(false)
    setSent(true)
  }

  return (
    <>
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-900"><ArrowLeft className="size-4" /> Back to sign in</button>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-navy-900">Reset your password</h2>
      {sent ? (
        <div className="mt-6 flex gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <MailCheck className="size-5 shrink-0" />
          <div>
            If <span className="font-semibold">{email}</span> belongs to a registered account, a reset link is on its way. The link opens a secure page where you can choose a new password.
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p className="text-sm text-slate-500">Enter the email address on your account and we’ll send you a password reset link.</p>
          <Field label="Email address">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </Field>
          <Button type="submit" className="w-full" loading={busy}>Send reset link</Button>
          <p className="text-xs text-slate-500">Can’t access your email? Your Administrator can issue a temporary password.</p>
        </form>
      )}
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
