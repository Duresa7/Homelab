# Management Panel Source

**Created:** 2026-11-13  
**Last updated:** 2026-11-26

This is my fork of [Cli-Proxy-API-Management-Center](https://github.com/router-for-me/Cli-Proxy-API-Management-Center), the web panel CLI Proxy API serves at `/management.html`. It starts from upstream tag v1.27.4 (commit `d06a110`) and carries upstream's MIT licence in [LICENSE](LICENSE). What I changed and how I deployed it is in the [2026-11-13 change record](../../Documentation/Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md).

The stack is upstream's: React 19, TypeScript, Vite 8 with `vite-plugin-singlefile`, SCSS modules, zustand stores and react-i18next with seven locales. Bun 1.4.3 is pinned in `package.json`.

## What I left out of the copy

- `README.md` and `README_CN.md` (this file replaces them), `AGENTS.md`, `.github/` and `logo.jpg`. None of them are used by the build.
- `tests/toolchainVersion.test.ts`, which checked that those files name the pinned Bun release.

## Files I added

| File | Purpose |
|---|---|
| `src/features/quota/summary.ts` | Turns each provider's quota state into "percent left, resets at" rows |
| `src/features/quota/hooks/useQuotaAutoLoad.ts` | Loads quota on first sight and refetches entries older than five minutes |
| `src/features/quota/components/QuotaWindows.tsx` | The compact quota strip the dashboard and Auth Files rows share |
| `src/features/dashboard/components/QuotaOverview.tsx` | The dashboard quota section: loads quota and builds one table per provider |
| `src/features/dashboard/components/QuotaProviderTable.tsx` | One provider's quota card: reorderable rows and columns, column rename and hide, balance columns, nicknames from the credential's Note, and the models footer |
| `src/features/dashboard/quotaLayout.ts` | Column rows in provider order, short default names, order helpers, balance cells, and the shared and per-account model split |
| `src/features/dashboard/hooks/useCredentialModels.ts` | Each credential's model list from `/credentials/models`, cached for 10 minutes and shared by every card |
| `src/features/dashboard/hooks/useDragReorder.ts` | Drag and arrow-key reordering shared by cards, rows and columns |
| `src/stores/useQuotaLayoutStore.ts` | The dashboard layout, saved in the browser under `cli-proxy-dashboard-quota-layout` |
| `src/features/authFiles/components/AuthFileQuotaStrip.tsx` | The quota strip inside an Auth Files row |
| `src/components/layout/CommandPalette.tsx`, `commandScore.ts` | The Ctrl+K palette and its ranking |
| `src/components/layout/BrandMark.tsx` | The sidebar mark and favicon shape |
| `vite.preview.config.ts` | A dev server that talks to the live backend |
| `tests/quotaAutoLoad.test.ts`, `tests/commandScore.test.ts`, `tests/quotaLayout.test.ts` | Tests for the quota summary, auto-load selection, palette ranking and dashboard layout |

Most of the visual change is in `src/styles/themes.scss` and `src/styles/layout.scss`.

## Build

```sh
cd "Platforms/CLI Proxy API/Source/management-panel"
bun install --frozen-lockfile
bun run test
bun run lint
VERSION=v1.27.4-homelab.5 bun run build
sha256sum dist/index.html
```

The build writes one self-contained `dist/index.html`, which is what docker-main serves as `management.html`. I raise the suffix (`-homelab.2` and so on) for each build I deploy, and the panel shows that string on its Management Center Info page. `node_modules/` and `dist/` are ignored by this folder's `.gitignore`. Deployment and rollback steps are in the [runbook](../../Documentation/Runbook.md#management-panel).

## Preview against the live backend

`vite.preview.config.ts` serves the panel on `0.0.0.0:5173` and proxies `/v0`, `/v1`, `/v1beta` and `/v8` to `CPA_TARGET`, which defaults to `http://192.168.40.35:8317`. If a request carries `Bearer <CPA_PREVIEW_TOKEN>`, the proxy swaps in `CPA_MGMT_KEY` on the way out, so I sign in to the preview with a throwaway token and the real key never reaches the browser. I inject `CPA_MGMT_KEY` from my secret store when the process starts, never by typing it into the command:

```sh
CPA_PREVIEW_TOKEN=preview-<YOUR_RANDOM_STRING> bunx vite --config vite.preview.config.ts
```

The preview listens on every interface, so I stop it as soon as I am done.

## Taking a new upstream release

I clone upstream, diff the v1.27.4 tag against the new tag, and apply that diff here, resolving conflicts in favour of my layout and quota files. Then I run the tests and lint, raise the version suffix and redeploy.
