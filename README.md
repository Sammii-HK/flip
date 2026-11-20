# Flip

A feature-flag and A/B experiment prototype with a read-only sample workspace, tenant-scoped APIs and a browser SDK. Public figures are illustrative local data, not live experiment results.

## What works in this source

- Weighted deterministic MurmurHash3 variant assignment and a one-year visitor cookie.
- Bearer-authenticated data-plane decisions, flags and goal tracking. A conversion needs a prior owned exposure.
- Unique-visitor outcomes, goal filtering and conflicting-assignment exclusion.
- Exploratory two-sided z-tests with explicit operational count checks, Bonferroni-adjusted treatment comparisons and per-rate Wilson intervals. No automatic winner or power/sequential-testing guarantee.
- A responsive sample workspace with result details, read-only flags and accurate integration examples. Public pages never read account data or show real keys.

## Access boundaries

Existing tenant keys identify data-plane access. Browser SDK keys never grant administration. Management routes additionally require a separately configured server-only `FLIP_MANAGEMENT_TOKEN` in the Bearer header and the tenant key in `X-Flip-Tenant-Key`. Without operator configuration, management defaults to unavailable. This is single-operator infrastructure, not multi-user account authentication. Key listing, creation and revocation remain unavailable until an owner identity model exists.

No management credential belongs in browser code, a URL or browser storage. Configure actual credentials through your approved secret-management setup; this repository does not provide an account onboarding flow. Database operations require a separately confirmed target.

## Local review

Node 24 was used for verification. Install locked dependencies with scripts disabled, then run `npm test`, `npm run lint`, `npm run type-check` and `npm run build`. Build performs local Prisma client code generation from the checked-out schema; it does not migrate or seed a database. The public sample works without database or management configuration.

`npm run build:sdk` produces `/public/sdk/flip.js`. Serve it from the same origin as the APIs, or use an explicitly configured reverse proxy. Arbitrary cross-origin calls need a separately configured CORS policy.

```js
const flip = Flip.init({ apiKey: dataPlaneKey });
const variant = await flip.getVariant("checkout-flow");
// Render the assigned experience; then record its configured goal.
await flip.track("checkout-flow", "purchase", { value: 49.99 });
```

The SDK uses an authenticated keepalive fetch with a 16 KiB request limit. Delivery is best effort, including at unload, and errors reject its promise. It has no batching or published npm package. Browser assignment caching is in memory.

See the [dependency review](docs/quality/dependency-review-20261120.md) for the remaining Prisma/deepmerge migration. See the [dated product review](docs/quality/product-review-20261120.md) for tested behaviour, explicit statistical policy and outstanding integration limits. No live experiment or production release was used to verify this patch.
