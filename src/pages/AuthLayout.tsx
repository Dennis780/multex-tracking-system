import type { ReactNode } from 'react'
import { Wordmark } from '../components/Logo'
import { AGENCY } from '../lib/constants'

function TankerArt() {
  return (
    <svg viewBox="0 0 520 200" className="w-full max-w-lg" aria-hidden>
      <g stroke="#f5a524" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="40" y="52" width="330" height="88" rx="44" />
        {[122, 204, 286].map((x) => <line key={x} x1={x} y1="56" x2={x} y2="136" strokeDasharray="3 5" opacity="0.6" />)}
        <path d="M370 78h58l40 34v28h-98z" />
        <path d="M384 88h38l26 22h-64z" opacity="0.7" />
        <line x1="20" y1="140" x2="500" y2="140" opacity="0.35" />
        {[96, 150, 330, 412, 448].map((x) => <circle key={x} cx={x} cy="152" r="16" />)}
        {[96, 150, 330, 412, 448].map((x) => <circle key={`h${x}`} cx={x} cy="152" r="5" opacity="0.6" />)}
      </g>
      <g fill="#f5a524" fontFamily="IBM Plex Mono" fontSize="10" opacity="0.85">
        <text x="66" y="44">COMP 1</text><text x="146" y="44">COMP 2</text><text x="228" y="44">COMP 3</text><text x="310" y="44">COMP 4</text>
        <text x="66" y="104" opacity="0.7">10,000 L</text><text x="146" y="104" opacity="0.7">10,000 L</text><text x="228" y="104" opacity="0.7">8,000 L</text><text x="310" y="104" opacity="0.7">8,000 L</text>
      </g>
      <g fill="#94a3b8" fontFamily="IBM Plex Mono" fontSize="9">
        <text x="20" y="190">UBA 412K · AGO · C-48213 · MALABA → KAMPALA</text>
      </g>
    </svg>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="blueprint relative hidden flex-col justify-between overflow-hidden p-10 lg:flex">
        <Wordmark light />
        <div className="space-y-8">
          <div className="animate-rise">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-fuel-400">URA customs · fuel logistics</div>
            <h1 className="mt-3 max-w-md font-display text-5xl font-semibold leading-[1.02] tracking-tight text-white">
              Every litre cleared, dispatched and accounted for.
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-slate-400">
              Track URA entry volumes, tanker compartment calibrations and exit notes from Malaba to Moroto — one ledger for officers and the clients you clear for.
            </p>
          </div>
          <div className="animate-rise [animation-delay:120ms]"><TankerArt /></div>
          <dl className="grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-md border border-white/10 bg-white/10 animate-rise [animation-delay:200ms]">
            {[['6', 'Border & depot points'], ['23', 'Destinations served'], ['4', 'Products tracked']].map(([n, l]) => (
              <div key={l} className="bg-navy-900/80 px-4 py-3">
                <dt className="font-mono text-2xl font-semibold text-white">{n}</dt>
                <dd className="text-[11px] text-slate-400">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">{AGENCY.uraLicence}</div>
      </div>
      <div className="flex flex-col bg-white">
        <div className="hazard h-1.5" />
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-sm animate-rise">
            <div className="mb-8 lg:hidden"><Wordmark /></div>
            {children}
          </div>
        </div>
        <div className="px-6 pb-6 text-center text-[11px] text-slate-400">{AGENCY.legalName} · {AGENCY.address}</div>
      </div>
    </div>
  )
}
