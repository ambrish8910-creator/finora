# Sprint 08 hotfix — offline and keyboard focus

Baseline: uploaded v0.8.0 development source and both Playwright failure traces. No new dependencies or ledger changes.

- FINORA-008-001: Chromium trace shows cached HTML returned during offline reload but JS/CSS network fallbacks fail. Online document asset requests carry Origin; precache requests do not; responses carry Vary: Origin. The worker now uses exact, same-origin, build-generated public static URLs with ignoreVary, never a general cache override. The worker version changes automatically when rebuilt.
- FINORA-008-002: WebKit did not focus the existing anchor on first Tab. The skip control is now a native button with explicit tabindex=0 (action moves focus rather than changing the hash). The test waits for the mounted app and still requires a real first Tab, visible focused control, Enter, main focus and unchanged route. WebKit behavior has not been reverified; exact cause not proven.
- Offline browser test continues requiring reload and persistence, additionally checks offline banner and loaded CSS, restores network in finally. Two mock-worker regression tests cover Vary mismatch and allowlist isolation; they are not browser tests.

## Local gates

1. Overlay hotfix at repository root. No npm install needed. Close existing preview tabs/server; keep financial backup and don't clear site storage.
2. Run `npm run test` (69 expected), `npx tsc --noEmit`, `npm run build`.
3. Run `npx playwright test --project=chromium --grep "offline reload"` and `npx playwright test --project=webkit --grep "keyboard command palette"`.
4. Run `npm run test:e2e` (19 passed and 2 intentional offline skips expected), then `npm audit` and `git diff --check`. Do not commit until other Sprint 08 acceptance gates complete.

Implementation environment: npm registry unavailable and Chromium navigation restricted by administrator policy. Full React build and real browser validation are local gates. No claim of Safari/Firefox offline support from this patch.
