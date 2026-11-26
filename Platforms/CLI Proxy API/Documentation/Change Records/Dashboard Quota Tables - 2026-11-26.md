# Dashboard Quota Tables

**Created:** 2026-11-26  
**Last updated:** 2026-11-26

On 2026-11-26 I replaced the dashboard's quota list with one table per provider and made the layout mine to arrange. The panel went from v1.27.4-homelab.2 to v1.27.4-homelab.4. The backend was not touched.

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
- **Nicknames.** An account's nickname is its credential's **Note**, the field the Auth Files page already edits, saved on the server through `PATCH /v8/management/credentials/fields`. The nickname shows in bold with the email under it in the small mono style of the reset countdown. Because it lives on the server, it shows in every browser.

Card, row and column order, column names, hidden columns, balance switches and the Short names choice are saved in the browser under `cli-proxy-dashboard-quota-layout`, so they do not follow me to another browser or to the dev-server origin.

The code is `src/features/dashboard/quotaLayout.ts`, `src/stores/useQuotaLayoutStore.ts`, `src/features/dashboard/hooks/useDragReorder.ts`, and `QuotaOverview` and `QuotaProviderTable` under `src/features/dashboard/components/`. All seven locales carry the new strings. `tests/quotaLayout.test.ts` adds 10 tests for column order, moves, short names and balances.

## Deployment

`bun run verify` passed both times: 2030 tests, lint and the build. Each deploy followed the [runbook](../Runbook.md#management-panel): `scp` to `/root/cpa-panel-stage/` on docker-main, then `cp` over `/opt/docker/cli-proxy-api/management.html`.

| Build | SHA-256 | Bytes | Result |
|---|---|---|---|
| v1.27.4-homelab.3 | `45704ed8a2dab7a4e70a70dbf9820a98a05ec7bf0707f2f49ebea1553df4fbcf` | 3,922,423 | Live for a few minutes; it kept nicknames in the browser |
| v1.27.4-homelab.4 | `54caa794b939ea071002fa9748c665a6110facec9ac89f394bd998c71a0d9a21` | 3,922,797 | Current; nicknames come from the credential's Note |

Both times the file kept inode 3276833 with the new size, and the container's `/CLIProxyAPI/static/management.html` and the response from `https://aiproxy.alphasecunited.com/management.html` both hashed to the build. The homelab.2 file is saved as `/root/cpa-panel-stage/management.html.previous` (SHA-256 `5104afcb…f8e5b`).

## Nicknames I set

No credential had a note before this change. I set eight with the management key from my secret store and read them back from the auth files on docker-main:

| Provider | Notes |
|---|---|
| Claude | Alt, Main |
| Antigravity | Main, Alt, Blue |
| Codex | Alt, Main (Team), Personal (Plus) |
| Devin | none |

## Open items

- I have not signed in at the production URL to check the new dashboard myself. Once it loads and shows the nicknames, I delete `/root/cpa-panel-stage`, which still holds the homelab.2 copy for rollback.
- Card, row and column layout set on the preview dev server stays on that origin. I set it again on the production page.
