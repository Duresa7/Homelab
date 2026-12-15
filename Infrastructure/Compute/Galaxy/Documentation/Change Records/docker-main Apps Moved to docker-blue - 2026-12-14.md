# docker-main Apps Moved to docker-blue - 2026-12-14

**Created:** 2026-12-14  
**Last updated:** 2026-12-14

**Date:** 2026-12-14  
**Status:** Complete

I moved BookOrbit, Forgejo, CLI Proxy API and Dockhand from CT 110 `docker-main` on `grey-server` to CT 108 `docker-blue` on `red-server`, and deleted App Portal. Grey is going to lose Proxmox and become a bare-metal Ubuntu workstation ([plan](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md)), and anything still on `docker-main` goes down with it while that happens. None of the four uses the GTX 1080 Ti, so nothing tied them to Grey. `docker-main` keeps Immich, which does use the card, plus cAdvisor and a Hawser agent. App Portal's deletion is recorded with the platform: [App Portal Retirement](../../../../../Archive/Platforms/App%20Portal/Documentation/Change%20Records/Retirement%20-%202026-12-14.md).

## Sizing

Before the move I measured what each app would bring. The data was 2.1 GB in all: BookOrbit 1.7 GB, 1.6 GB of it the books under `/data/booklore/books`; CLI Proxy API 230 MB; Forgejo 115 MB; Dockhand 12 MB. The images were about 1.3 GB. The four used about 530 MiB of memory between them on `docker-main`. `docker-blue` had 9.6G free of 15G and 4 GiB of memory with about 60 MiB in use, so the apps fit, but image updates download beside the old image and the library grows, so I gave it room first.

## docker-blue disk

At 7:48 PM EST on `red-server` I ran `pct resize 108 rootfs 30G` and `pct fstrim 108`. The logical volume went from 15.00 GiB to 30.00 GiB and `resize2fs` grew the filesystem online with the container running. The trim returned 25.1 GiB of blocks that deleted files, MeshCentral's among them, still held in the thin pool. `pvesm status` then read Red's `local-lvm` at 40.16% (59,471,652 of 148,086,784 KiB), down from 45.27%, and `df` inside the container read 4.3G of 30G used. Red's three thin volumes are provisioned at 138 GiB against the 141.23 GiB pool. A thin volume cannot shrink, so this size is now the floor.

## The moves

Each app moved the same way: stop it on `docker-main` with `docker compose down`, which keeps its data, stream its directory to `docker-blue` with `tar --numeric-owner` piped through two SSH sessions, start it with the same Compose file, point its NPM proxy host at `192.168.40.39` through the NPM API, and test it before starting the next one. I pulled every image on `docker-blue` by the digest `docker-main` ran before stopping anything. NPM, `docker-main` and `docker-blue` are all in `AlphaSec-Core`, so `Allow Core to Core` carried the new path and no UniFi policy changed.

| App | What I did and what it showed |
|---|---|
| CLI Proxy API | It runs my own image, built on the host. I copied `cliproxyapi-custom:v8.1.23-homelab.2` with `docker save` and `docker load`, and its build tree to `/opt/src/cliproxyapi-custom`. The image IDs differ because `docker-blue` uses the containerd image store and `docker-main` uses `overlay2`, so I compared the layer digests, creation time, entrypoint and command, which match. My first copy of `/opt/docker/cli-proxy-api` failed with `This does not look like a tar archive`, because the `compose down` output went down the same pipe; the source files were untouched, and the second copy went through a temporary archive on `ubuntu-dev` that I removed with `shred` afterwards. The container started at 7:52 PM. Unauthenticated `/v1/models` returned 401 locally and through `https://aiproxy.alphasecunited.com`, an authenticated request with the configured key returned 200 with 138 models on both paths, and `/management.html` returned 200. Its `hostname: docker-main` line stayed as it was. |
| BookOrbit | One `tar` carried `/opt/docker/bookorbit` and `/data/booklore/books`, the books landing at `/opt/docker/bookorbit/books`. Both trees held 2,519 files, and the books read 1,701,533,974 bytes in files on both hosts. I set `BOOKS_HOST_PATH=/opt/docker/bookorbit/books` in `.env`. Both containers were healthy within 30 seconds of the 7:55 PM start, the app answered 200 locally and through `https://booklore.alphasecunited.com`, the container saw 53 author folders under `/books`, and `books` held 55 rows. PostgreSQL warned of a collation version mismatch, 2.36 recorded against 2.41 provided, in all three databases. The image digest is the one `docker-main` ran, so it predates the move: the databases were created under an earlier `pg18` image. I ran `REINDEX DATABASE` and `ALTER DATABASE ... REFRESH COLLATION VERSION` on `bookorbit`, `postgres` and `template1`; all three read 2.41, the warning stopped, and `books` still held 55 rows. |
| Forgejo | Forgejo has no authentication source, so nothing on it needed LDAPS. I copied `/opt/docker/forgejo` and started it at 7:56 PM. The web page returned 200 locally and through `https://forgejo.alphasecunited.com`, anonymous `/v2/` returned 401, port 222 on `192.168.40.39` answered with an OpenSSH banner, and the authenticated API reported version 16.0.7 with both repositories and the `alert-bot` and `teamspeak-monitor` packages. Twelve package blobs on `docker-main` were absent on `docker-blue` after the start. Through the registry API I checked every config and layer blob the two remaining images reference, 22 in all, and each returned 200, so none of the twelve belongs to a package that still exists; I take them to be the blobs of the `docusaurus` package I deleted earlier that day, removed by Forgejo's package cleanup. The repository data read 3,155,707 bytes on both hosts. |
| Dockhand | Covered below, because it manages both hosts. |

