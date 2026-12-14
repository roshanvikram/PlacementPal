# PlacementPal

**Live demo:** https://placementpal-five.vercel.app · demo login `demo@placementpal.dev` / `Demo@1234`

**Every placement application, interview round and deadline — in one calm pipeline.**

A MERN app for college students to track campus and off-campus placements and internships, with a kanban pipeline, interview round timelines, upcoming-deadline alerts and insight charts.

---

## The problem

During placement season a student applies to dozens of companies. Deadlines arrive in WhatsApp groups, OA links in email, interview slots in a college portal and results in someone's notes app. Things slip: an OA closes unnoticed, nobody remembers which round comes next, and there's no way to see how the season is actually going.

PlacementPal keeps all of it in one place: every application moves through a clear pipeline, every round is logged, and the dashboard shows what's due in the next 7 days and how the funnel is converting.

## Features

- **Home page** — public landing page with an animated product preview, feature grid, how-it-works and security sections.
- **Auth** — register / login with an httpOnly JWT cookie (7 days), password strength meter, show/hide password, inline server errors.
  - **Forgot / reset password** — one-time, hashed reset token valid for 30 minutes. With no email service in development, the link is shown on screen and printed in the API log.
  - **Change password** — signs out every other device (older tokens are rejected).
  - **Delete account** — password plus typed `DELETE` confirmation; removes every record the user owns.
- **Opportunities board** — 282 openings from 142 companies (product, fintech, quant, semiconductors, IT services, core engineering and more). Search by company, role or skill; filter by type, work mode, sector and location; sort by best match, highest chance, closing soon, pay or newest. These are sample postings generated for the demo, not live job ads.
- **One-click apply + confirmation email** — applying adds the role to your pipeline as *Applied* (with its deadline and required skills) and emails a confirmation. Duplicate applications are refused. The email can be turned off in Settings.
- **AI match score (ML)** — a TF-IDF vector-space model compares your skills and the roles you apply to with each opening (cosine similarity, with skill synonyms such as `reactjs` → React), blended with skill coverage into a 0–100 score.
- **Interview-chance predictor (ML)** — logistic regression fitted to *your own* application outcomes (reached OA or later = success), regularised towards a sensible prior so it works from day one and personalises as you log results. Each estimate comes with the main reasons.
- **Skill gap** — for every opening: the skills you have and the ones to learn.
- **Eligibility checker** — CGPA, branch and graduation batch are checked against each opening, with the reason if you don't qualify, and an *eligible only* filter.
- **Saved openings** — bookmark roles and see them in a Saved tab.
- **Company directory** — 142 company pages with sector, HQ, size, the typical hiring process (rounds) and their open roles.
- **Recommended for you** — the dashboard shows the six best eligible roles you haven't applied to yet (match and chance blended, varied by role).
- **Career profile** — skills (with suggestions), CGPA, branch and email preference in Settings.
- **Pipeline** — Wishlist → Applied → OA → Interview → Offer / Rejected / Withdrawn.
  - **Kanban board** with drag & drop (mouse, touch and keyboard), optimistic updates and rollback + toast on failure.
  - **Table view** with sortable columns and pagination. The chosen view is remembered.
- **Filters in the URL** — debounced search, multi-status, type, applied-date range and sort; shareable and survive refresh.
- **Application detail** — inline status change, info grid, status history timeline, interview round timeline (add / edit / delete rounds), notes.
- **Dashboard** — greeting, animated stat cards, "Upcoming in 7 days" with countdown chips (red under 24h), status donut, 8-week activity chart, recent activity feed.
- **Stats** — placement funnel (from status history), offer & response rates, weekly trend, rounds cleared, source and type breakdowns.
- **Delete with Undo** — 5 seconds to undo, which restores rounds too.
- **Grouped sidebar** — Overview, Pipeline, Prepare, Insights and Account sections with live badges; on mobile, a "More" sheet lists every page.
- **Calendar** — month grid of deadlines, interview rounds and task due dates; click a day for its agenda.
- **Notifications** — bell with an unread count plus a full page. Built live from deadlines within 48h, rounds within 24h, rounds still awaiting a result, applications silent for 14+ days and overdue tasks. Filter by type, dismiss, or mark all done.
- **Compare offers** — offers (optionally plus interviews) side by side, with stipends converted to yearly LPA, a chart and the highest pay highlighted.
- **Tasks** — prep to-dos with due dates, priority and a linked application; quick add, grouped Overdue / Today / Upcoming, optimistic check-off, undo delete, progress bar.
- **Question bank** — questions you were asked, with topic, difficulty, your answer and a reference link; search, filters and one-click confidence (To Review → Practiced → Confident).
- **Contacts** — recruiters, referrers and alumni with email / phone / profile links, "contacted today" logging and an amber warning after 3 weeks of silence.
- **Documents** — resume and portfolio links with versions; one primary document per type; copy link.
- **Weekly goals** — set a weekly target and see an animated progress ring, week streak, best week and 12 weeks of history.
- **CSV import / export** — export everything (formula-injection safe); import up to 200 rows with a per-row error report.
- **Bulk actions** — select table rows to move them to a new status (history is recorded) or delete them together.
- **Keyboard** — `N` new application, `/` focus search, `⌘K / Ctrl+K` command palette, `Esc` closes dialogs.
- **Aurora Glass UI** — glassmorphism, light/dark theme (persisted, follows the OS on first visit), animated aurora + geometric background, hatched bar charts, reduced-motion support, responsive from 360px with a mobile tab bar.

