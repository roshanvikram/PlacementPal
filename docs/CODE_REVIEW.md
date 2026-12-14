# Phase 8 — Code review

A strict senior-style review of the whole codebase, prioritised. Each item says what was wrong, why it mattered, and what changed.

## P0 — would break in production

| # | Area | Finding | Fix |
|---|------|---------|-----|
| 1 | Auth / deploy | The cookie is `sameSite=lax`. With the client on Vercel and the API on Render, they are different *sites*, so the browser would never send the cookie on API calls → every request 401s after deploy. | The client always calls a **same-origin** `/api/v1`: Vite proxies it in dev, and `client/vercel.json` rewrites it to Render in production. No CORS or `sameSite=none` needed. |
| 2 | Server | Port 5000 is taken by macOS AirPlay Receiver, so `npm run dev` crashed with `EADDRINUSE` on a Mac. | Default port 5050, plus a clear `Could not listen on port …` error instead of a stack trace. |

## P1 — bugs and security

| # | Area | Finding | Fix |
|---|------|---------|-----|
| 3 | Data | `statusHistory` is written by a `pre('save')` hook, which **does not run** for `findOneAndUpdate`. | All status changes go through `doc.save()`. Covered by tests for both PATCH routes. |
| 4 | UX / data | "Undo" after delete was impossible to honour: the server cascades rounds immediately. | The client hides the card at once but sends DELETE only after the 5s undo window. On `pagehide` any pending deletes are flushed with `fetch(..., { keepalive: true })`. |
| 5 | Security | User search text went straight into `new RegExp()` → ReDoS / regex injection (`(a+)+$`). | `escapeRegex()` before building the pattern. Test: searching `C++` matches literally. |
| 6 | Security | `jobLink` is rendered as an `href`; a `javascript:` URL would be XSS. | zod refine requires `http(s)://`. Test added. Links open with `rel="noopener noreferrer"`. |
| 7 | Security | Mass assignment: `POST /applications` with `user: <other id>`. | All body schemas are `.strict()` (unknown keys → 400); `user` always comes from the token. Test added. |
| 8 | Security | Login could leak whether an email exists through response time (bcrypt only ran for real users). | Compare against a dummy hash when the user is missing; same message for both cases. |
| 9 | Security | Rate limiter counted successful logins, so a normal user could lock themselves out. | Login limiter uses `skipSuccessfulRequests`. |
| 10 | Dates | `new Date('2026-12-01')` is **UTC** midnight — for IST users the applied date showed as the previous day / deadlines shifted 5.5h. | Form converts local inputs explicitly (`T00:00` local, `datetime-local` for deadlines). Activity chart groups weeks in the user's time zone (`?tz=`). Unit test added. |
| 11 | Table | Deleting the last row of the last page left you on an empty page that said "No matches". | Page is clamped to `totalPages`. |
| 12 | Forms | Editing could never clear an optional field (empty strings were ignored). | Client sends `null`; server schemas accept `nullable()` and map `''` → `null`. Test added. |

## P2 — duplication, naming, re-renders

| # | Finding | Fix |
|---|---------|-----|
| 13 | `toJSON` transform copy-pasted in 3 models. | `models/plugins/toJSON.js` plugin with a `hide` option. |
| 14 | "Set `appliedOn` when leaving Wishlist" duplicated in 3 controller functions. | Moved into the same pre-save hook that writes `statusHistory`. |
| 15 | `AuthProvider` re-registered the 401 handler on every navigation. | Current location kept in a ref; effect only depends on stable callbacks. |
| 16 | Kanban regrouped cards on every render (including during drags). | `useMemo` on the grouping. |
| 17 | Command palette focused via `requestAnimationFrame`, so text typed right after ⌘K could be lost. | `autoFocus`. |

## P3 — accessibility

| # | Finding | Fix |
|---|---------|-----|
| 18 | Animated counters announced intermediate values to screen readers. | `aria-label` with the final value; animated digits are `aria-hidden`. |
| 19 | Kanban drag & drop was mouse-only. | dnd-kit `KeyboardSensor` (Space to pick up, arrows, Space to drop), custom live-region announcements, Enter opens the card. |
| 20 | Icon-only buttons and inputs without visible labels. | Every icon button has `aria-label`; fields link label, hint and error via `htmlFor` / `aria-describedby` / `aria-invalid`. Verified by `getByLabelText` in tests. |
| 21 | Mobile top bar overflowed at 375px (avatar cut off). | Search collapses to a short placeholder; container is `min-w-0`. |

## Known limitations (left as-is, documented)

- Search uses an unanchored case-insensitive regex, so it can't use an index. Fine for one user's few hundred rows; a text index would be the next step.
- `requireAuth` loads the user on every request (one indexed `findById`) — the cost of making deleted accounts stop working immediately.
- Countdown chips don't tick live; they refresh whenever React Query refetches.
