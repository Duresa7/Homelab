# Dashboard Quota Tables

**Created:** 2026-11-26  
**Last updated:** 2026-11-26

On 2026-11-26 I replaced the dashboard's quota list with one table per provider and made the layout mine to arrange. The panel went from v1.27.4-homelab.2 to v1.27.4-homelab.5. The backend was not touched.

## Why

The old list put every credential in one column of rows, each with up to four small quota strips. Antigravity's window names ran past the strip width ("Claude and GPT mode…"), the numbers were small, and Antigravity's strips came back tightest-first, so the same window sat in a different column on each account. There was no way to choose the order, rename a window, hide one, or see a Codex credit balance without opening the Quota page.

## How I chose the layout

I built three throwaway variants against the live dashboard and a mock-data route: the old rows made larger with in-place editing, one table per provider, and large cards with a layout drawer. I picked the provider tables. The prototype is on the local branch `prototype/dashboard-quota-layout` (commit `cdfe1f67`), which I have not pushed. None of its code is in the build.

## What the dashboard does now

- **One card per provider.** Claude, Antigravity, Codex and Devin each get a card with a table: accounts are rows, quota windows are columns, and the window name is the column header. Cells show the percent left at 20 px, a 7 px bar and the reset countdown.
- **Stable Antigravity columns.** The dashboard keeps Antigravity's windows in the order its groups arrive instead of tightest first, so a column is the same window on every account. The Auth Files strip still sorts tightest first.
- **Short names.** Default column names are compact and use numerals: "Gemini 5-hour", "Claude/GPT weekly". A **Short names** switch above the cards brings back the full names ("Claude and GPT models · Weekly limit").
- **Arranging.** A grip moves each card up or down, each account row within its card, and each column left or right. Dragging works, and a focused grip also moves with the arrow keys. Column order applies to every account of that provider. Column headers rename (pencil or double-click) and hide (eye). Hidden columns become chips in the card header, and **Reset layout** clears a card's column and row changes.
- **Balances.** Codex cards have **Credit balance** and **Manual resets** switches and Claude cards have **Extra Usage**. Each adds a column.
- **Models.** Each card ends with the models its credentials serve, from the backend's `GET /v8/management/credentials/models?name=<auth file>`, the call behind the Models button on the Auth Files page. Models every account has are listed once, then each set of additions under the accounts that have it. Antigravity shows 8 models on every account, 5 more on Main and Alt (Claude Opus and Sonnet 5.5 and the Gemini 4 argon, carbon and neon models), and Blue's own Claude Opus 4.6 thinking and Sonnet 4.6. Clicking a model copies its name. The footer folds, and a card with more than 30 models (Devin lists 61) starts folded. The lists are fetched once per credential and kept for 10 minutes.
- **Nicknames.** An account's nickname is its credential's **Note**, the field the Auth Files page already edits, saved on the server through `PATCH /v8/management/credentials/fields`. The nickname shows in bold with the email under it in the small mono style of the reset countdown. Because it lives on the server, it shows in every browser.

Card, row and column order, column names, hidden columns, balance switches, the models footer's open or folded state and the Short names choice are saved in the browser under `cli-proxy-dashboard-quota-layout`, so they do not follow me to another browser or to the dev-server origin.

The code is `src/features/dashboard/quotaLayout.ts`, `src/stores/useQuotaLayoutStore.ts`, `src/features/dashboard/hooks/useDragReorder.ts`, `src/features/dashboard/hooks/useCredentialModels.ts`, and `QuotaOverview` and `QuotaProviderTable` under `src/features/dashboard/components/`. All seven locales carry the new strings. `tests/quotaLayout.test.ts` adds 14 tests for column order, moves, short names, balances and the model split.

## Deployment

`bun run verify` passed each time, with 2030 tests for homelab.3 and homelab.4 and 2034 for homelab.5, along with lint and the build. Each deploy followed the [runbook](../Runbook.md#management-panel): `scp` to `/root/cpa-panel-stage/` on docker-main, then `cp` over `/opt/docker/cli-proxy-api/management.html`.

| Build | SHA-256 | Bytes | Result |
|---|---|---|---|
| v1.27.4-homelab.3 | `45704ed8a2dab7a4e70a70dbf9820a98a05ec7bf0707f2f49ebea1553df4fbcf` | 3,922,423 | Live for a few minutes; it kept nicknames in the browser |
| v1.27.4-homelab.4 | `54caa794b939ea071002fa9748c665a6110facec9ac89f394bd998c71a0d9a21` | 3,922,797 | Nicknames come from the credential's Note |
| v1.27.4-homelab.5 | `d86a54da7f46ba6fc12814480fba5a0e11b982ae97f7b5591ccbee0f4070ad18` | 3,931,794 | Current; adds the models footer |

Each time the file kept inode 3276833 with the new size, and the container's `/CLIProxyAPI/static/management.html` and the response from `https://aiproxy.alphasecunited.com/management.html` both hashed to the build. The runbook's copy step keeps only the build just replaced, so `/root/cpa-panel-stage/management.html.previous` now holds homelab.4 (SHA-256 `54caa794…a0d9a21`) and homelab.2 is no longer kept on the host.

## Nicknames I set

No credential had a note before this change. I set eight with the management key from my secret store and read them back from the auth files on docker-main:

| Provider | Notes |
|---|---|
| Claude | Alt, Main |
| Antigravity | Main, Alt, Blue |
| Codex | Alt, Main (Team), Personal (Plus) |
| Devin | none |

## Open items

- I have not signed in at the production URL to check the new dashboard myself. Once it loads and shows the nicknames, I delete `/root/cpa-panel-stage`, which still holds the homelab.4 copy for rollback.
- Card, row and column layout set on the preview dev server stays on that origin. I set it again on the production page.