## Tech stack

| Layer | Tech |
|---|---|
| Backend | Node.js 20+, Express 4, MongoDB + Mongoose 8, zod, bcryptjs, jsonwebtoken, cookie-parser, helmet, cors, express-rate-limit, morgan, dotenv |
| Frontend | React 18 + Vite, React Router 6, TanStack Query 5, axios, react-hook-form + zod, Tailwind CSS v4, framer-motion, lucide-react, recharts, sonner, @dnd-kit/core, date-fns |
| Testing | Vitest, Supertest, mongodb-memory-server (API) · Vitest + Testing Library + jsdom (UI) |
| Tooling | ESLint 9 (flat config), Prettier |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[React UI<br/>pages + components]
    RQ[TanStack Query cache]
    AX[axios client<br/>error normaliser + 401 handler]
    UI --> RQ --> AX
  end
  AX -- "same-origin /api/v1<br/>(Vite proxy / Vercel rewrite)<br/>httpOnly JWT cookie" --> API
  subgraph Server[Express API]
    API[helmet · cors · json · cookies] --> R[routes]
    R --> V[validate&#40;zod&#41;] --> A[requireAuth] --> C[controllers]
    C --> M[Mongoose models]
    C -. errors .-> EH[errorHandler]
  end
  M --> DB[(MongoDB)]
```

**Request lifecycle:** security middleware → route → `validate({ params, query, body })` → `requireAuth` (JWT cookie → `req.user`) → controller (wrapped in `asyncHandler`, every query scoped to `req.user`) → `{ success, data, meta? }`. Any thrown error goes to one `errorHandler` that maps it to `{ success: false, error: { code, message, details? } }`.

```text
placementpal/
├── server/
│   ├── src/
│   │   ├── config/        env.js (zod-validated env, fails fast), db.js
│   │   ├── models/        User, Application, Round, Task, Contact, Question, Document, constants, plugins/toJSON
│   │   ├── validators/    auth, application, round, stats, resources, common (ObjectId)
│   │   ├── middleware/    auth, validate, errorHandler, notFound
│   │   ├── controllers/   auth, application, round, stats, crudFactory (tasks/contacts/questions/documents)
│   │   ├── routes/        auth, application, round, stats, resource, index
│   │   ├── utils/         ApiError, asyncHandler, escapeRegex, csv
│   │   ├── app.js         express app (no listen — tests import it)
│   │   └── server.js      connect DB → listen → graceful shutdown
│   ├── scripts/seed.js
│   └── tests/             auth, account, applications, bulk, resources, rounds, stats (+ setup, helpers)
├── client/
│   └── src/
│       ├── api/           axios client + one module per resource
│       ├── hooks/         useAuth, useApplications, useStats, useHotkeys, …
│       ├── context/       Auth, Theme, QuickAdd
│       ├── components/    ui/ layout/ applications/ rounds/ dashboard/ charts/ auth/ settings/ notifications/
│       ├── pages/         Landing, Login, Register, ForgotPassword, ResetPassword, Dashboard, Calendar, Notifications,
│       │                  Applications, ApplicationDetail, Offers, Tasks, QuestionBank, Contacts, Documents, Stats, Goals, Settings, NotFound
│       ├── lib/           constants, format, schemas, queryClient, applicationForm, csv, dismissStore, resourceSchemas
│       └── routes/        ProtectedRoute
└── docs/                  CODE_REVIEW.md, screenshots/
```

## Data model

| Model | Key fields | Notes |
|---|---|---|
| **User** | name, email (unique, lowercase), passwordHash, college?, graduationYear? | `passwordHash` is `select: false` and removed from JSON. |
| **Application** | user, company, role, type, status, ctc + compensationUnit (LPA / per_month), location, jobLink, source, appliedOn, deadline, priority, notes, statusHistory[] | Indexes `{user, status}` and `{user, deadline}`. A pre-save hook appends to `statusHistory` on every status change and sets `appliedOn` when an app leaves the wishlist. |
| **Round** | application, user, type, scheduledAt, result (Pending / Cleared / Not Cleared), notes | Deleted with its application (cascade in the controller). |

## API

All routes are under `/api/v1`. Every application and round query is scoped to the logged-in user; another user's id returns **404** (not 403) so it doesn't reveal that the record exists.

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Create account, set cookie (201, 409 on duplicate email) |
| POST | `/auth/login` | Log in (401 "Invalid email or password") |
| POST | `/auth/logout` | Clear cookie (204) |
| GET / PATCH | `/auth/me` | Current user / update profile |
| GET | `/applications` | `?status=OA,Interview&type=&q=&from=&to=&sort=-createdAt&page=1&limit=20` → `meta { page, limit, total, totalPages }` |
| POST | `/applications` | Create |
| GET / PATCH / DELETE | `/applications/:id` | Read / update / delete (cascades rounds) |
| PATCH | `/applications/:id/status` | `{ status }`, used by kanban drag & drop |
| GET / POST | `/applications/:id/rounds` | List / add rounds |
| PATCH / DELETE | `/rounds/:roundId` | Update / delete a round |
| GET | `/stats/overview` | totals, byStatus/Type/Source, funnel, responseRate, offerRate, rounds |
| GET | `/stats/activity?tz=Asia/Kolkata` | Applications per week, last 8 weeks |
| GET | `/stats/upcoming` | Deadlines + rounds in the next 7 days |
| GET | `/stats/recent` | Latest status changes |
| POST | `/auth/forgot-password` | `{ email }` → always 200 (no account enumeration); `devResetUrl` outside production |
| POST | `/auth/reset-password` | `{ token, password }` → sets a new password and logs in |
| PATCH | `/auth/password` | `{ currentPassword, newPassword }` → revokes other sessions |
| DELETE | `/auth/me` | `{ password }` → deletes the account and all its data (204) |
| GET | `/applications/export` | CSV download |
| POST | `/applications/import` | `{ items: [...] }` (≤200) → `{ imported, errors: [{ row, issues }] }` |
| POST | `/applications/bulk` | `{ ids, action: 'status' \| 'delete', status? }` → `{ affected }` |
| GET | `/rounds?from=&to=` | Rounds in a date range (≤100 days), for the calendar |
| GET | `/stats/goals?tz=` | weeklyGoal, thisWeek, progress, streak, bestWeek, 12 weeks |
| GET | `/stats/notifications` | Computed reminders, most urgent first |
| GET / POST | `/tasks`, `/contacts`, `/questions`, `/documents` | List (search + filters) / create |
| PATCH / DELETE | `/tasks/:id`, `/contacts/:id`, `/questions/:id`, `/documents/:id` | Update / delete (owner only, else 404) |
| GET | `/openings` | `?q=&type=&mode=&sector=&location=&eligible=&saved=&hideApplied=&sort=match\|chance\|deadline\|pay\|newest&page=&limit=` → each opening with `match`, `chance`, `matchedSkills`, `missingSkills`, `eligible`, `eligibilityReasons`, `saved`, `applicationId` |
| GET | `/openings/recommended` | Top 6 eligible openings not yet applied to |
| GET | `/openings/:id` | Opening + hiring process + applicant count |
| POST | `/openings/:id/apply` | Creates the application (201) and sends the confirmation email → `{ application, email: 'sent' \| 'off' \| 'failed' \| 'disabled' }`; 409 `ALREADY_APPLIED` |
| PUT / DELETE | `/openings/:id/save` | Save / unsave |
| GET | `/companies` · `/companies/:slug` | Directory (`?q=&sector=`) / one company with its scored openings |
| GET | `/health` | Liveness + DB state |

Seed the catalogue on its own (safe to re-run, touches no user data): `npm --prefix server run seed:catalogue`.

Rates: **response rate** = (OA + Interview + Offer + Rejected) ÷ submitted (everything except Wishlist); **offer rate** = Offer ÷ submitted. Both return `0`, never `NaN`, when there's no data.

## Getting started

### Prerequisites
- Node.js 20+
- MongoDB 6+ (local, Docker, or a free MongoDB Atlas cluster)

### Environment variables

`server/.env` (copy from `server/.env.example`):

| Variable | Example | |
|---|---|---|
| `NODE_ENV` | `development` | |
| `PORT` | `5050` | 5000 is used by AirPlay on macOS |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/placementpal` | |
| `JWT_SECRET` | 48+ random bytes | must be ≥ 32 chars, the server refuses to start otherwise |
| `CLIENT_URL` | `http://localhost:5173` | CORS origin, and the link in emails |
| `RESEND_API_KEY` | `re_…` | optional: send emails through Resend |
| `SMTP_URL` | `smtps://you%40gmail.com:APP_PASSWORD@smtp.gmail.com:465` | optional: send through SMTP instead (e.g. Gmail with an app password) |
| `EMAIL_FROM` | `PlacementPal <you@gmail.com>` | sender shown on emails |

`client/.env` is optional — `VITE_API_URL` defaults to `/api/v1`, which Vite proxies to the server.

### Install, seed, run

```bash
cd server && npm install && cp .env.example .env
```

```bash
npm run seed
```

```bash
npm run dev
```

In a second terminal:

```bash
cd client && npm install && npm run dev
```

Open http://localhost:5173 and log in with the demo account **demo@placementpal.dev / Demo@1234** (15 applications, 18 rounds).

### Tests

```bash
cd server && npm test
```

```bash
cd server && npm run coverage
```

```bash
cd client && npm test
```

## Screenshots

| | |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) |
| ![Kanban board](docs/screenshots/kanban.png) | ![Application detail](docs/screenshots/detail.png) |
| ![Stats](docs/screenshots/stats.png) | ![Mobile](docs/screenshots/mobile.png) |
| ![Landing page](docs/screenshots/landing.png) | ![Calendar](docs/screenshots/calendar.png) |
| ![Tasks](docs/screenshots/tasks.png) | |

