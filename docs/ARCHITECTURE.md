# Architecture

Finora is a static single-page application. React components render the workspace; hash navigation in `src/app/routes.ts` selects the active view. `src/app/store.tsx` coordinates shared state and persistence. `src/storage.ts` guards writes against stale snapshots and storage failures. Web Locks provide exclusive editing where available; fallback conflict detection is not atomic.

`src/features/` contains feature views; `src/components/` contains shared presentation. Domain modules (`finance`, `analytics`, `planning`, `recurring`, `insights`, `forecast`, `data`, `preferences`) isolate calculations and validation. Monetary values use integer paise. Transfers do not count as income or expenses; goal contributions and subscription renewal actions are tracking-only.

Vite builds static assets into `dist/`. `scripts/build-offline.mjs` generates a content-versioned service worker from `scripts/sw.template.js`. `src/pwa.ts` registers it in production. Only the public app shell is cached; financial records remain in LocalStorage. The app uses hash routes, so no server-side route rewrite is necessary.

Unit tests live in `tests/`; Playwright scenarios live in `e2e/`. No backend, external database or authentication is part of the release scope.
