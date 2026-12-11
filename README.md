# EventHub: Event Management & Registration Platform

Organizations sign up, create events, build a public landing page (no code), design a registration form, set free ticket categories with seat limits, publish at `/event/<slug>`, and manage participants from a dashboard.

## Tech stack and why
| Layer | Choice | Why |
|---|---|---|
| App | **Next.js 16 (App Router) + React 19 + TypeScript** | One codebase for dashboard, public pages and API; free deploy on Vercel |
| Database | **PostgreSQL + Prisma** | Relational data (org → events → tickets/registrations) needs foreign keys and transactions for seat limits. JSON columns hold flexible builder content |
| Auth | Custom: **bcrypt** hashes, **JWT in an httpOnly cookie** (jose) | Small, easy to explain, no third-party session store |
| Validation | **Zod 4** on the server, shared validator (`lib/formValidate.ts`) in browser and server | Same rules both sides |
| Email | **Nodemailer 10** (any SMTP, e.g. Mailtrap) | Logs to console if SMTP is not set |
| Images | Resized in browser, stored as data URLs in Postgres | Works on serverless hosts that have no persistent disk |

## Run locally
```bash
git clone <your-repo> && cd eventhub
cp .env.example .env        # fill DATABASE_URL, JWT_SECRET and ADMIN_JWT_SECRET
npm install
npx prisma db push          # create tables
npm run db:seed             # optional demo data
npm run dev                 # http://localhost:3000
npm test                    # unit tests
```
## Deploy (Vercel + Neon, all free)
1. Create a Postgres DB at neon.tech; copy its connection string.
2. Locally: `DATABASE_URL="<neon url>" npx prisma db push` (and optionally `npm run db:seed`).
3. Push to GitHub, import the repo in Vercel, add env vars `DATABASE_URL`, `JWT_SECRET`, `ADMIN_JWT_SECRET`, `APP_URL` (your Vercel URL) and optional SMTP vars. Deploy.

## Test credentials (after `npm run db:seed`)
- Organization: `demo@eventhub.dev` / `Demo@1234`
- Platform admin: `admin@eventhub.dev` / `Admin@1234`
- Public sample event: `/event/techfest-2027`
- Admin login: `/admin/login`

## Database schema
```mermaid
erDiagram
  Admin
  Organization ||--o{ Event : owns
  Event ||--o{ EventSection : has
  Event ||--o{ FormField : has
  Event ||--o{ TicketCategory : has
  Event ||--o{ Registration : receives
  TicketCategory ||--o{ Registration : chosen
```
- `EventSection.content` JSON `{heading, body, items[{a,b}]}`; order via `order`.
- `FormField` stores `key`, `type`, `required`, `options`, `rules` (min/max length or value).
- `Registration` stores unique `code`, `name/email/phone` columns (for search) and all answers in `answers` JSON keyed by field key.
- `Organization.active` controls whether an organization can log in; administrators can activate or deactivate accounts.
- `Admin` is separate from organizations and uses a separate administrator cookie.

## Security
- Passwords hashed with bcrypt; cookie is httpOnly, SameSite=Lax, Secure in production.
- Platform admins use a separate `admin_token` cookie and cannot access organizer APIs.
- Every org route goes through `withOwnedEvent`, which queries by `id AND orgId`; other orgs get 404. Server pages use the same filter.
- All input validated with Zod; public registration re-validates answers server-side.
- Seat limits are checked inside a **Serializable transaction**, so the last seat can't be double-booked.
- CSV export neutralizes formula injection. No secrets in git (`.env` ignored).

## Features
**Done (Core 1–9):** org signup/login/logout; dashboard (totals, upcoming/past, recent registrations, quick create); step-by-step event creation with banner, logo, video link; landing page builder (2 layouts, colors, fonts, headings, highlights, 7 section types, add/remove/reorder/hide, live preview); dynamic form builder (10 field types, options, required, min/max rules); ticket categories, event cap, registration window, remaining seats, automatic close; publish/unpublish/close/cancel/delete with editable readable URL; registration with unique ID, confirmation page and email; participants (search, filter by ticket and date, detail view, CSV export); per-event stats.
**Bonus done:** two templates, custom validation rules, registrations-over-time chart, promo video, multiple event images, unit tests, platform admin panel, QR registration ticket, drag-and-drop builder reordering, file-upload fields.
**Skipped:** none from the assignment's listed core or bonus modules.

## Assumptions and known issues
- One email field is required per form (used for confirmation); the name is taken from the first "name" text field.
- Dates are shown in UTC for event day; registration window uses the organizer's browser timezone.
- Images are capped (~1.4k px, JPEG) and stored in the DB; use S3/Cloudinary for heavy traffic.
- File-upload fields are stored as data URLs in registration JSON and capped at 1 MB; use object storage for production-scale files.
- No rate limiting or email verification yet. Confirmation page is reachable by anyone holding the random registration ID.
