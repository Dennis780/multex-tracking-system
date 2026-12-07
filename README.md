# FuelClear UG — Fuel Clearing & Forwarding Console

A web console for a Ugandan clearing & forwarding agency to manage fuel consignments from URA customs entry to tanker exit: entry volumes, tank compartment calibration readings, driver dispatch details, exit notes and volume balances. Administrators and Officers run operations; registered Clients get a read-only portal limited to their own company.

The product deliberately tracks **volumes (litres), weights (MT/KG) and logistics only** — there are no billing, pricing, currency, invoice or RECTS seal fields.

## Screens

| Route | Who | What |
| --- | --- | --- |
| `/login` | Public | Closed sign-in, Forgot Password, one-time Initial Administrator Setup |
| `/reset-password` | Public | Choose a new password from the recovery email link |
| `/dashboard` | All | KPI totals, All Dispatches table, By URA Entry Number view |
| `/records/new`, `/records/:id/edit` | Admin, Officer | Fuel Entry & Exit form |
| `/dispatch/:id` | All | Printable A4 Dispatch & Exit Note |
| `/reports` | All | Filtered statements, CSV export, print/PDF |
| `/clients` | Admin, Officer | Client company register |
| `/admin/users` | Admin | Users & roles, password resets |

## Preview accounts

The current build runs on stub data held in the browser session (it resets on reload). Use the preview accounts listed on the sign-in screen:

- Administrator — `admin@fuelclear.ug` / `Admin#2026`
- Officer — `b.okello@fuelclear.ug` / `Officer#2026`
- Client (Nile Basin Energy) — `logistics@nilebasin.co.ug` / `Client#2026`

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · React Router DOM v6 · lucide-react. Hosted on Netlify (SPA redirect in `netlify.toml`).

## Run locally

```bash
npm install
npm run dev        # Vite dev server
npm run typecheck  # TypeScript check
```

Or `netlify dev` to run with Netlify's local emulation.

## Roadmap

The product surface is complete. Next up: the database schema, real authentication, the API with server-side and database-level access control, and live user administration. See [PLAN.md](./PLAN.md).
