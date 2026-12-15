# Internal Proxy Host Inventory

**Created:** 2026-07-22  
**Last updated:** 2026-12-15

On 2026-12-15 I moved hosts 10, 13, 26 and 31 back to `192.168.40.35`, changing only `forward_host`, when [CLI Proxy API](../../CLI%20Proxy%20API/Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md) and then [BookOrbit, Forgejo and Dockhand](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md) returned to docker-main; each kept its port, certificate 1, Force SSL, HTTP/2, WebSocket setting and advanced configuration on readback. On 2026-12-14 I also moved hosts 10 (`booklore`), 13 (`forgejo`), 26 (`aiproxy`) and 31 (`dockhand`) from `192.168.40.35` to `192.168.40.39` when I [moved those apps to docker-blue](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md), changing only `forward_host`; each host kept its port, certificate 1, Force SSL, HTTP/2, WebSocket setting and advanced configuration on readback. I deleted host 32, `appportal.alphasecunited.com`, when I deleted App Portal the same day. The API then listed 18 hosts, all on certificate 1, and `nginx -t` passed.

On 2026-12-14 I deleted host 36, `sure.alphasecunited.com`, host 28, `openwebui.alphasecunited.com`, and host 29, `mesh.alphasecunited.com`, when I [retired Sure, Open WebUI and MeshCentral](../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md). The API then listed 19 hosts, all on certificate 1, and `nginx -t` passed.

On 2026-12-09 I deleted host 37, `executor.alphasecunited.com`, host 38, `*.executor.apps.alphasecunited.com`, and certificate 2, which only host 38 used, when I [retired the self-hosted Executor](../../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md). NPM then held 22 proxy hosts, the rows below, and none forwarded to port 4400. I deleted their UniFi DNS records the same day: [Retired MCP Leftovers Cleanup](../../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).

On 2026-11-12 I deleted NetBird's host 1, `netbird.alphasecunited.com`, when I [retired NetBird](../../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md). The active host count is 28, the rows below, and the database holds 14 soft-deleted rows.

On 2026-11-11 I added hosts 39 to 42 and certificate 3 for the E2B Embed trial on `e2b-01`; on 2026-11-17 I deleted all four and the certificate when I retired E2B ([Retirement](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md)). The API then listed 24 hosts, the rows below.

On 2026-11-02 I added host 38, `*.executor.apps.alphasecunited.com`, for Executor 2's app pages, with its own certificate 2. The active host count is 25: the 24 rows below plus NetBird (ID 1). The database holds 38 rows, 13 of them soft-deleted. UniFi local DNS has no wildcard, so each app page has its own A record: [app page domain](../../../Archive/Platforms/Executor/Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md).

On 2026-11-01 I deleted Homarr's host 34, `dashboard.alphasecunited.com`, when I [retired Homarr](../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md). The active host count is 24: the 23 rows below plus NetBird (ID 1). The database holds 37 rows, 13 of them soft-deleted. UniFi holds 24 local A records pointing at `192.168.85.2`, one per live host.

On 2026-10-31 I replaced Executor 1's host 27, `mcp.alphasecunited.com`, with host 37, `executor.alphasecunited.com`, for Executor 2. The active host count stayed at 25: the 24 rows below plus NetBird (ID 1). On 2026-10-05 I added Sure as host 36. On 2026-09-27 I added Homarr as host 34, then retired WUD host 35. [WUD retirement](../../Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

Soft-deleted IDs: 11 termix, 12 dashboard, 14 portainer, 16 syncthing, 21 kasm, 23 kasm, 24 games, 25 wings, 27 mcp, 30 dockge, 33 weebarr, 34 dashboard (Homarr), 35 wud.

Every row uses certificate ID 1, Force SSL, HTTP/2, Block Common Exploits, and WebSocket support. HSTS remains disabled. NPM's `Public` access-list label means no NPM access list is assigned; it doesn't mean the name exists in public DNS or has WAN ingress.

