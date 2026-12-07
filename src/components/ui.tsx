import { createContext, useCallback, useContext, useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { litres, signedLitres } from '../lib/format'
import { ROLE_LABEL, type Role } from '../lib/types'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')
export { cx }

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
const variants: Record<Variant, string> = {
  primary: 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm shadow-navy-900/20',
  accent: 'bg-fuel-500 text-navy-950 hover:bg-fuel-400 shadow-sm shadow-fuel-600/30',
  secondary: 'bg-white text-slate-700 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 hover:ring-slate-400',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-red-600 text-white hover:bg-red-700 shadow-sm shadow-red-900/20',
}

export const buttonClass = (variant: Variant = 'primary', size: 'sm' | 'md' = 'md', className?: string) =>
  cx(
    'inline-flex items-center justify-center gap-2 rounded-md font-semibold transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuel-500',
    size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-10 px-4 text-sm',
    variants[variant],
    className,
  )

export function Button({ variant = 'primary', size = 'md', className, children, loading, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md'; loading?: boolean }) {
  return (
    <button {...rest} disabled={rest.disabled || loading} className={buttonClass(variant, size, className)}>
      {loading && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />}
      {children}
    </button>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('rounded-lg border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(13,26,43,0.04)]', className)}>{children}</div>
}

export function SectionTitle({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-fuel-600">{eyebrow}</div>}
        <h1 className="font-display text-3xl font-semibold tracking-tight text-navy-900">{title}</h1>
      </div>
      {right}
    </div>
  )
}

export function Field({ label, hint, error, required, children, className }: { label: string; hint?: ReactNode; error?: string; required?: boolean; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.06em] text-slate-600">
        {label}
        {required && <span className="text-fuel-600">*</span>}
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-red-600">{error}</span> : hint ? <span className="mt-1 block text-xs text-slate-500">{hint}</span> : null}
    </label>
  )
}

const inputBase =
  'w-full h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-navy-600 focus:outline-none focus:ring-3 focus:ring-fuel-500/25 disabled:bg-slate-100 disabled:text-slate-500 read-only:bg-slate-50'

export function Input({ className, invalid, ...rest }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return <input {...rest} className={cx(inputBase, invalid && 'border-red-400 focus:border-red-500 focus:ring-red-500/20', className)} />
}

export function Select({ className, invalid, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <select {...rest} className={cx(inputBase, 'pr-8', invalid && 'border-red-400', className)}>
      {children}
    </select>
  )
}

export function Badge({ tone = 'slate', children, className }: { tone?: 'slate' | 'red' | 'amber' | 'green' | 'navy' | 'fuel'; children: ReactNode; className?: string }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-300/60',
    red: 'bg-red-50 text-red-700 ring-red-600/25',
    amber: 'bg-amber-50 text-amber-800 ring-amber-600/30',
    green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/25',
    navy: 'bg-navy-900 text-white ring-navy-900',
    fuel: 'bg-fuel-500/15 text-fuel-600 ring-fuel-500/40',
  }
  return <span className={cx('inline-flex items-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ring-1 ring-inset', tones[tone], className)}>{children}</span>
}

export function BalanceBadge({ value, signed }: { value: number; signed?: boolean }) {
  const tone = value < 0 ? 'red' : value > 0 ? 'amber' : 'green'
  return (
    <Badge tone={tone} className="font-mono tabular-nums print:ring-0 print:bg-transparent">
      {signed ? signedLitres(value) : value < 0 ? `−${litres(Math.abs(value))}` : litres(value)}
    </Badge>
  )
}

export function RoleBadge({ role }: { role: Role }) {
  const tone = role === 'admin' ? 'navy' : role === 'officer' ? 'fuel' : 'slate'
  return <Badge tone={tone}>{ROLE_LABEL[role]}</Badge>
}

export function Modal({ open, onClose, title, children, footer, width = 'max-w-md' }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; width?: string }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-[10vh] print:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 animate-fade bg-navy-950/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx('relative w-full animate-pop overflow-hidden rounded-lg bg-white shadow-2xl shadow-navy-950/30', width)}>
        <div className="hazard h-1" />
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h2 className="font-display text-xl font-semibold text-navy-900">{title}</h2>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', onConfirm, onClose }: { open: boolean; title: string; message: ReactNode; confirmLabel?: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-full bg-red-50 text-red-600"><AlertTriangle className="size-5" /></div>
        <div className="text-sm leading-relaxed text-slate-600">{message}</div>
      </div>
    </Modal>
  )
}

export function EmptyState({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div className="grid size-12 place-items-center rounded-full bg-slate-100 text-slate-400">{icon}</div>
      <div className="font-display text-lg font-semibold text-navy-900">{title}</div>
      {children && <div className="max-w-sm text-sm text-slate-500">{children}</div>}
    </div>
  )
}

/* ---------- toasts ---------- */
type Toast = { id: number; tone: 'success' | 'info' | 'error'; text: string }
const ToastCtx = createContext<(text: string, tone?: Toast['tone']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((text: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, tone, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex flex-col gap-2 print:hidden">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto flex animate-pop items-center gap-2.5 rounded-md bg-navy-900 py-2.5 pl-3 pr-4 text-sm text-white shadow-xl shadow-navy-950/30">
            {t.tone === 'success' ? <CheckCircle2 className="size-4 text-emerald-400" /> : t.tone === 'error' ? <AlertTriangle className="size-4 text-red-400" /> : <Info className="size-4 text-fuel-400" />}
            {t.text}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
