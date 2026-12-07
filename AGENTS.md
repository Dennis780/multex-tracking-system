# AGENTS.md

Guidance for AI agents working on this repository. **Continue from [PLAN.md](./PLAN.md)** — Milestone 1 (UI surface) is done; pick up the next unchecked milestone. PLAN.md also records the open backend-platform decision (Netlify Database + Identity + Server recommended; the brief originally named Supabase) — confirm with the user before building Milestone 2+.

## Domain rules (non-negotiable)

- No billing, pricing, financial charges, invoices, currency fields or RECTS seal numbers — ever. Volumes in litres, weights in MT/KG, calibration readings, logistics, driver info, URA customs docs only.
- Balance of volume = `volume_paid_for − volume_taken`. Badge: red `< 0` (over-lifted), amber `> 0` (outstanding), green `0`.
- Entry volume is declared once per URA entry: totals sum `entry_volume` across unique `(client_id, entry_number)` pairs (`lib/calc.ts → computeTotals`).
- Clients must only ever see records for their own `client_id`. Today this is enforced in `AuthContext.visibleRecords`; later milestones must enforce it server-side and with Postgres RLS too.

## Architecture

Vite SPA, React 18 + TypeScript, Tailwind v4 (`@tailwindcss/vite`, theme tokens in `src/index.css` `@theme`), React Router v6. `netlify.toml` builds `dist` with an SPA fallback redirect.

```
src/
  App.tsx              routes + providers (Data → Auth → Toast)
  auth/AuthContext.tsx session user, permissions per role, visibleRecords (client isolation)
  auth/guards.tsx      RequireAuth / RequireRole route guards
  data/fixtures.ts     ALL stub data lives here (clients, users, records, preview passwords)
  data/store.tsx       in-session store; the single seam to replace with real API calls
  lib/                 types, constants (locations, products, destinations, agency letterhead), calc, format, csv
  components/          AppShell (sidebar/header), ui primitives, Combobox, CompartmentBuilder, KpiCards, Logo
  pages/               one file per route
```

## Conventions

- Screens read and write only through `useData()` / `useAuth()`; never import fixtures in pages (Login's preview-account list is the one exception and should be removed with real auth).
- Keep the store's method signatures when swapping to the API so pages don't change.
- Numbers: `font-mono tabular-nums`; format with `lib/format.ts` (`litres`, `num`, `dateTime`).
- Print: wrap chrome in `print:hidden`; print-only headers use `hidden print:block`. A4 page rules are in `index.css`.
- Styling: navy sidebar (`navy-*`), fuel-amber accent (`fuel-*`), white cards, Barlow / Barlow Condensed / IBM Plex Mono.
- `npm run build` is `vite build` only; run `npm run typecheck` separately.