| ID | Service name | Upstream | Scheme | Notes |
|---|---|---|---|---|
| 2 | `jellyfin.alphasecunited.com` | `192.168.40.42:8096` | HTTP | Jellyfin trusts `192.168.85.2` and advertises this HTTPS URL. |
| 3 | `seerr.alphasecunited.com` | `192.168.40.42:5055` | HTTP | WebSockets enabled. |
| 4 | `sonarr.alphasecunited.com` | `192.168.40.42:8989` | HTTP | Direct IP access remains available. |
| 5 | `radarr.alphasecunited.com` | `192.168.40.42:7878` | HTTP | Direct IP access remains available. |
| 6 | `prowlarr.alphasecunited.com` | `192.168.40.42:9696` | HTTP | Direct IP access remains available. |
| 7 | `qbittorrent.alphasecunited.com` | `192.168.40.42:8080` | HTTP | qBittorrent allows the NPM hostname, Arr hostname `gluetun`, and direct address `192.168.40.42` without disabling Host-header validation. |
| 8 | `semaphore.alphasecunited.com` | `192.168.40.36:3000` | HTTP | Semaphore advertises this HTTPS web host. |
| 9 | `immich.alphasecunited.com` | `192.168.40.35:2283` | HTTP | Request buffering is off; body limit is 50,000 MiB; proxy read, proxy send, and response-send timeouts are 600 seconds. |
| 10 | `booklore.alphasecunited.com` | `192.168.40.35:6060` | HTTP | BookOrbit replaced BookLore on 2026-09-28; it was on `docker-blue` from 2026-12-14 to 2026-12-15. |
| 13 | `forgejo.alphasecunited.com` | `192.168.40.35:3000` | HTTP | `ROOT_URL` uses HTTPS; SSH cloning is on `192.168.40.35:222` (`192.168.40.39:222` from 2026-12-14 to 2026-12-15) |
| 31 | `dockhand.alphasecunited.com` | `192.168.40.35:3003` | HTTP | Dockhand, proxy host 31. HTTPS login and Hawser WebSockets verified; buffering off, read/send timeouts 3,600 seconds. |
| 15 | `peanut.alphasecunited.com` | `192.168.73.2:8090` | HTTP | Existing application authentication remains in place. |
| 17 | `wazuh.alphasecunited.com` | `192.168.72.2:443` | HTTPS | NPM connects to Wazuh's existing HTTPS listener. |
| 18 | `grafana.alphasecunited.com` | `192.168.73.2:3000` | HTTP | Grafana's domain and root URL use the HTTPS name. |
| 19 | `prometheus.alphasecunited.com` | `192.168.73.2:9090` | HTTP | Prometheus starts with this HTTPS external URL. No added NPM authentication. |
| 20 | `splunk.alphasecunited.com` | `192.168.72.3:8000` | HTTPS | NPM connects to Splunk Web's existing HTTPS listener. HEC, syslog, and management ports remain direct backend services. |
| 22 | `ts3-manager.alphasecunited.com` | `192.168.80.118:9000` | HTTP | TS3 Manager keeps its existing application path; TeamSpeak voice, ServerQuery, file-transfer, and Playit ports remain outside NPM. |
| 26 | `aiproxy.alphasecunited.com` | `192.168.40.35:8317` | HTTP | CLI Proxy API. Request and response buffering and proxy caching are off; proxy read, proxy send, and response-send timeouts are 3,600 seconds. I repointed the upstream from `ubuntu-dev` to `docker-main` on 2026-08-19; five provider auth files and clients are loaded. |

NPM administration stays at `http://192.168.85.2:81` without a domain name.

The implementation and rollback record is [Internal HTTPS Service Onboarding - 2026-07-22](../Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md).

I replaced host 27 with host 37 on 2026-10-31: [Executor 2 Migration - 2026-10-31](../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md).

I added App Portal as proxy host 32 on 2026-09-19: [Internal HTTPS, ObiPC Enrollment and the First Self-Update - 2026-09-19](../../../Archive/Platforms/App%20Portal/Documentation/Change%20Records/Internal%20HTTPS,%20ObiPC%20Enrollment%20and%20the%20First%20Self-Update%20-%202026-09-19.md).

I added Open WebUI as proxy host 28 on 2026-09-05: [Open WebUI Internal HTTPS - 2026-09-05](../Documentation/Change%20Records/Open%20WebUI%20Internal%20HTTPS%20-%202026-09-05.md).

I repointed Grafana and Prometheus to `monitor-01` on 2026-07-26 and left Wazuh on `security-01`: [Monitoring Relocation to monitor-01 - 2026-07-26](../../Prometheus/Documentation/Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md).

I added WUD HTTPS for the [Homarr integrations](../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Media%20and%20Infrastructure%20Integrations%20-%202026-09-27.md).
