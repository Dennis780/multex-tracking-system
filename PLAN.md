# Multex Tracking System — Product Roadmap

Fuel clearing & forwarding console for a Ugandan customs agency: URA entry volumes, tanker dispatch, compartment calibration, driver details and exit notes. **Volumes and logistics only** — no billing, pricing, currency, invoices or RECTS seal numbers anywhere in the product.

The product is being delivered in small, self-contained milestones. Milestone 1 is the complete, clickable product surface; the rest connect it to real accounts and storage.

---

## ✅ Milestone 1 — Product surface (done)

Every screen is built and interactive against realistic stub data (`src/data/fixtures.ts`), held in an in-session store (`src/data/store.tsx`) that resets on reload.

- Closed sign-in (no public sign-up), restricted-access notice, Forgot Password view, one-time Initial Administrator Setup (shown only when no users exist), `/reset-password` page
- Change Password modal in the header for all roles
- Role-aware navigation and route guards for Administrator, Officer and Client
- `/dashboard` — KPI cards, All Dispatches table with search, colour-coded balances, audit indicator, Print/Edit/Delete actions; By URA Entry Number grouped view with dispatch progress
- `/records/new` and `/records/:id/edit` — Sections A & B, location/destination comboboxes with custom entry, compartment calibration builder, live balance, existing-entry banner, unique exit-note validation, audit stamping, `DSP-YYYYMMDD-XXXX` numbers
- `/dispatch/:id` — A4 print-optimised Dispatch & Exit Note
- `/reports` — date/client/entry filters, live totals, CSV export, Admin full backup, print-ready statement
- `/clients` — client register with per-client volume totals; Add Client
- `/admin/users` — Create New User, role changes/promotion, client reassignment, Reset Password, Delete

## Decision before Milestone 2 — backend platform

The original brief named Supabase (Postgres + RLS + triggers + an Edge Function). The recommended path keeps everything on the platform the site already runs on:

| Brief (Supabase) | Recommended (Netlify) |
| --- | --- |
| Supabase Postgres, RLS, triggers | **Netlify Database** (managed Postgres) with Drizzle schema, Postgres RLS policies and triggers |
| `supabase.auth` sign-in, recovery, `updateUser` | **Netlify Identity** — invite-only registration, recovery emails, password change, roles in `app_metadata` |
| `manage-users` Edge Function | **Netlify Server** endpoint using the Identity admin API (creating users never signs the admin out) |
| `has_any_users()` RPC | Server endpoint `GET /api/setup/status` |

Both options satisfy every requirement. If Supabase is still preferred, connect it and the same milestones apply — only the store implementation changes.

## Milestone 2 — Data model & persistence

- Tables: `clients`, `user_profiles` (role, station, client_id), `fuel_records` (all Section A/B fields, `compartments` JSONB, officer + audit columns)
- Constraints: unique `exit_note_number`, unique `dispatch_number`, non-negative volumes/weights, `client_id` required when role = client
- Trigger: on update set `updated_at = now()`; dispatch-number generation on insert
- Indexes on `(client_id, entry_number)`, `exit_date`, `truck_number`
- Seed the five demo clients for preview environments only

## Milestone 3 — Authentication

- Closed sign-in, Forgot Password email, `/reset-password` recovery handling, Change Password
- Initial Administrator Setup wired to a real "any users?" check; disabled permanently after first account
- Session handling and sign-out; replace preview accounts on the login screen

## Milestone 4 — API & strict access control

- Server endpoints for records, clients and entry summaries
- Role enforcement on every endpoint (Admin / Officer / Client) **and** Postgres RLS so a Client can only ever read rows for their `client_id`
- Officers: create/edit records and clients; Admin only: delete records, user admin, full backup
- Swap `src/data/store.tsx` to call the API (screens stay unchanged)

## Milestone 5 — User administration

- Create user (Admin/Officer/Client, station, linked company) without ending the admin's session
- Role changes and promotion, client reassignment, admin-issued temporary passwords, delete user
- Guardrails: last Administrator cannot be demoted or deleted

## Milestone 6 — Reports at scale

- Server-side filtering/pagination for large date ranges
- Streamed CSV export and full backup from the database
- Saved statement presets per client

## Milestone 7 — Hardening

- Full audit trail table (who changed which field, when)
- Rate limiting on sign-in and password reset
- Automated tests for volume calculations, RLS isolation and role guards
- Print QA across browsers; accessibility pass
