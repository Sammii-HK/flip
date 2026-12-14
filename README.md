# Flip

<p align="center">
  <a href="https://flip-six-khaki.vercel.app"><img src="./docs/media/hero.gif" alt="Flip sample workspace: opening an experiment, reading its results and switching a feature flag" width="100%" /></a>
</p>

<p align="center"><strong>Feature flags and A/B tests you can run yourself, with results that say when it is too early to tell.</strong></p>

<p align="center">
  <a href="https://flip-six-khaki.vercel.app">Live demo</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#api">API</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="./docs/media/tour.mp4">Video tour (MP4)</a>
</p>

---

## What it is and why

Flip is a small Next.js and PostgreSQL service that does three jobs: it turns features on and off, it splits visitors between variants, and it counts which of them reached a goal.

It is meant to be small enough to read in one sitting. The assignment is one hash function, the statistics are one file, and the results come with their assumptions written next to them. Flip never picks a winner for you.

**What you get today**

| Part | State |
| --- | --- |
| Decision, tracking and flag APIs | Working, backed by PostgreSQL |
| Management APIs (create, start, pause, complete, results) | Working, single operator |
| Browser SDK | Working on the same origin as the API, or behind a proxy |
| Dashboard | **Sample data only.** It does not read your database |

The dashboard and the [live demo](https://flip-six-khaki.vercel.app) show a fixed sample workspace with made-up figures. Switches and experiment buttons change what is on screen and reset when you reload. Your own results come from the [results endpoint](#read-the-results).

## Features

### Results that show their evidence

Each variant gets its unique visitors, conversions, conversion rate with a 95% Wilson interval, lift over the control and an adjusted p-value.

<img src="./docs/media/results-dark.png" alt="Checkout experiment: 10.0% against 12.5% conversion, adjusted p-value 0.0124" width="100%" />

With more than one treatment, the p-values are adjusted for the number of comparisons.

<img src="./docs/media/evidence.gif" alt="Scrolling a three-variant pricing experiment: results table, conversion rate bars and the method" width="100%" />

### Too early means too early

No p-value appears until the control and the treatment each have at least 100 visitors, 10 conversions and 10 non-conversions. The sample workspace includes a draft test that is still too small.

<img src="./docs/media/lifecycle.gif" alt="A small experiment marked too early to compare, then started, paused, resumed and completed" width="100%" />

### Feature flags

On or off, per tenant key. There are no percentage rollouts or targeting rules for flags; use an experiment if you need a weighted split.

<img src="./docs/media/flags.gif" alt="Switching sample feature flags on and off" width="100%" />

### Deterministic assignment

A visitor ID and an experiment key are hashed with MurmurHash3, so the same visitor gets the same variant for as long as the variants and weights stay the same. No assignment table is needed to remember it.

### A small browser SDK

Three calls: `getVariant`, `isEnabled` and `track`. No dependencies.

<img src="./docs/media/integration.png" alt="Integration page with the browser SDK example" width="100%" />

### Light and dark

The dashboard follows the system colour scheme.

<table>
  <tr>
    <td width="50%"><img src="./docs/media/overview-light.png" alt="Overview page in the light theme" width="100%" /></td>
    <td width="50%"><img src="./docs/media/overview-dark.png" alt="Overview page in the dark theme" width="100%" /></td>
  </tr>
</table>

## Quick start

You need Node.js 23.6 or newer (tested with 23.7). The APIs also need PostgreSQL (tested with 15).

### See the sample workspace

No database needed.

```bash
git clone https://github.com/Sammii-HK/flip.git
cd flip
npm ci
npm run dev      # http://localhost:3000
```

### Turn on the APIs

1. Create an empty database, for example with `createdb flip`.
2. Create a `.env` file in the project root (it is ignored by Git):

   ```bash
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/flip"
   FLIP_MANAGEMENT_TOKEN="a-long-random-string"
   ```

   `openssl rand -hex 32` makes a suitable token.
3. Apply the schema:

   ```bash
   npx prisma migrate deploy
   ```

4. Create a tenant key. There is no key screen yet, so this is done from the command line:

   ```bash
   node --env-file=.env -e '
   const { PrismaClient } = require("@prisma/client");
   const { randomBytes } = require("node:crypto");
   const db = new PrismaClient();
   const key = "flip_live_" + randomBytes(24).toString("hex");
   db.apiKey.create({ data: { name: "My site", key } })
     .then(() => console.log(key))
     .finally(() => db.$disconnect());
   '
   ```

5. Restart `npm run dev`.

For a local database you can also load example rows with `node --env-file=.env prisma/seed.ts`. It is for local use only, and running it twice adds the events twice.

### Environment variables

| Name | Needed for | What it is |
| --- | --- | --- |
| `DATABASE_URL` | All API routes, migrations | PostgreSQL connection string |
| `FLIP_MANAGEMENT_TOKEN` | Management routes | Server-only operator token. Without it those routes answer `503` |

## API

There are two kinds of credential:

- **Tenant key**: identifies whose flags and experiments these are. It is used by the SDK, so anyone using your site can see it. It can fetch decisions and record events.
- **Management token**: your operator secret. Management requests send it as the Bearer token, with the tenant key in `X-Flip-Tenant-Key`. Never put it in browser code.

| Endpoint | Method | Credential | Does |
| --- | --- | --- | --- |
| `/api/v1/decide` | POST | Tenant key | Returns a flag's state or a variant, and records the exposure |
| `/api/v1/track` | POST | Tenant key | Records a goal conversion |
| `/api/v1/flags` | GET | Tenant key | All flags and running experiments |
| `/api/internal/flags` | GET, POST, PATCH | Management | List, create, switch |
| `/api/internal/experiments` | GET, POST, PATCH | Management | List, create, change status |
| `/api/internal/stats/:id` | GET | Management | Results for one experiment |

`/api/internal/api-keys` is reserved and returns `501`: key management is not built.

Set these in your shell for the examples below:

```bash
export KEY="your-tenant-key"
export TOKEN="your-management-token"
```

### Create and start an experiment

```bash
curl -X POST http://localhost:3000/api/internal/experiments \
  -H "Authorization: Bearer $TOKEN" -H "X-Flip-Tenant-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "key": "checkout-flow",
    "name": "Checkout flow",
    "goalEvent": "purchase",
    "variants": [
      { "key": "control", "name": "Current", "weight": 50 },
      { "key": "treatment", "name": "Single page", "weight": 50 }
    ]
  }'
```

It starts as a draft. Copy the `id` from the response:

```bash
export ID="the-experiment-id"

curl -X PATCH http://localhost:3000/api/internal/experiments \
  -H "Authorization: Bearer $TOKEN" -H "X-Flip-Tenant-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"id\":\"$ID\",\"status\":\"running\"}"
```

Status is one of `draft`, `running`, `paused` or `completed`. Keys use lowercase letters, numbers and hyphens. An experiment takes 2 to 8 variants with whole-number weights that total 100.

### Get a variant and track the goal

```bash
curl -X POST http://localhost:3000/api/v1/decide \
  -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"flagKey":"checkout-flow","visitorId":"visitor-1"}'
```

```json
{"type":"experiment","flagKey":"checkout-flow","variant":"treatment","visitorId":"visitor-1"}
```

Send back the variant you were given:

```bash
curl -X POST http://localhost:3000/api/v1/track \
  -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"experimentKey":"checkout-flow","variantKey":"treatment","visitorId":"visitor-1","eventName":"purchase"}'
```

A conversion is rejected if the event name is not the experiment's goal, or if that visitor was never shown that variant.

### Flags

```bash
curl -X POST http://localhost:3000/api/internal/flags \
  -H "Authorization: Bearer $TOKEN" -H "X-Flip-Tenant-Key: $KEY" \
  -H "Content-Type: application/json" \
  -d '{"key":"new-nav","name":"New navigation"}'
```

New flags are off. Switch one with `PATCH` and `{"id":"...","enabled":true}`. Ask for it with `decide`, using its key as `flagKey`. Do not give a flag and an experiment the same key: the flag wins.

### Read the results

```bash
curl http://localhost:3000/api/internal/stats/$ID \
  -H "Authorization: Bearer $TOKEN" -H "X-Flip-Tenant-Key: $KEY"
```

The response holds the experiment, the per-variant figures, the number of excluded visitors and the policy used to compare them.

### Browser SDK

```html
<script src="/sdk/flip.js"></script>
<script type="module">
  const flip = Flip.init({ apiKey: "your-tenant-key" });

  const variant = await flip.getVariant("checkout-flow");
  // Show that variant, then, when the goal happens:
  await flip.track("checkout-flow", "purchase");

  const newNav = await flip.isEnabled("new-nav");
</script>
```

- Flip sends no CORS headers, so serve the SDK and API from your site's origin or proxy them. `Flip.init` accepts a `baseUrl` for a proxied path.
- The visitor ID is kept in a `flip_vid` cookie for one year. Consider your consent obligations.
- `track` needs `getVariant` to have been called for that experiment on the same page load.
- Calls reject on errors, including when an experiment is not running, so wrap them and fall back to your default.
- It needs HTTPS or `localhost`.

## How it works

```mermaid
flowchart LR
  A[Your page] -->|decide| B[Flip API]
  B -->|hash visitor and experiment| C[Variant]
  B -->|store exposure| D[(PostgreSQL)]
  A -->|track| B
  B -->|store conversion| D
  E[Operator] -->|results| B
  D -->|unique visitor outcomes| B
```

**Assignment.** `MurmurHash3("visitorId:experimentKey") % 100` picks a bucket, and the buckets are shared out by weight across variants in alphabetical order of their keys. Changing weights or variants during a test can move visitors to another variant. The hash reads the low byte of each character, so use ASCII visitor IDs.

**Counting.** Each visitor counts once. A conversion counts only if it matches the goal event, the visitor saw that variant and it happened after they saw it. Visitors who were shown more than one variant are left out.

**The control is the variant whose key comes first alphabetically.** Name it `control` and make sure your other keys sort after it.

**Statistics.** This is what [`src/lib/stats.ts`](./src/lib/stats.ts) computes:

- Conversion rate per variant, with a 95% Wilson score interval (not adjusted for multiple comparisons).
- Lift over the control, in percentage points and relative.
- A two-sided, pooled two-proportion z-test of each treatment against the control.
- Bonferroni adjustment: each p-value is multiplied by the number of treatments.
- "Clear difference" when the adjusted p-value is below 0.05, in either direction, so check the sign of the lift.

**What it does not do.** These matter when you read a result:

- No sequential testing correction. Checking repeatedly and stopping when it looks good raises the chance of a false difference.
- No sample size or power calculation. The minimum counts are a floor, not enough data for every effect.
- No sample ratio mismatch check.
- No interval for the difference between variants.
- Only yes or no goals. Extra `metadata` such as an order value is stored and not analysed.
- No automatic winner.

So decide how long a test will run before you start it, and treat the result as one piece of evidence.

## Known limitations

- The dashboard shows sample data only.
- No screen or API for tenant keys.
- No editing or deleting of flags and experiments, apart from switching flags and changing status.
- Creating a flag or experiment with an existing key returns a general `500`.
- Conversions are still accepted after an experiment is paused or completed, from visitors already exposed.
- A visitor ID with leading or trailing spaces can be assigned but not tracked.
- Every `decide` call for a running experiment stores a row, and results are worked out from all of them on each request.

## Project structure

```
prisma/          Schema, migration and local example seed
public/sdk/      Built browser SDK (from src/sdk)
scripts/         SDK build
site-quality/    Icon lint and its tests
src/
  app/api/v1/        decide, track and flags
  app/api/internal/  Management routes
  app/dashboard/     Sample workspace pages
  components/        Dashboard components
  lib/
    hashing.ts         MurmurHash3 and weighted assignment
    stats.ts           Visitor outcomes and comparisons
    service.ts         Request handling and authorisation
    server-handlers.ts Prisma implementation of the store
    schemas.ts         Zod input validation
    demo.ts            Sample workspace data
  sdk/             SDK source
tests/           Statistics, service, SDK and bundle tests
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Icon checks, SDK build, Prisma client and production build |
| `npm start` | Serves the production build |
| `npm test` | Builds the SDK and runs the tests (no database needed) |
| `npm run lint` | Icon lint and ESLint |
| `npm run type-check` | TypeScript |

## Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](./CONTRIBUTING.md).

## Licence

[MIT](./LICENSE). Copyright (c) 2026 Sammii Kellow.