## Testing summary

- **Backend — 61 tests** (Vitest + Supertest against an in-memory MongoDB, collections cleared between tests). Covers:
  - Auth: register, duplicate email (409), validation (400), wrong password (401), forged cookie (401), logout.
  - Applications: create, missing fields, mass-assignment rejection, filters + search + pagination, regex-safe search, sort whitelist, cross-user 404s, invalid id (400), statusHistory on both PATCH routes, cascade delete, `javascript:` link rejection, clearing fields with `null`.
  - Rounds: CRUD, enum validation, ownership.
  - Stats: exact numbers for a seeded dataset, zeros (not NaN) with no data, upcoming ordering, invalid time zone.
  - Account: forgot/reset password (single-use token, expiry, no enumeration), change password revokes old tokens, delete account cascades.
  - Resources: CRUD, ownership 404s and linked-application checks for tasks, contacts, questions and documents; one primary document per type.
  - Mailer: skipped without a key, correct Resend request, provider errors, HTML escaping.
  - Bulk / CSV: bulk status writes history, bulk delete, import with per-row errors, export headers and formula-injection guard, goals and notifications.
  - Line coverage is about 88%.
- **Frontend — 18 tests** (Vitest + Testing Library): application form validation, status badge colours, ProtectedRoute redirect / spinner / access, form↔API mapping (local-time dates, null clearing), format helpers, CSV parser (quotes, CRLF, BOM, unknown-column stripping).
- **Manual browser pass** of every page on desktop and at 375px: landing, forgot → reset, calendar, bell + notifications, tasks, question bank, contacts, documents, offers, goals, bulk actions, CSV import / export, change password, delete account.

