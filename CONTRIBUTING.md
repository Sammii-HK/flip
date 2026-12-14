# Contributing to Flip

Thanks for helping. Bug reports, fixes and small focused features are all welcome.

## Reporting a bug

[Open an issue](https://github.com/Sammii-HK/flip/issues) with what you did, what you expected and what happened. Leave out keys, tokens and connection strings. If you have found a security problem, please do not post the details in a public issue.

## Set up

You need Node.js 23.6 or newer.

```bash
git clone https://github.com/Sammii-HK/flip.git
cd flip
npm ci
npm run dev
```

For a pull request, fork the repository first and clone your fork. The dashboard and the tests need no database. To work on the APIs, follow [Turn on the APIs](./README.md#turn-on-the-apis) with a local database.

## Before you open a pull request

```bash
npm test
npm run lint
npm run type-check
npm run build
```

- Keep each pull request to one change, and say why it is needed.
- Changes to statistics, assignment, authorisation or the SDK need a test in [`tests/`](./tests).
- Say what a new statistical figure assumes, on the results page and in the README.
- `public/sdk/flip.js` is built from `src/sdk/client.ts`. Edit the source, run `npm run build:sdk` and commit both.
- Schema changes need a Prisma migration.
- UI icons come from `lucide-react`. `npm run lint` rejects typed symbols, emoji and other icon libraries.
- The dashboard follows the system light or dark setting, so check both.
- Write interface copy and documentation in UK English.
- `next dev` may create an `AGENTS.md` file. Leave it out of your commit.
- If a change alters what the README images show, update them in `docs/media/`.

## Licence

By contributing, you agree that your contribution is licensed under the [MIT licence](./LICENSE).
