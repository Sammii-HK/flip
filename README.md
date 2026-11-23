# Flip

Feature flags and A/B experiments with deterministic assignment, a browser SDK and a results dashboard.

<img src="screenshot.png" alt="Flip experiment results dashboard" width="700" />

## What it does

- Weighted, deterministic variant assignment with MurmurHash3, so a visitor always sees the same variant.
- Bearer-authenticated APIs for decisions, flags and goal tracking. A conversion only counts after a matching exposure.
- Unique-visitor outcomes per variant, with conversion rates, lift, Wilson intervals and Bonferroni-adjusted two-sided z-tests against the control.
- A browser SDK served from `/sdk/flip.js`.
- A sample workspace with example flags and experiments.

## Built with

- Next.js (App Router) and TypeScript
- Prisma and PostgreSQL
- Zod for input validation

## Run locally

```bash
npm install
npm test
npm run dev
```

The sample workspace runs without a database. The APIs need `DATABASE_URL`. Management routes (creating and changing flags and experiments) also need a server-side `FLIP_MANAGEMENT_TOKEN`, sent as a Bearer token alongside the tenant key in `X-Flip-Tenant-Key`.

## SDK

```js
const flip = Flip.init({ apiKey: "your-key" });
const variant = await flip.getVariant("checkout-flow");
await flip.track("checkout-flow", "purchase", { value: 49.99 });
```

Serve the SDK from the same origin as the APIs, or behind a proxy.

## API

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/v1/decide` | POST | Get a variant assignment for a flag or experiment |
| `/api/v1/track` | POST | Record a goal conversion |
| `/api/v1/flags` | GET | Fetch all flags and running experiments |
