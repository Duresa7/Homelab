# Nginx Proxy Manager

**Created:** 2026-07-11  
**Last updated:** 2026-12-15

Nginx Proxy Manager (NPM) is my internal HTTPS front door. It runs on the `docker-network` LXC and serves every internal `*.alphasecunited.com` name with one Let's Encrypt DNS-01 wildcard certificate. It has no public DNS and no WAN ingress. Public traffic goes through Caddy on `edge-01` instead; see [Access Paths](../../Architecture/Access-Paths.md).

- 2026-09-27: I retired WUD proxy host 35 and verified the other 24 hosts remained. [Retirement](../Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Current State

Read back on 2026-09-24 unless a row says otherwise.

| Item | Current value |
|---|---|
| Compute | Galaxy CT 107 `docker-network`, Debian 13, `192.168.85.2`, VLAN 85 |
| NPM release | 2.15.1, pinned by tag and excluded from Dockhand updates since 2026-09-25 |
| Live path | `/opt/docker/nginx-proxy-manager` |
| Container | `nginx-proxy-manager`, healthy |
| Guest bindings | TCP 80, 81 and 443 |
| Docker network | External `proxy`, `172.31.85.0/24`; NPM fixed at `172.31.85.10` |
| Persistent data | `data/` and `letsencrypt/` bind mounts |
| Proxy hosts | 22 live, all applications, after I deleted Executor's hosts 37 and 38 on 2026-12-09 ([Executor retirement](../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md)), the four E2B hosts 39 to 42 on 2026-11-17, and after I deleted NetBird's host 1 on 2026-11-12 ([NetBird retirement](../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md)); the list is in the [proxy-host inventory](Configuration/internal-proxy-hosts.md) |
| Shared certificate | Certificate 1, `*.alphasecunited.com` and `alphasecunited.com`; the API read `expires_on` 2027-02-06 07:45 UTC on 2026-11-11, after an automatic renewal through Cloudflare DNS-01 |
| Shared TLS policy | Every live host uses Force SSL and HTTP/2 with HSTS off, and certificate 1 |
| Local DNS | 22 UniFi A records point at `192.168.85.2`, one per live host, since I deleted Executor's `executor` and `book-digest.executor.apps` records on 2026-12-09 ([Retired MCP Leftovers Cleanup](../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md)). The list is in the [local DNS inventory](../../Infrastructure/Network/UniFi/Configuration/local-dns.md) |
| Administrator UI | `http://192.168.85.2:81`, no domain name |


## Changes

- 2026-12-15: I moved proxy hosts 10, 13, 26 and 31 back to `192.168.40.35` when BookOrbit, Forgejo, CLI Proxy API and Dockhand returned to `docker-main`. [docker-blue Apps Moved Back to docker-main](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md).
- 2026-12-14: I moved proxy hosts 10, 13, 26 and 31 to `192.168.40.39` when I moved BookOrbit, Forgejo, CLI Proxy API and Dockhand to `docker-blue`, and deleted host 32 (`appportal`) when I deleted App Portal. NPM then held 18 proxy hosts and `nginx -t` passed. [docker-main Apps Moved to docker-blue](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
- 2026-12-14: I deleted proxy hosts 36 (`sure`), 28 (`openwebui`) and 29 (`mesh`) through the API when I retired Sure, Open WebUI and MeshCentral. NPM then held 19 proxy hosts, all on certificate 1, and `nginx -t` passed. [App Retirements](../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md).
- 2026-12-09: I deleted proxy hosts 37 (`executor.alphasecunited.com`) and 38 (`*.executor.apps.alphasecunited.com`) and certificate 2, which only host 38 used, through the API when I retired the self-hosted Executor. Certificate 1 is shared and stays. NPM then held 22 proxy hosts, none forwarding to port 4400, and `https://sure.alphasecunited.com/` still answered through NPM. [Retirement and Move to Executor Cloud](../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md).
- 2026-11-17: I deleted proxy hosts 39 to 42 (`e2b`, `api.e2b`, `sandbox.e2b` and `desktop.e2b.alphasecunited.com`) and certificate 3, which only they used, when I retired E2B. `nginx -t` passed and 24 hosts remain; certificates 1 and 2 are untouched. [Retirement](../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).
- 2026-11-11: I added proxy host 42, `desktop.e2b.alphasecunited.com` to `192.168.80.30:3002` with certificate 3, a viewer for E2B Desktop sandboxes whose advanced configuration sets the sandbox routing headers from the URL path. An unquoted `{15,40}` in its regex failed `nginx -t` (`pcre2_compile() failed: missing closing parenthesis`); NPM took only host 42 offline and the others kept answering. After the fix, noVNC and its WebSocket (`101`) answered through it. [Extra Templates and Disk Growth](../../Archive/Platforms/E2B/Documentation/Change%20Records/Extra%20Templates%20and%20Disk%20Growth%20-%202026-11-11.md).

- 2026-11-11: I added proxy hosts 39 `e2b.alphasecunited.com`, 40 `api.e2b.alphasecunited.com` and 41 `sandbox.e2b.alphasecunited.com`, all to `192.168.80.30` (ports 3001, 3000 and 3002) for the E2B Embed trial, with a new Let's Encrypt DNS-01 certificate 3 for `*.e2b.alphasecunited.com` and `e2b.alphasecunited.com` through the API. The certificate request failed with `data/meta must NOT have additional properties` until I dropped `letsencrypt_agree` from the meta. `/health` through host 40 returned `200`, host 39 `200` with `http://` answering `301`, and a sandbox port and a 70-second stream passed through host 41. [Embed Trial Deployment](../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).

- 2026-11-02: I gave proxy host 37, `executor.alphasecunited.com`, its own `location /` in the advanced configuration. It removes `Accept-Encoding` and uses `sub_filter` to insert a `URL.parse` polyfill at the top of Executor's HTML, because iPadOS 17 browsers lack that function and Executor's sign-in page crashed on them. Readback reported nginx online with no error. [Safari 17 URL.parse polyfill](../../Archive/Platforms/Executor/Documentation/Change%20Records/Safari%2017%20URL.parse%20Polyfill%20-%202026-11-02.md).

- 2026-11-02: I added proxy host 38, `*.executor.apps.alphasecunited.com` to `192.168.40.39:4400`, with host 37's settings and a new DNS-01 certificate 2 for that wildcard, so Executor 2 app pages have an HTTPS address. Readback reported nginx online with no error, and the page presented certificate 2. [App page domain](../../Archive/Platforms/Executor/Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md).

- 2026-11-01: I deleted Homarr's proxy host 34, `dashboard.alphasecunited.com`, when I retired Homarr. `nginx -t` passed, 24 hosts remain live, and all 24 answered over HTTPS without a gateway error. [Retirement](../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md).

- 2026-10-05: I added Sure as proxy host 36 at `sure.alphasecunited.com`, HTTP backend `192.168.40.35:3005`; readback reported nginx online and 25 live hosts. [Deployment](../../Archive/Platforms/Sure/Documentation/Change%20Records/Deployment%20-%202026-10-05.md).

- 2026-09-27: I added WUD HTTPS as proxy host 35 for the [Homarr integration](../../Archive/Platforms/Homarr/Documentation/Change%20Records/Media%20and%20Infrastructure%20Integrations%20-%202026-09-27.md).

- 2026-09-27: I added Homarr as proxy host 34 at `dashboard.alphasecunited.com`, HTTP backend `192.168.40.35:7575`, and verified all 24 HTTPS hosts. [Deployment](../../Archive/Platforms/Homarr/Documentation/Change%20Records/Deployment%20-%202026-09-27.md).

- 2026-09-26: I removed dashboard proxy host 12, its DNS record, and TCP 3001 from the backend policy. [Retirement](../../Archive/Platforms/Homelab%20Dashboard/Documentation/Change%20Records/Retirement%20-%202026-09-26.md).

- 2026-09-25: a scheduled Dockhand update stopped NPM and could not restart it. Everything behind `192.168.85.2` was down from 3:00 AM to 6:12 AM. I pinned the image to 2.15.1 and set `dockhand.update: "false"`. [Incident](../../Security/Incidents/Nginx%20Proxy%20Manager/Scheduled%20Update%20Stranded%20the%20Proxy%20-%202026-09-25.md).
- 2026-09-21 to 2026-09-24: Weebarr proxy host 33 was added on 2026-09-21 and was soft-deleted by 2026-09-24. [Archived Weebarr record](../../Archive/Platforms/Weebarr/README.md).
- 2026-09-19: proxy host 32, `appportal.alphasecunited.com`, forwards to `192.168.40.35:3004`. The UniFi policy `Allow NPM to docker-main web UIs` needed TCP 3004 first. [Record](../../Archive/Platforms/App%20Portal/Documentation/Change%20Records/Internal%20HTTPS,%20ObiPC%20Enrollment%20and%20the%20First%20Self-Update%20-%202026-09-19.md).
- 2026-09-16: removed Portainer proxy host 14.
- 2026-09-15: replaced Dockge host 30 with Dockhand host 31 (`192.168.40.35:3003`, WebSockets on). [Record](../Dockhand/Documentation/Change%20Records/Dockge%20Replacement%20-%202026-09-15.md).
- 2026-09-13: proxy host 29, `mesh.alphasecunited.com`, forwards over HTTPS to MeshCentral at `192.168.40.39:443`. It was the first host with an HTTPS backend. [Record](../../Archive/Platforms/MeshCentral/Documentation/Change%20Records/Internal%20HTTPS%20Through%20Nginx%20Proxy%20Manager%20-%202026-09-13.md).
- 2026-09-12: retired proxy hosts 24 (`games`) and 25 (`wings`) with the game-01 retirement.

## Records

- [Deployment record (2026-07-10)](Documentation/Deployment.md)
- [Operations runbook](Documentation/Runbook.md)
- [Troubleshooting index](Documentation/Troubleshooting/README.md)
- [Platform backlog](Documentation/TODO.md)
- [Configuration reference](Configuration/README.md)
- [Internal proxy-host inventory](Configuration/internal-proxy-hosts.md)
- [Internal HTTPS service onboarding (2026-07-22)](Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md)
- [TS3 Manager internal HTTPS (2026-07-28)](Documentation/Change%20Records/TS3%20Manager%20Internal%20HTTPS%20-%202026-07-28.md)
- [Error log cleanup (2026-08-19)](Documentation/Change%20Records/Error%20Log%20Cleanup%20-%202026-08-19.md)
- [Open WebUI internal HTTPS (2026-09-05)](Documentation/Change%20Records/Open%20WebUI%20Internal%20HTTPS%20-%202026-09-05.md)
- [CLI Proxy API internal HTTPS (2026-08-10)](../CLI%20Proxy%20API/Documentation/Change%20Records/Internal%20HTTPS%20-%202026-08-10.md)
- [CLI Proxy API relocation to docker-main (2026-08-19)](../CLI%20Proxy%20API/Documentation/Change%20Records/Relocation%20to%20docker-main%20-%202026-08-19.md)
- [NetBird and NPM operational follow-ups and hardening descope (2026-07-12)](../../Archive/Platforms/Netbird/Documentation/Change%20Records/NPM%20Operational%20Follow-ups%20and%20Hardening%20Descope%20-%202026-07-12.md)
- [NetBird platform, retired 2026-11-12](../../Archive/Platforms/Netbird/README.md)

## Network Boundaries

- TCP 80, 81 and 443 bind on `192.168.85.2`. No WAN ingress points at the guest.
- UniFi permits NPM only to each backend's listed web ports. On 2026-09-24, 13 policies named NPM: ten from NPM to a backend, three from clients (two Hawser agents and HQ-WS001) to NPM on 443.
- NPM's `Public` access-list label means no NPM access list is assigned. It does not mean public DNS or an Internet path.
