# Finora

Your money, in focus. Local-first personal finance portfolio application.

## Run locally

Use Node.js 22.12+ (22 LTS recommended) and npm. In this directory:

```bash
npm install
npm run dev
```

Open the localhost URL Vite prints (normally http://localhost:5173). Run `npm test` for domain tests, `npm run typecheck` for TypeScript and `npm run build` for the production bundle. `npm run preview` previews the built bundle.

The initial version includes demo data, an overview, transaction management, monthly filtering, simple charts and theme switching. It is not linked to banks. Browser data is local and can be lost if storage is cleared. Do not enter sensitive account details. Theme preference is not persisted yet. See `docs/PRODUCT.md` for release scope.

## Validation status at handoff

Domain tests and standalone domain TypeScript checking were run in the authoring environment. Dependency installation was blocked by registry connectivity, so full React typechecking, Vite build and browser testing remain pending. No lockfile has been generated yet; commit the generated package-lock.json after installation and review. No deployment or git commit has been performed.