## Dockhand

Dockhand managed `docker-main`, environment 1, through the local socket and `docker-blue`, environment 2, through a Hawser Edge agent. Moving the hub meant swapping those two connections, and doing the first swap before the move kept environment 1 from ever pointing at the wrong host's socket.

1. I created a Hawser token for environment 1 through `POST /api/hawser/tokens`, from a script that wrote it straight into `/opt/docker/hawser/compose.yaml` on `docker-main` without printing it. The file copies `docker-blue`'s agent definition with agent name `docker-main`, root-owned at mode 0600, beside the updater script and an empty `stacks` directory. `PUT /api/environments/1` changed the environment to `hawser-edge`. The agent started at 7:58 PM, connected as `docker-main` on version 0.2.54, and Dockhand listed the host's stacks through it. I also created its stopped `hawser-updater` container.
2. I stopped the hub, copied `/opt/docker/dockhand` with its database and stack definitions, changed the published address to `192.168.40.39:3003`, and started it at 7:59 PM. It answered 307 locally. I pointed NPM proxy host 31 at `192.168.40.39`, and within a minute all seven environments reported a fresh `hawserLastSeen` and listed their containers.
3. `PUT /api/environments/2` changed `docker-blue` to `socket` on `/var/run/docker.sock`, and the environment test returned Docker 29.9.3 with 10 containers. I deleted the `hawser` stack on environment 2 with files removed; its preview listed no named volume. `DELETE /api/hawser/tokens?id=1` revoked the `docker-blue` token, which now lists as inactive. I removed the leftover `hawser-updater` container, its network, the agent and updater images, and `/opt/docker/hawser` from `docker-blue`.
4. I removed the `forgejo`, `dockhand` and `bookorbit` stacks from environment 1 with files kept, moved the `forgejo` and `dockhand` definitions from `stacks/imported/docker_main/` to `stacks/imported/docker_blue/`, and adopted all three on environment 2. My first attempt adopted `bookorbit` but not the other two, because the command that moved their folders lost its variables to the outer shell's quoting and never ran; I moved them with a script and adopted them on the second call. The `dockhand` definition now publishes `192.168.40.39:3003`, and I changed its image from the 1.0.48 digest left from the import to the 1.0.51 digest the hub runs, so a redeploy from Dockhand cannot downgrade it. Both definitions pass `docker compose config --quiet`. `cli-proxy-api` stays unmanaged, as before. Environment 1 holds `immich` and `cadvisor`.

Every proxy host I changed kept its port, certificate 1, Force SSL, HTTP/2, WebSocket setting and advanced configuration on readback.

## Cleanup on docker-main

Once all four checked out I deleted `/opt/docker/bookorbit`, `/opt/docker/cli-proxy-api`, `/opt/docker/dockhand`, `/opt/docker/forgejo`, `/opt/src/cliproxyapi-custom` and `/data/booklore/books`, pruned the unused images (2.154 GB) and the build cache (5.228 GB), and removed the unused networks. The root filesystem went from 38G to 28G used. The BookLore leftovers under `/data/booklore` and `/opt/retired/booklore` are unchanged. I also removed an `alpine` image I had pulled for a database check.

## Verification

At the end, `immich`, `forgejo`, `booklore` and `aiproxy` returned 200 over HTTPS, `dockhand` returned 307, and `appportal` no longer resolved. `docker-blue` ran eight containers in 9.4G of 30G and 630 MiB of 4 GiB of memory. I then removed the two `unifi-network-mcp` images left from the UniFi MCP retired on 2026-12-06, which no container used, and the 1.223 GB build cache, leaving 7.6G used. Prometheus listed 48 active targets with 46 up; the two down are the stopped `app-01`, and the `booklore`, `forgejo` and `aiproxy` probes, which go through the NPM names, stayed up throughout. Its configuration needed no change.

## Records updated

- Ansible: `fleet-updates` now lists Immich alone on `docker-main` and BookOrbit, CLI Proxy API, Dockhand, Forgejo and RustDesk on `docker-blue`, and drops App Portal's `deploy` project. The validator passed with `11 OS-update hosts, 6 compose hosts, 15 projects` in the repository and on `ansible-01`, where I installed the same inventory, validator and README.
- UniFi: no policy or DNS change for the move. The App Portal changes are in its retirement record.
- The Dockhand references under `Platforms/Dockhand/Configuration/` swapped places: `docker-blue-compose.yaml` is now the hub and `docker-main-compose.yaml` the agent.
- [Dockhand](../../../../../Platforms/Dockhand/README.md), [BookOrbit](../../../../../Platforms/BookOrbit/README.md), [CLI Proxy API](../../../../../Platforms/CLI%20Proxy%20API/README.md), [NPM proxy hosts](../../../../../Platforms/Nginx%20Proxy%20Manager/Configuration/internal-proxy-hosts.md), [UniFi local DNS](../../../../Network/UniFi/Configuration/local-dns.md), [UniFi firewall](../../../../Network/UniFi/Configuration/firewall.md), [LXCs](../../../../../Operations/Inventory/Galaxy/LXCs.md), [Services](../../../../../Operations/Inventory/Galaxy/Services.md) and [Nodes](../../../../Hardware/Nodes.md).

## Open items

- Clients that reached Forgejo over SSH or CLI Proxy API by `docker-main`'s address need `192.168.40.39`. I found none on `ubuntu-dev`.
- Grey's migration plan counted these apps in `docker-main`'s backup; the [research](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md) now says they live on `docker-blue`.