## Known limitations

- Search is a case-insensitive regex on company and role, so it can't use an index. Fine for one student's data; a MongoDB text index would be the next step.
- Countdown chips update when data refetches, not every second.
- If the tab is closed during the 5-second undo window, the pending delete is sent with `keepalive`. Very old browsers without keepalive support may skip it, which keeps the data (a safe failure).
- No email or push reminders for deadlines yet: notifications are in-app. Password-reset links are emailed when `RESEND_API_KEY` is set.
- Dismissed notifications are remembered per browser (localStorage), not per account.
- See [docs/CODE_REVIEW.md](docs/CODE_REVIEW.md) for the full review and trade-offs.

## Future improvements

- Email / push reminders 24h before deadlines and rounds.
- Calendar (.ics) export and Google Calendar sync.
- File uploads for documents (currently links only).
- Import from a college placement portal.
- Playwright end-to-end tests in CI.

## Deployment (Vercel)

The whole app deploys as **one Vercel project** from the repo root: the React build is served as static files and the Express API runs as a serverless function ([`api/index.js`](api/index.js)) that every `/api/*` request is rewritten to ([`vercel.json`](vercel.json)). Site and API share one domain, so the httpOnly auth cookie stays first-party with no CORS setup.

1. **MongoDB Atlas** — create a free cluster, a database user, and under *Network Access* allow `0.0.0.0/0` (Vercel functions have no fixed IP). Copy the `mongodb+srv://…` connection string.
2. **Resend** (optional, for reset emails) — create an API key. Until you verify a domain, Resend only delivers to your own account email; after verifying, set `EMAIL_FROM` to an address on that domain.
3. **Vercel** — import the GitHub repo (root directory: the repo root; the build settings come from `vercel.json`) and add these environment variables:

   | Variable | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `MONGODB_URI` | Atlas connection string |
   | `JWT_SECRET` | 48+ random bytes, hex |
   | `CLIENT_URL` | your Vercel URL, e.g. `https://placementpal.vercel.app` (used in reset links) |
   | `RESEND_API_KEY` | optional |
   | `EMAIL_FROM` | optional, e.g. `PlacementPal <noreply@yourdomain.com>` |

