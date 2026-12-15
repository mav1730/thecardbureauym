# The Card Bureau

College invitation and visiting-card storefront for browsing seven fixed-size designs, flipping each card, and customizing the back. Built for Yash Mishra (Tony Stark) as a hire-ready demo of a small productized card business on the web.

**Live:** [https://thecardbureauym.grok.me/](https://thecardbureauym.grok.me/)

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19, Tailwind CSS 4, Radix UI |
| App framework | TanStack Start + TanStack Router + TanStack Query |
| Bundler / SSR | Vite 8, Nitro |
| State / validation | Zustand, Zod |
| Auth (opt-in) | Better Auth |
| Data | Kysely + Postgres (`pg`) / PGlite for local patterns |
| Deploy | Vercel (`vercel.json`) |

Platform scaffolding for the Grok App Builder sandbox lives in `AGENTS.md` — that file is the sandbox contract, not product documentation.

## Project layout

```text
src/
  components/bureau/   # Product UI (App entry, card gallery, flip/back editor)
  routes/              # TanStack file routes (__root, index → bureau App)
  lib/                 # Shared helpers (auth, db, app-data — platform-wired)
  router.tsx           # getRouter() entry for TanStack Start
  styles.css           # Tailwind + app styles
public/
  cards/               # Static card design assets
  __grok/              # Platform PWA / branding assets (do not remove)
migrations/
  auth/                # Better Auth SQL migrations (opt-in)
server/
  middleware/          # Platform Nitro middleware (e.g. Grok PWA)
scripts/               # Dev/build env wrapper, migrate, smoke tests
docs/
  architecture.docx    # Architecture & deployment notes
```

Entry: `src/routes/index.tsx` renders `@/components/bureau/app`.

## Local development

```bash
npm install
npm run dev          # Vite via scripts/with-app-env.mjs — 0.0.0.0:8080
```

Useful scripts (from `package.json`):

| Script | Purpose |
| --- | --- |
| `npm run build` | Production build + `db:migrate` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Node test runner for scripts + selected `src/lib` tests |
| `npm run lint` / `npm run format` | ESLint / Prettier |
| `npm run preview` | Preview the production build |

## Environment notes

- Do **not** commit a `.env` file. `.env` and `.env.*` are gitignored.
- On deploy, the platform injects `DATABASE_URL` and auth-related credentials when those features are enabled.
- Only `VITE_`-prefixed variables are exposed to the browser.

## Documentation

- [Architecture & deployment](docs/architecture.docx) — overview, request path, folders, auth/data, and hosting recommendations (keep Vercel by default).
