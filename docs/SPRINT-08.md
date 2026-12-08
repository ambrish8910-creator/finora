# Sprint 08 — Release quality and optimization (v0.8.0)

## Baseline and scope

Base: v0.7.0 (`d312bad`), including both Settings hotfixes. No change to the financial ledger schema or keys. This update is a release-quality candidate, not a verified production release.

### Data integrity

- Every ledger mutation validates the complete next ledger and attempts to persist before updating displayed records or showing a success notice. Quota/permission failures leave the previous ledger unchanged; the transaction editor retains submitted fields. No memory-only success state.
- Web Locks, where available on a secure origin, grant one editing tab. Other tabs are read-only for financial writes. Close the editing tab and reload to transfer editing access. Themes are not protected by the financial lock.
- Every write also compares the original raw ledger and legacy snapshots with current browser storage; external changes freeze the stale workspace. A storage event shows the warning immediately where delivered. This check also protects imports, restores and resets.
- Without Web Locks (or if lock acquisition throws), the snapshot comparison is best effort, not an atomic compare-and-set. Do not edit in multiple tabs or keep older app versions open. Even with Web Locks, non-cooperating clients (older versions, developer tools) can bypass the lock.
- A corrupted ledger is not silently overwritten. Explicit restore/reset is required if its snapshot can be read. If storage itself cannot be read, writes are rejected until access is restored and the page is reloaded.
- A read-only tab may export its displayed, potentially stale snapshot; reload after closing the writer before exporting the latest data. Backups remain unencrypted.

### UI and accessibility

- Additional narrow-layout constraints, touch targets, focus styles, scrollable table keyboard access and forced-colors handling.
- Existing keyboard command palette, skip link and native dialogs preserved. Unexpected render errors show a reload/recovery screen; no automatic storage clearing.
- These are targeted changes, not a complete accessibility conformance audit. Verify contrast, screen reader announcements, all focus order and zoom manually.

### PWA and offline

- `npm run build` generates `dist/sw.js` from the actual Vite output; content hash versions the static cache. Only static app-shell assets are precached. No ledger or backup data is cached by the worker.
- Manifest, PNG icons and standalone launch. Worker registers only in production builds. Serve at the origin root over HTTPS or localhost. After a successful first online visit, wait for worker control before testing offline.
- New workers wait for old tabs to close. Reopen Finora online after closing all tabs to get the updated build; do not manually clear site data to update. Browser storage eviction, private mode, browser restrictions and offline availability remain device-dependent.
- Browser-specific installation prompts vary. Lack of an install button in Firefox, for example, is not proof of a broken manifest. Installation is a separate manual check in a supporting browser (Edge/Chrome).

## Local release gates

1. Export a JSON backup using v0.7 before upgrading. Close all other Finora tabs. Overlay the update at the repository root; keep `.git` and `package-lock.json`. Run `npm install` to update the lockfile and install Playwright as a development-only dependency.
2. Run `npm run test` (67 tests expected), `npx tsc --noEmit`, `npm run build`, `npm audit`, `git diff --check`. Fix any unexpected failure before committing.
3. Run `npx playwright install chromium firefox webkit`, then `npm run test:e2e`. Do not run a server on port 4173 concurrently; the runner starts its own preview server. Seven scenarios across three browsers are configured (offline scenario Chromium only). A skipped offline test in Firefox/WebKit is intentional; other failures need investigation. HTML report: `npx playwright show-report`.
4. Manual browser acceptance below. Do not commit/tag until release gates pass. Browser installation may require network access and permissions. Full React compilation and browser testing were not possible in the implementation environment (npm registry DNS failed; Chromium local HTTP navigation blocked by administrator policy).

| Gate | Manual acceptance |
|---|---|
| A — responsive UI | At 1440, 768, 390 and 320px, visit all ten pages in both themes; no document-level horizontal overflow. Wide tables and charts may scroll inside their own containers. Verify long names and amounts wrap, dialogs fit and mobile actions remain reachable. |
| B — accessibility | Tab through the app; skip link moves focus to main. Focus indicator visible, arrows/Enter/Esc work in command palette, modal focus remains inside dialog, and focus returns on close. Test 200% zoom and a screen reader if available. |
| C — multi-tab | On the same origin, open two tabs. With Web Locks, the second is read-only. Save a synthetic transaction in the first; the other warns and rejects a conflicting save. Close the first, reload the second, verify latest records and ability to edit. Test import/reset protection with disposable demo data only. |
| D — PWA/offline | Stop dev server. Build, then `npm run preview`. Open the exact preview URL, typically http://localhost:4173. Use Edge DevTools Application > Service Workers to confirm active and controlling worker. Test offline reload, new demo transaction, persistence after refresh, then restore online. Check manifest and installation in Edge/Chrome; close installed app before returning to dev. |
| E — regression | With demo data, verify add/edit/delete, filters, wallet transfer, budget, goal contribution, subscription renewal, analytics, calendar, simulator, CSV import/export, JSON backup/reset/restore and all themes. |
| F — performance | Record Lighthouse mobile/desktop results against a production preview with demo data. Check actual JS/CSS gzip sizes, console errors and page usability. No performance score claimed until measured. |

## Validation completed during implementation

- 67/67 Node tests passed (60 previous, six storage guard tests, one offline-build generation test).
- Strict domain TypeScript and TypeScript source syntax checks passed. Full React TypeScript, Playwright type/runtime checks and actual Vite build remain local gates.
- Worker generator verified on a synthetic output folder; generated worker installation/offline reload could not be verified in the restricted browser environment.
- Known limitations: no encryption, cloud synchronization or bank access. Performance, accessibility and end-to-end browser verification are outstanding. Storage writes are synchronous and validate the full ledger, so large datasets may need later profiling.
