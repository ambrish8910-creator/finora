# Deployment checklist

1. Review tracked files for credentials, personal records and backup exports. Decide on a license before granting reuse rights. Capture screenshots using synthetic data only.
2. Create an empty GitHub repository and push main and tags. Confirm CI passes.
3. Import the repository in Vercel. Select Vite, Node.js 22.x, install command `npm ci`, build command `npm run build`, output `dist`. No environment variables are required. Deploy at the root of its HTTPS origin.
4. Verify dashboard and all ten routes, transaction persistence, theme, CSV/JSON backup, service worker activation, installability and offline reload on the deployed origin. Use synthetic data. Localhost records do not automatically transfer.
5. Repeat desktop/mobile Lighthouse audits. Document mobile TBT and any browser-specific limitations. Check `sw.js` is served as JavaScript, not HTML.
6. Add verified live URL and screenshots to README. Update package and lockfile version to 1.0.0, rerun checks, commit, tag and publish a GitHub release only after acceptance.

Known baseline limitations: offline E2E only in Chromium; actual mobile devices and Safari not verified; mobile TBT 300 ms; no cloud sync; fallback multi-tab detection is not atomic. CI and production deployment are pending until run externally.
