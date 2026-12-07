import { useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { Button, Field, Input, Modal, useToast } from './ui'

export function PasswordFields({ pw, setPw, confirm, setConfirm, error }: { pw: string; setPw: (v: string) => void; confirm: string; setConfirm: (v: string) => void; error?: string }) {
  return (
    <div className="space-y-3">
      <Field label="New password" hint="At least 8 characters.">
        <Input type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} />
      </Field>
      <Field label="Confirm new password" error={error}>
        <Input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required invalid={!!error} />
      </Field>
    </div>
  )
}

export function validatePassword(pw: string, confirm: string) {
  if (pw.length < 8) return 'Password must be at least 8 characters.'
  if (pw !== confirm) return 'Passwords do not match.'
  return ''
}

export function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { changePassword } = useAuth()
  const toast = useToast()
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const close = () => { setPw(''); setConfirm(''); setError(''); onClose() }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validatePassword(pw, confirm)
    if (err) return setError(err)
    setBusy(true)
    try {
      await changePassword(pw)
      toast('Password updated')
      close()
    } catch (x) {
      setError((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open={open} onClose={close} title="Change Password">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-600">Replace your temporary password with one only you know.</p>
        <PasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} error={error} />
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
          <Button type="submit" loading={busy}>Update password</Button>
        </div>
      </form>
    </Modal>
  )
}
