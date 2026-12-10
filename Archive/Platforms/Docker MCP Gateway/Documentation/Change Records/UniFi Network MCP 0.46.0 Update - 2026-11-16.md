# UniFi Network MCP 0.46.0 Update

**Created:** 2026-11-16  
**Last updated:** 2026-11-16

## Change

I updated `mcp-unifi-network` on `docker-blue` from UniFi Network MCP 0.29.3 to 0.46.0, the newest `network/` release in [sirkirby/unifi-mcp](https://github.com/sirkirby/unifi-mcp/releases). The server had fallen about 55 Network releases behind. The gateway stays on its 0.43.3 digest, and controller settings, credentials and the Compose file are unchanged.

`Dockerfile.unifi-network` now starts from `ghcr.io/sirkirby/unifi-network-mcp:0.46.0@sha256:77b4b84fa7968fd50a303eb2c2581424cb97dcf894ee9955ac9db0288af6d691`. mcp-proxy 0.12.0 and MCP SDK 1.29.1 in `/opt/mcp-proxy` are unchanged.

## Full-Access Overlay

Upstream still injects `confirm=true` in bypass mode only when `confirm` is absent from the handler arguments, so FastMCP's materialized `confirm=false` still blocks a no-confirm mutation. The overlay is still needed. The surrounding code changed: the wrapper now uses a cached `func_sig`, sets `mode = None` first, and skips preview tokens in bypass mode. The 0.29.3 patch no longer matched, so I replaced it with [`unifi-network-mcp-0.46.0-full-access.py`](../../Configuration/patches/unifi-network-mcp-0.46.0-full-access.py). It makes the same single change and still fails the build unless the upstream block matches exactly once.

## Release Notes Checked

- 0.32.2 ([GHSA-9897-5v79-gfvc](https://github.com/sirkirby/unifi-mcp/security/advisories/GHSA-9897-5v79-gfvc)) stopped loading `.env` and working-directory YAML on startup. This setup passes everything through Compose `env_file` and `environment`, which still work.
- 0.32.4 redacts controller credentials and restricts the server's own HTTP exposure. This setup runs the server over stdio behind mcp-proxy, so it is unaffected.
- 0.34.0 requires canonical MAC arguments in tool calls.
- `UNIFI_POLICY_NETWORK_CREATE`, `_UPDATE` and `_DELETE` and `UNIFI_NETWORK_TOOL_PERMISSION_MODE` keep their meaning; `unifi_core.policy_gate` builds the names dynamically. The new `UNIFI_NETWORK_READ_ONLY` and `UNIFI_READ_ONLY` default to off, and neither is set.

## Steps

1. I confirmed through Executor's SSH app (`docker_blue` profile) that the running image reported 0.29.3 and that the live Compose file, Dockerfile and patch matched the repository hashes.
2. I tagged the running image as `homelab/unifi-network-mcp:0.29.3-rollback` on `docker-blue`.
3. I installed the new Dockerfile and patch in `/opt/docker/mcp-gateway`, removed the 0.29.3 patch there, validated Compose, and ran `docker compose build --no-cache unifi-network`. The first build attempt failed before building anything because my staging step had copied the old Dockerfile over the new one. I re-staged it, checked its hash, and the build succeeded.
4. The built image reported 0.46.0, mcp-proxy 0.12.0 and the patched bypass condition.
5. I ran `docker compose up -d --wait unifi-network gateway`. Only `mcp-unifi-network` was recreated.
6. After verification I pushed the image to Forgejo from `docker-blue`, because the host has no stored registry login. I used the `Forgejo Registry Publisher - Dockhand Images` credential from my password manager. The token went to the host as a mode-0600 file over my own SSH session, so it never appeared in a command string. A throwaway `DOCKER_CONFIG` directory held the login. The push returned `sha256:835eeea295cbfec0f7c0354ff96286dc43a5fa79e7ea5a0ff8f6d36e9407e7ec`, the manifest list from the local build. I then logged out, shredded the token file and removed the temporary config.

## Verification

- Both containers reported healthy. The UniFi log showed one successful global controller connection. Its only warning was the existing notice that TLS verification is off.
- The gateway `/health` returned HTTP 200, an unauthenticated MCP request returned HTTP 401, and the UniFi service publishes no host port.
- Through Executor's `unifi` app: system information returned `Ahsoka Gateway` on Network 11.0.102, the network list returned 23 networks, the Integration API returned 35 DPI categories, and the DNS list returned 34 records.
- With no `confirm` argument, I created `executor-full-access-probe.alphasecunited.com` as an A record to `192.0.2.1`, read it back by its ID, deleted it, and read the list back at 34 records with the probe absent.
- The Executor tool index lists the new 0.46.0 categories, `incident_evidence` and `nat`.

## Open State

- The rollback tag `homelab/unifi-network-mcp:0.29.3-rollback` stays on `docker-blue` until 0.46.0 has run cleanly for a while. To roll back, retag it as `forgejo.alphasecunited.com/homelab-images/unifi-network-mcp:stable` and run `docker compose up -d --wait unifi-network`.
- Tool calls that pass MAC addresses must use the canonical format from 0.34.0.
