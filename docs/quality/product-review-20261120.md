# Flip product review, 20 November 2026

Baseline `b696ada`; isolated branch `codex/flip-product-polish`. The owner's modified `screenshot.png` in the main checkout was preserved. No environment file was opened or copied.

## Access and ownership

The previous public dashboard read real database records, including full API keys on its settings page and any experiment ID on its details page. It is now an explicitly labelled, read-only local sample. All public dashboard pages read `src/lib/demo.ts`, never the database. Sample counts are illustrative, not production results. Key creation, listing and deletion are unavailable until there is a real owner identity model.

Actual management routes require both a server-only operator Bearer token (`FLIP_MANAGEMENT_TOKEN`) and an existing tenant data-plane key in `X-Flip-Tenant-Key`. With no operator configuration, they deny access with 503 before any tenant lookup. A browser SDK/data-plane key cannot authorise management. This is a single-operator infrastructure boundary, not multi-user authentication or a security certification. No real tokens or keys were generated, read, stored or configured during this review.

Every flag/experiment mutation uses the authenticated tenant ID; ID-based updates use tenant-scoped updateMany and scoped reads. Stats resolve the experiment under the tenant before reading its tenant/experiment-scoped events. Authentication returns IDs only; public HTML and errors do not return real keys. Responses are no-store and errors do not print credentials.

Data endpoints retain Bearer authentication and tenant scoping. Tracking requires the configured goal, owned variant and a matching prior exposure for that visitor. Deciding a running experiment awaits exposure persistence before returning; a failed write no longer silently produces an unrecorded assignment. No live decision, conversion or mutation was performed.

## Statistical policy

Outcomes count each exposed visitor once and at most one matching configured-goal conversion after their exposure. Repeated exposures/conversions do not inflate counts. Visitors with conflicting exposure variants are excluded; wrong-goal, unexposed and pre-exposure conversion events do not count.

Operational count checks require 100 visitors, 10 conversions and 10 non-conversions per compared group before computing a two-sided pooled z-test. These are explicit product guards, not calibrated power/minimum-sample guarantees. Treatment-versus-control p-values receive Bonferroni adjustment. Wilson intervals describe individual rates, not lift or simultaneous coverage. No probability-of-winning/confidence percentage is presented. Zero-observation intervals span the full 0–1 range.

Automatic winner selection is removed. `hasWinner` remains false and `winnerKey` null for compatibility; `confidence` is null. The UI uses exploratory labels and withholds sparse-sample p-values. There is no sequential monitoring correction, stopping rule, power calculation, sample-ratio mismatch check or causal guarantee. The first alphabetically ordered variant is the declared control, matching the API adapter's ordering.

The current stats implementation loads an owned experiment's event rows for in-memory deduplication. Large-event performance, immutable assignment/configuration versions, bot/spoofed visitor protection and production sample quality are not established.

## SDK and transport

`track(experimentKey,eventName,metadata)` explicitly names the assigned experiment instead of silently choosing the last cached experiment. It requires an assignment in the current client, uses Bearer-authenticated keepalive fetch, returns a promise and reports HTTP/network failures. No sendBeacon fallback weakens authentication. Payloads are limited to 16 KiB per request; this leaves headroom below the platform 64 KiB keepalive queue but cannot guarantee unload delivery or prevent aggregate queue exhaustion.

The SDK is now actually built to `/sdk/flip.js` as a standalone browser script. No npm package, minification, sub-2KB, batching, edge deployment or zero-flicker/performance guarantee is claimed. Same-origin or a deliberately configured reverse proxy is the verified contract; cross-origin use needs explicit CORS configuration, which this patch does not add.

The visitor cookie remains named `flip_vid`, path `/`, SameSite=Lax and one year. It now uses max-age, crypto.randomUUID and Secure on HTTPS. Assignment caching stays in memory; keys are never put in URLs, request bodies, cookies or localStorage by the SDK. A data-plane key supplied to browser code remains visible in the browser and grants data access, not administration.

## Checks and limits

- 12 mocked/in-memory regressions: management default denial, data/operator-key separation, tenant-scoped reads/updates/stats, validation, disabled key administration, goal/exposure checks, cookie behaviour, sparse/invalid statistical inputs, known Wilson and z-test values, Bonferroni adjustment, unique outcomes, SDK transport/errors/payload bounds, and standalone bundle execution.
- 8 shared icon regressions; source icon lint reports 0 violations. Lint, TypeScript and guarded production build pass.
- Production browser checks: overview/results, sparse comparisons withheld, genuinely read-only flags, safe integration view, copy feedback. At 390px, checked pages fit 390px; the results table scrolls inside its own 760px region. Temporary viewport reset. No generated or live result was fabricated.
- Prisma generated local client code from the unchanged checked-out schema only. No database connection, SQL, schema migration, provider request, live experiment, environment file, push or deployment was used.

Initial dependency audit findings are handled in a separate bounded follow-up batch. Real configured management and production database/event behaviour require separately authorised integration checks before release.

## References

- [NIST two-proportion normal approximation test](https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/binotest.htm).
- [NIST Wilson proportion intervals](https://www.itl.nist.gov/div898/software/dataplot/refman1/auxillar/propconf.htm).
- [NIST Bonferroni method](https://www.itl.nist.gov/div898/handbook/prc/section4/prc473.htm).
- [MDN keepalive](https://developer.mozilla.org/en-US/docs/Web/API/Request/keepalive) and [sendBeacon limitations](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon).
