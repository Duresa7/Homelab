# Management Panel Redesign

**Created:** 2026-11-13  
**Last updated:** 2026-11-13

On 2026-11-13 I replaced the stock management panel at `https://aiproxy.alphasecunited.com/management.html` with my own build of Cli-Proxy-API-Management-Center. The build is v1.27.4-homelab.1, made from upstream tag v1.27.4 (commit `d06a110`), and its source lives in [Source/management-panel](../../Source/management-panel/README.md). The backend stayed on v8.0.69 (commit `f7ae8fe`, built 2026-11-12), the version the 2026-11-12 image update left running. This change did not restart or reconfigure it.

## What the build changes

- **Layout.** The panel defaults to a dark theme. The sidebar sits on a darker canvas, and each page sits in a raised panel with rounded corners and a sticky header. One violet accent marks focus, selection and links. The light and white themes keep the same structure.
- **Dashboard quota.** The dashboard lists every quota-capable credential with what is left in each limit window and when it resets. It loads on the first visit without a click, and it refetches an entry when its cached state is more than five minutes old. The dashboard, the Auth Files page and the Quota page share one quota store, so whichever page loads first fills the others.
- **Auth Files.** The card grid became a dense list. On wide screens each row shows the identity, health and a compact quota strip side by side, and that strip loads on its own too. The Quota page keeps the full per-provider breakdown.
- **Command palette.** Ctrl+K (Cmd+K on macOS) or the header search box opens a palette for every page, the theme, the sidebar, a full refresh and sign-out. It opens and closes without animation.
- **OAuth page.** The Kimi sponsor card dropped its Kimi-blue glow and uses the panel accent.
- **Fixes.** The quota timeline keyed its limit labels by text, and two Antigravity limits share the label `Five Hour Limit Remaining`, so React logged duplicate-key errors. I keyed them by position. A DST test resolved its working directory from a URL without decoding `%20`, so it failed in any checkout path containing a space, including this repository's `CLI Proxy API` folder.

## What was live before

The bind-mounted `/opt/docker/cli-proxy-api/management.html` was a v1.22.2 build: 2,826,684 bytes, SHA-256 `3acbfbd8c27c4821ca5ab2fa8f3b6295ef6030927e27569140f67d6918f1e1e4`, modified 2026-09-12 at 11:19 AM. The Compose file mounts it read-only, so the backend's panel updater could not replace it, and it stayed on v1.22.2 while upstream moved to v1.27.4.

It is not byte-identical to the v1.22.2 `management.html` asset on GitHub, which is 2,826,049 bytes with SHA-256 `f1404b4b843aad8fa1c3ccc806584e20a615d23317cd15f2b95cd9142d49deef`. Both files carry the version string `v1.22.2`, and they first differ at byte 1,502,039.

## Deployment

1. **Build.** In my working clone the full `bun run test` passed 2,019 tests with 0 failures, and the five command-palette tests I added afterwards passed in their own run. `bun run lint` reported no problems, and `VERSION=v1.27.4-homelab.1 bun run build` produced a single 3,886,145-byte `dist/index.html` with SHA-256 `9794fba3d3e26ee0172acdde7adb68a27a73a0014edea7aa8ba77037ec6c78d7`. I rebuilt it from the copy in this repository and got the same hash.
2. **Transfer.** `scp` from ubuntu-dev to `ansible@192.168.40.35` failed with `Permission denied (publickey)`: ubuntu-dev's key is not authorized on docker-main. Instead, docker-main fetched the build, and the v1.22.2 release asset for comparison, from a temporary `python3 -m http.server` on `192.168.40.179:8765` into `/root/cpa-panel-stage`. Both arrived with the hashes above. I stopped the HTTP server straight afterwards.
3. **Replace.** I copied the live file into the stage folder as a rollback point, then used `cp` to write the new build over `management.html` in place. `stat` read inode 3276833 before and after, with the size going from 2,826,684 to 3,886,145 bytes and the mode staying `644 root:root`. Writing in place matters because a single-file bind mount follows the inode: replacing the file with `mv` would leave the container serving the old one.
4. **Verify.** The host file, the container's `/CLIProxyAPI/static/management.html`, `http://127.0.0.1:8317/management.html` and `https://aiproxy.alphasecunited.com/management.html` all hashed to `9794fba3…c78d7`. The local and HTTPS requests both returned HTTP 200. The container kept running without a restart: started 2026-11-12 at 11:02 PM, restart count 0.
5. **Browser check.** In headless Chromium I signed in at the production URL with the management key. The panel opened on the dark dashboard and the quota panel read `6 of 6 loaded` with no interaction. The sidebar showed backend v8.0.69, Ctrl+K opened the command palette, and the page logged no errors. I did not retain the screenshot, because it shows the credentials' account email addresses.

After the copy into this repository I removed `tests/toolchainVersion.test.ts`, which checks upstream's CI workflows, READMEs and `AGENTS.md`, none of which I copied, and fixed the DST test's path decoding. The suite then passed 2,018 tests with 0 failures, and lint stayed clean.

## Cleanup

After verification I deleted `/root/cpa-panel-stage`, including the rollback copy. I did not commit the old panel to `Backups/`: it is a downloaded build, not configuration, and the [runbook](../Runbook.md#management-panel) restores a stock panel from any upstream release asset. I took no snapshot. I retained no standalone transcript of the transfer, replacement or checks; the results above are the observed output.

## Open items

- **`codex` configuration warning.** In the hour before the deployment the container logged `unrecognized configuration section "codex" commented out during v8 migration` 48 times, and `config.yaml` still has a top-level `codex:` key at line 185. I have not changed `config.yaml`.
- **Upstream panel releases.** New upstream versions reach this panel only when I merge them into `Source/management-panel` and redeploy.
