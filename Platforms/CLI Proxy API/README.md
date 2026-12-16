# CLI Proxy API

**Created:** 2026-08-10  
**Last updated:** 2026-12-16

I run CLI Proxy API as a Docker Compose service on `docker-main`. It spent 2026-12-14 to 2026-12-15 on `docker-blue` while Grey was going to leave Proxmox, and came back when I called that off ([Move Back to docker-main](Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md)); it had moved to `docker-main` from `ubuntu-dev` on 2026-08-19, after its earlier move from `debian-dev` on 2026-08-13. It is available to internal clients at `https://aiproxy.alphasecunited.com`; UniFi resolves that name to Nginx Proxy Manager, and NPM forwards the request to the service's main HTTP listener.

## Current State

| Item | Current value |
|---|---|
| Deployment status | Container running; internal HTTP redirect, HTTPS route, certificate, management page, and authenticated API path verified |
| Compute | Galaxy LXC 110 `docker-main` on `grey-server`; `192.168.40.35` on Personal-A, again since 2026-12-15 |
| Live Compose path | `/opt/docker/cli-proxy-api` |
| Container | `cli-proxy-api` |
| Image | `cliproxyapi-custom:v8.1.23-homelab.3` since 2:01 PM EST on 2026-12-15: CLIProxyAPI v8.1.23 with my panel and routing changes, built on `docker-main` from my private `CLIProxyAPI-Custom` repository after the service came back from `docker-blue`. `homelab.2`, live from 2026-12-12 and the image that went to `docker-blue` and back with `docker save` and `docker load`, is still on `docker-main` for rollback. The build tree is at `/opt/src/cliproxyapi-custom` on `docker-main`. Dockhand does not manage the stack, and the label `dockhand.update: "false"` keeps its 3:00 AM updates off the container |
| Restart policy | `unless-stopped` |
| Main listener | HTTP on TCP 8317 |
| Internal URL | `https://aiproxy.alphasecunited.com` |
| Management page | `https://aiproxy.alphasecunited.com/management.html` |
| Management panel | My v1.27.4-homelab build, compiled into the image since 2026-12-12; its source lives in the same private repository |
| Direct fallback | `http://192.168.40.35:8317` |
| Provider state | 11 files and one subdirectory under `auths/` on 2026-11-13; the service reported six clients from six auth entries on 2026-11-18 |

## Request Path

Internal DNS maps `aiproxy.alphasecunited.com` to NPM at `192.168.85.2`. NPM proxy host ID 26 terminates the wildcard certificate and forwards plain HTTP to `192.168.40.35:8317`. NPM and `docker-main` are both in `AlphaSec-Core`, so UniFi's `Allow Core to Core` admits that path. The dedicated `Allow NPM to docker-main CLI Proxy API` policy that once admitted it is no longer in the live list.

The name has no public A record and I added no WAN ingress. HTTP redirects to HTTPS and the HTTPS endpoint returns `200`. NPM's wildcard certificate renews itself; on 2026-09-24 it read `notAfter` 2026-12-08 03:03:22 GMT.

## Runtime Files

The live project bind-mounts these paths:

- `config.yaml` supplies the server configuration and contains secret-bearing fields, so I keep it out of this repository and at mode `0600`.
- `auths/` holds live credential state.
- `logs/` holds application logs.
- `plugins/` holds optional plugins.

Compose publishes TCP 8317 plus callback listeners 1455, 8085, 11451, 51121, and 54545. NPM forwards only TCP 8317. The API rejects an unauthenticated `/v1/models` request with `401`; the management page is enabled and its privileged operations require the configured management key.

## Records

- [Configuration reference](Configuration/README.md)
- [Operations runbook](Documentation/Runbook.md)
- [Platform backlog](Documentation/TODO.md)
- [Dashboard quota tables](Documentation/Change%20Records/Dashboard%20Quota%20Tables%20-%202026-11-26.md)
- [Devin dashboard quota](Documentation/Change%20Records/Devin%20Dashboard%20Quota%20-%202026-11-19.md)
- [Management panel redesign](Documentation/Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md)
- [Image update 2026-11-18](Documentation/Change%20Records/Image%20Update%20-%202026-11-18.md)
- [Internal HTTPS change record](Documentation/Change%20Records/Internal%20HTTPS%20-%202026-08-10.md)
- [Move back to docker-main](Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md)
- [Move to docker-blue](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md)
- [Relocation to docker-main](Documentation/Change%20Records/Relocation%20to%20docker-main%20-%202026-08-19.md)
- [NPM proxy-host inventory](../Nginx%20Proxy%20Manager/Configuration/internal-proxy-hosts.md)
- [UniFi local DNS inventory](../../Infrastructure/Network/UniFi/Configuration/local-dns.md)
- [UniFi firewall inventory](../../Infrastructure/Network/UniFi/Configuration/firewall.md)

The [2026-09-13 image update](../../Operations/Maintenance/Container%20Image%20Updates%20-%202026-09-13.md) passed local and HTTPS checks; an authenticated model request returned HTTP 200 with 32 models.

The [2026-10-28 update](Documentation/Change%20Records/Image%20Update%20-%202026-10-28.md) moved v8.0.45 to v8.0.46 and passed local and internal HTTPS checks.

On 2026-11-13 I replaced the stock v1.22.2 panel with my [v1.27.4-homelab.1 build](Documentation/Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md). It defaults to a dark theme, loads quota on the dashboard and Auth Files pages without a click, and adds a Ctrl+K command palette. Signed in at the production URL, it loaded quota for all six credentials.

The [2026-11-18 update](Documentation/Change%20Records/Image%20Update%20-%202026-11-18.md) moved v8.0.77, which Dockhand had applied at 3:00 AM that day, to v8.0.78. Local, internal HTTPS and authenticated checks passed, with 52 models listed.

On 2026-11-19 I deployed [v1.27.4-homelab.2](Documentation/Change%20Records/Devin%20Dashboard%20Quota%20-%202026-11-19.md), which shows Devin's daily and weekly limits on the dashboard instead of "No usage windows".

On 2026-11-26 I deployed [v1.27.4-homelab.4](Documentation/Change%20Records/Dashboard%20Quota%20Tables%20-%202026-11-26.md). The dashboard quota is now one table per provider, with cards, rows and columns I can reorder, renamable and hideable columns, optional Codex and Claude balance columns, and account nicknames taken from each credential's Note. Later the same day v1.27.4-homelab.5 added a models list under each card, showing the models every account serves and what particular accounts add.
