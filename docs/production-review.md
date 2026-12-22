# Production review (2026-12-22)

A review of `clo-workflow` at `45073551` for going live: the server routes, auth, database, AI calls, configuration,
error handling and the way the code is checked. The 3D engine's physics were not judged (the scorecard and shots do that).

## Summary

The code is in better shape than most early products. Every server input is checked with zod and has size limits, SQL is
always parameterized, secrets stay on the server, raw errors never reach the browser, browser storage is read defensively,
and the file rules (one job per file, 150 lines, both languages) hold everywhere. Typecheck, lint and `npm audit` are clean.

What is missing is mostly around the code rather than in it: nothing checks a push automatically, the site has no error
pages or security headers, a few request paths could be abused for memory, and several safeguards live in one server's
memory, which a serverless host does not share between instances.

## Fixed on branch `production-hardening`

| # | Problem | Fix |
|---|---|---|
| 1 | No CI: typecheck, lint, tests and build ran only when a session remembered to run them | `.github/workflows/ci.yml`: typecheck, lint, fast tests and build on every push and PR |
| 2 | Request bodies read whole before any check (`request.json()`, `request.formData()`): one large or endless body can fill the server's memory | `readBodyWithin` / `readJsonBody` stop at a per-route limit (`BODY_LIMITS`), on all five routes; tests in `tests/http` |
| 3 | The photo route's readers can take 40 s + 40 s + 40 s + 120 s, past the route's `maxDuration` of 120 s: the host cut the request off and the visitor saw a network error | One deadline for the whole chain (`AI_SETTINGS.routeDeadlineMs`, 110 s), answered as "busy" |
| 4 | A drape request whose visitor had already left joined the queue with an abort listener that never fires: the order counted a waiting visitor for ever and was never forgotten (memory leak, and it could hold a worker) | `getDrapedGarment` refuses an aborted signal first. No drape changes: the solver is untouched |
| 5 | No `error.tsx` / `global-error.tsx`: a page that throws showed Next's bare error screen, in English | `ErrorScreen` in both languages with retry and home, used by both error files |
| 6 | No security headers; `X-Powered-By` advertised the framework | `nosniff`, `Referrer-Policy`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`, no `X-Powered-By` |
| 7 | `.env.example` lacked `DATABASE_URL` and Clerk's keys, though production refuses the studio without them; the README described an Ollama-only app | Both updated |
| 8 | `.drape-probe.mjs`, a committed scratch script with one machine's temp path, gave the only lint warnings | Removed |

Already fixed upstream while this review ran: the `pg` pool had no `error` handler (an idle connection dropped by Neon
would have crashed the server process) and no timeouts.

## Still to do, most important first

1. **Limits and caches per instance.** `VisitorLimiter`, `photoDailyLimiter`, the drape and mannequin caches and the worker
   pools live in memory. On Vercel each instance counts on its own, so the "300 photo reads a day" ceiling is 300 per
   instance, and a new instance starts with none of the cache. Move the limits and the day's cap to the database (or
   Redis / Upstash), and set a hard spending limit in each paid provider's console, which is the only cap that cannot leak.
2. **Is serverless the right home for the drape?** A drape is ~25 s of CPU in worker threads, with a 300 s function limit.
   After the answer is sent, `drapeOtherFabrics` keeps draping other fabrics ahead, which a frozen serverless function
   cannot finish, so it is billed work that is thrown away. Either run the drape service on a long-lived machine (a
   container with a few cores, where the pool and cache actually help) or switch the speculative drapes off on serverless.
3. **Error monitoring.** Failures only reach `console.error`. Add an error tracker (Sentry or similar) on the server routes,
   the workers and the new `ErrorScreen`, so a failure in production is seen without someone reporting it.
4. **Content-Security-Policy.** The headers above leave it out because Clerk, MediaPipe's WebAssembly and the workers need
   their sources listed. Start with `Content-Security-Policy-Report-Only` and tighten from the reports.
5. **Database schema.** `schemaSql` runs on every cold start with `create … if not exists`; a column change has no path.
   Add numbered migrations (a `schema_version` table is enough) before the first change to a live table. Use the
   provider's pooled connection string: `max: 5` per instance times many instances can exhaust a small Postgres.
6. **Heavy tests in CI.** The engine suite (`tests/body`, `pattern`, `garment`, `cloth`, `drape/scorecard`) still runs only
   locally. A nightly job on a larger runner would catch a regression that no session ran the suite for.
7. **Smaller items.**
   - `visitorKey` trusts the first `x-forwarded-for` address. Vercel sets it, but behind another proxy a visitor can choose
     their own key; on the open `/api/journey` route that means unlimited counting. Use the host's own client address.
   - The `X-Uran-Drape: thumbnail` header is set by the browser, so a member can drape without it being counted as a
     generation. It skews analytics only; the rate limit still applies.
   - `readImageField` trusts the browser's `file.type`. Check the file's first bytes (JPEG, PNG, WebP, GIF signatures)
     before sending it to a paid model.
   - `getMannequin`'s queue can briefly start one job more than the pool size when a new request arrives as one finishes.

## How the work is organised

Eight worktrees on eight branches (`clo-workflow`, `photo-next`, `more-parts`, `clay-shaping`, `blazer`, …) are worked on at
the same time, several by automated sessions pushing straight to a shared branch with no review. That is fast but fragile:
CI (item 1) is the minimum safety net. Next would be to protect `main`, merge into it only through pull requests that
must pass CI, and keep the long-lived branches short so merges stay small.
