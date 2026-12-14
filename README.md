# PlacementPal

**Every placement application, interview round and deadline — in one calm pipeline.**

A MERN app for college students to track campus and off-campus placements and internships, with a kanban pipeline, interview round timelines, upcoming-deadline alerts and insight charts.

---

## The problem

During placement season a student applies to dozens of companies. Deadlines arrive in WhatsApp groups, OA links in email, interview slots in a college portal and results in someone's notes app. Things slip: an OA closes unnoticed, nobody remembers which round comes next, and there's no way to see how the season is actually going.

PlacementPal keeps all of it in one place: every application moves through a clear pipeline, every round is logged, and the dashboard shows what's due in the next 7 days and how the funnel is converting.

## Features

- **Auth** — register / login with an httpOnly JWT cookie (7 days), password strength meter, show/hide password, inline server errors.
- **Pipeline** — Wishlist → Applied → OA → Interview → Offer / Rejected / Withdrawn.
  - **Kanban board** with drag & drop (mouse, touch and keyboard), optimistic updates and rollback + toast on failure.
  - **Table view** with sortable columns and pagination. The chosen view is remembered.
- **Filters in the URL** — debounced search, multi-status, type, applied-date range and sort; shareable and survive refresh.
- **Application detail** — inline status change, info grid, status history timeline, interview round timeline (add / edit / delete rounds), notes.
- **Dashboard** — greeting, animated stat cards, "Upcoming in 7 days" with countdown chips (red under 24h), status donut, 8-week activity chart, recent activity feed.
- **Stats** — placement funnel (from status history), offer & response rates, weekly trend, rounds cleared, source and type breakdowns.
- **Delete with Undo** — 5 seconds to undo, which restores rounds too.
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
│   │   ├── models/        User, Application, Round, constants, plugins/toJSON
│   │   ├── validators/    auth, application, round, stats, common (ObjectId)
│   │   ├── middleware/    auth, validate, errorHandler, notFound
│   │   ├── controllers/   auth, application, round, stats
│   │   ├── routes/        auth, application, round, stats, index
│   │   ├── utils/         ApiError, asyncHandler, escapeRegex
│   │   ├── app.js         express app (no listen — tests import it)
│   │   └── server.js      connect DB → listen → graceful shutdown
│   ├── scripts/seed.js
│   └── tests/             auth, applications, rounds, stats (+ setup, helpers)
├── client/
│   └── src/
│       ├── api/           axios client + one module per resource
│       ├── hooks/         useAuth, useApplications, useStats, useHotkeys, …
│       ├── context/       Auth, Theme, QuickAdd
│       ├── components/    ui/ layout/ applications/ rounds/ dashboard/ charts/ auth/
│       ├── pages/         Login, Register, Dashboard, Applications, ApplicationDetail, Stats, Settings, NotFound
│       ├── lib/           constants, format, schemas, queryClient, applicationForm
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
| GET | `/health` | Liveness + DB state |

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
| `CLIENT_URL` | `http://localhost:5173` | CORS origin |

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

## Testing summary

- **Backend — 33 tests** (Vitest + Supertest against an in-memory MongoDB, collections cleared between tests). Covers:
  - Auth: register, duplicate email (409), validation (400), wrong password (401), forged cookie (401), logout.
  - Applications: create, missing fields, mass-assignment rejection, filters + search + pagination, regex-safe search, sort whitelist, cross-user 404s, invalid id (400), statusHistory on both PATCH routes, cascade delete, `javascript:` link rejection, clearing fields with `null`.
  - Rounds: CRUD, enum validation, ownership.
  - Stats: exact numbers for a seeded dataset, zeros (not NaN) with no data, upcoming ordering, invalid time zone.
  - Line coverage is about 88%.
- **Frontend — 14 tests** (Vitest + Testing Library): application form validation, status badge colours, ProtectedRoute redirect / spinner / access, form↔API mapping (local-time dates, null clearing), format helpers.

## Known limitations

- Search is a case-insensitive regex on company and role, so it can't use an index. Fine for one student's data; a MongoDB text index would be the next step.
- Countdown chips update when data refetches, not every second.
- If the tab is closed during the 5-second undo window, the pending delete is sent with `keepalive`. Very old browsers without keepalive support may skip it, which keeps the data (a safe failure).
- No email or push reminders yet.
- See [docs/CODE_REVIEW.md](docs/CODE_REVIEW.md) for the full review and trade-offs.

## Future improvements

- Email / push reminders 24h before deadlines and rounds.
- Calendar (.ics) export and Google Calendar sync.
- Resume / cover-letter attachments per application.
- Import from CSV or a college placement portal.
- Shared prep notes per company (interview questions asked).
- Playwright end-to-end tests in CI.

## Deployment

1. **MongoDB Atlas:** create a free cluster and copy the connection string.
2. **Render (API):** root directory `server`, build `npm install`, start `npm start`. Set the env vars above with `NODE_ENV=production`; the cookie becomes `secure` automatically.
3. **Vercel (client):** root directory `client`. Replace `YOUR-RENDER-APP` in `client/vercel.json`, so `/api/*` is proxied to Render and the auth cookie stays first-party.

## AI Development Experience — Code0

| # | Task | What I asked Code0 | What I verified / changed myself | Outcome |
|---|------|--------------------|----------------------------------|---------|
| 1 | Project setup & architecture | | | |
| 2 | Database integration & auth API | | | |
| 3 | Testing & debugging | | | |
| 4 | Component development | | | |
| 5 | Refactoring / code review | | | |