4. Seed the demo account against Atlas once from your machine: `npm --prefix server run seed:atlas` (prompts for the password).
5. To redeploy from your machine without the Git integration: `npx vercel deploy --prod`.

Notes: the login rate limiter is in memory, so on serverless it counts per warm instance rather than globally. A shared store (e.g. Upstash Redis) would make it exact.

## AI Development Experience — Code0

| # | Task | What I asked Code0 | What I verified / changed myself | Outcome |
|---|------|--------------------|----------------------------------|---------|
| 1 | Project setup & architecture | Scaffold a MERN monorepo (`server/` Express + Mongoose, `client/` Vite + React + Tailwind v4) from the phased master prompt, with zod-validated env and a single Vercel project (static client + Express as one serverless function). | Checked the folder layout, that no secret is committed, and that `npm run dev` starts both apps. Moved the deploy from Render to Vercel and pinned the region to Mumbai next to Atlas. | Live at https://placementpal-five.vercel.app; API and client on one origin, so the auth cookie stays first-party. |
| 2 | Database integration & auth API | Build Mongoose models scoped to `req.user`, JWT in an httpOnly cookie, register/login/logout/me, password change and reset (hashed one-time token, 30-min TTL), Resend email. | Tested that another user's record returns 404, that changing the password invalidates old cookies, and that forgot-password never reveals whether an email exists. Found and fixed a client/server field-name mismatch (`password` vs `newPassword`). | Auth and ownership rules hold in tests and on the live site. |
| 3 | Testing & debugging | Write vitest + supertest suites on an in-memory MongoDB, client unit tests, and click through every feature in a real browser. | Read failures rather than editing tests to pass; fixed bugs found in the browser (blank page from Vite cache, missing accessible name, "0 seconds ago", Vercel build skipping dev deps). | 61 server and 18 client tests passing; lint and build clean. |
| 4 | Component development | Glassmorphism UI with an animated background, a Kanban board with drag-and-drop, and 14+ sidebar features (calendar, tasks, question bank, contacts, documents, offers, goals, notifications, CSV import/export, bulk actions). | Checked loading, empty and error states on every page, keyboard and screen-reader labels, and the 375 px mobile layout. | All features work end to end against the API (see screenshots). |
| 5 | Refactoring / code review | Review the code (see `docs/CODE_REVIEW.md`), then clear `npm audit`: upgrade Mongoose 9, zod 4 and React Router 7. | Re-ran every test and the browser flows after the upgrades; kept API error wording identical with a global zod message config. | 0 known vulnerabilities on server and client. |
