# Devin Dashboard Quota

**Created:** 2026-11-19  
**Last updated:** 2026-11-19

The dashboard's quota list showed "No usage windows. Open the full card" for the Devin credential, even though the Quota page had its daily and weekly limits. The quota fetch succeeded. The dashboard's compact summary, `summarizeQuota` in `src/features/quota/summary.ts`, had no case for Devin and returned no rows for it, and the empty-row path renders that link.

## Change

I added a `devin` case to the summary. Devin's quota data already carries `daily` and `weekly` windows with a remaining percent, a reset time and a period, so each window maps straight to a row: remaining percent clamped to 0–100, labelled `Daily limit` and `Weekly limit`, daily first. A window with neither a percent nor a reset time is dropped. Two tests in `tests/quotaAutoLoad.test.ts` cover the mapping and the dropped window.

`bun run verify` passed: 2020 tests, lint and the build.

## Deployment

I built `VERSION=v1.27.4-homelab.2`, SHA-256 `5104afcbaec78525afa00c5232f6ba8463e288a4201574e1cf23c44d144f8e5b`, 3,886,437 bytes. ubuntu-dev's key now reaches docker-main directly, so I copied the build with `scp` to `/root/cpa-panel-stage/` and overwrote `/opt/docker/cli-proxy-api/management.html` with `cp`. The file kept inode 3276833 and its size went from 3,886,145 to 3,886,437 bytes. The container's `/CLIProxyAPI/static/management.html` and the response from `https://aiproxy.alphasecunited.com/management.html` both hashed to the build's SHA-256. I then deleted `/root/cpa-panel-stage`.

I have not yet signed in to check the Devin row on the live dashboard. The previous build, v1.27.4-homelab.1, can be rebuilt from the commit before this change.
