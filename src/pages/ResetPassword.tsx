import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, KeyRound } from 'lucide-react'
import { Button } from '../components/ui'
import { PasswordFields, validatePassword } from '../components/ChangePasswordModal'
import { AuthLayout } from './AuthLayout'

/** Opened from the emailed recovery link. Live token verification arrives with the auth milestone (PLAN.md). */
export default function ResetPassword() {
  const [stage, setStage] = useState<'verifying' | 'form' | 'done'>('verifying')
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setStage('form'), 600)
    return () => clearTimeout(t)
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validatePassword(pw, confirm)
    if (err) return setError(err)
    setBusy(true)
    await new Promise((r) => setTimeout(r, 500))
    setBusy(false)
    setStage('done')
  }

  return (
    <AuthLayout>
      <div className="mb-4 grid size-11 place-items-center rounded-md bg-navy-900 text-fuel-400"><KeyRound className="size-5" /></div>
      <h2 className="font-display text-3xl font-semibold tracking-tight text-navy-900">Choose a new password</h2>
      {stage === 'verifying' && (
        <div className="mt-6 space-y-3">
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
          <div className="h-10 animate-pulse rounded bg-slate-100" />
          <div className="h-10 animate-pulse rounded bg-slate-100" />
          <p className="text-xs text-slate-400">Verifying your recovery link…</p>
        </div>
      )}
      {stage === 'form' && (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p className="text-sm text-slate-500">Your recovery link is valid. Set a new password for your account.</p>
          <PasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} error={error} />
          <Button type="submit" className="w-full" loading={busy}>Save new password</Button>
        </form>
      )}
      {stage === 'done' && (
        <div className="mt-6 space-y-4">
          <div className="flex gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 className="size-5 shrink-0" /> Your password has been updated. You can now sign in.
          </div>
          <Link to="/login" className="inline-flex h-10 w-full items-center justify-center rounded-md bg-navy-900 text-sm font-semibold text-white hover:bg-navy-800">Go to sign in</Link>
        </div>
      )}
    </AuthLayout>
  )
}
