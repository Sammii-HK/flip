# Flip dependency review, 20 November 2026

Separate compatible dependency follow-up to product batch `02b9610`.

## Changes

Next and its matching ESLint configuration are pinned to 16.4.6, within the existing major 16. React/React DOM are pinned to 19.3.1, within major 19. Prisma/client are aligned on 6.19.3; Zod resolves to 4.6.7, retaining major 4. Other compatible direct/transitive fixes were applied with scripts disabled, without force-major remediation. There was no framework major, Prisma schema, authentication schema or data migration.

Prisma 6's config package pins Effect 3.21.0 despite a same-major security fix. A narrowly scoped override for `@prisma/config@6.19.3` supplies Effect 3.22.1. The override is explicit in the manifest and verified by normal local client generation and the guarded production build. Reassess it when Prisma changes. No deepmerge-ts 8 or Prisma 7 override was forced.

## Audit evidence

Counts below are npm affected-package entries, including propagated parent-package entries. They are not counts of distinct underlying advisories, and are not directly comparable to pnpm advisory counts in another project.

| Audit scope | Before | After |
| --- | --- | --- |
| Full dependency graph | 1 critical, 15 high, 9 moderate, 1 low | 0 critical, 3 high, 0 moderate, 0 low |
| Production (`--omit=dev`) | 1 critical, 10 high, 1 moderate, 0 low | 0 critical, 3 high, 0 moderate, 0 low |

The production baseline was recreated from only the product commit's package manifest and lockfile in an isolated temporary directory. No environment files were copied and no database was used.

The three remaining high entries represent one advisory: [deepmerge-ts stack exhaustion](https://github.com/advisories/GHSA-ggr8-5vv4-36mx), affecting `deepmerge-ts@7.1.5`, propagated to `@prisma/config@6.19.3` and `prisma@6.19.3`. The patched dependency line starts at 8.0.0. npm proposes Prisma 7.10.1, a breaking major change. That migration is outside this compatible pass and remains open. The affected code merges recursive object graphs in Prisma's configuration tooling; public JSON alone cannot create such cycles, but the audit is retained rather than suppressed. Production graph classification does not establish whether that tooling is present in a deployed server bundle.

## Verification

All 12 mocked/in-memory regressions, 8 icon regressions, source icon lint, ESLint, TypeScript and the guarded production build pass with the updated dependencies. The normal build generates the local Prisma client from the unchanged checked-out schema and builds the standalone browser SDK. No DB connection, SQL, schema migration, seed, provider, live experiment/conversion, credential configuration or public release was used. Actual configured infrastructure still needs separately authorised integration tests.

## Sources

- [Next 16.4.6 vendor release](https://github.com/vercel/next.js/releases/tag/v16.4.6).
- [Effect 3.22.1 fix](https://github.com/advisories/GHSA-7589-6fvf-x4pw).
- [Zod 4.6.6+ fix](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5).
- [Remaining deepmerge-ts 8 fix and affected versions](https://github.com/advisories/GHSA-ggr8-5vv4-36mx).
