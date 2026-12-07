import { AGENCY } from '../lib/constants'

export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="8" fill="#f5a524" />
      <path d="M20 7c5.2 7 7.8 11.4 7.8 15.2a7.8 7.8 0 0 1-15.6 0C12.2 18.4 14.8 14 20 7z" fill="#0d1a2b" />
      <path d="M16.5 23.5h7M16.5 27h7" stroke="#f5a524" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark />
      <div className="leading-none">
        <div className={`max-w-[220px] font-display text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>{AGENCY.name}</div>
        <div className={`mt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] ${light ? 'text-slate-400' : 'text-slate-500'}`}>Clearing &amp; Forwarding</div>
      </div>
    </div>
  )
}
