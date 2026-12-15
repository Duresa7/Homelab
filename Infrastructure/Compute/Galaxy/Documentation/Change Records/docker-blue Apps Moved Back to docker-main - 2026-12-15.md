# docker-blue Apps Moved Back to docker-main - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Complete

I moved BookOrbit, Forgejo and Dockhand from CT 108 `docker-blue` on `red-server` back to CT 110 `docker-main` on `grey-server`. That undid the [2026-12-14 move](docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md), which I had made only because Grey was going to leave Proxmox. I called that plan off earlier on 2026-12-15 ([backup record](Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled)). CLI Proxy API went back first and has its own record: [Move Back to docker-main](../../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md).

## Before the moves

`docker-main` had 64G free on its 99G root disk and about 6.3 GB of its 8 GB of memory available. TCP 3000, 3003, 6060 and 222 were free. With the apps still running on `docker-blue`, I pulled the images `docker-blue` ran, by digest:

- BookOrbit `ghcr.io/bookorbit/bookorbit@sha256:1020eef9...`
- `pgvector/pgvector:pg18` at `sha256:63e9cea0...`
- `codeberg.org/forgejo/forgejo:16` at `sha256:c0fddfc0...`
- `fnsys/dockhand:v1.0.51` at `sha256:ffba7083...`

I tagged them with the names the Compose files use. No client config on `ubuntu-dev` reached Forgejo's SSH by `docker-blue`'s address.

Each app moved the same way:

1. Stop it on `docker-blue` with `docker compose --project-directory`, and confirm no container is left.
2. Stream its directory with `tar --numeric-owner`.
3. Compare a SHA-256 sum over every file on both hosts.
4. Start it with the same Compose file.
5. Point its NPM proxy host at `192.168.40.35` through the NPM API, changing only `forward_host`.

Hosts 10, 13 and 31 kept their port, certificate 1, Force SSL, HTTP/2 and WebSocket setting on readback. Host 31 also kept its advanced configuration. NPM and both containers are in `AlphaSec-Core`, so no UniFi policy or DNS record changed.

## BookOrbit

My first stop command ran `cd /opt/docker/bookorbit` without sudo. It failed on the directory's permissions, so `docker compose down` never ran, and the copy that followed came from a running database. I deleted that copy from `docker-main` unused. Then I stopped the project at 1:02:02 PM, confirmed no `bookorbit` container remained, and copied again:

- `/opt/docker/bookorbit` without its books went to `/opt/docker/bookorbit`.
- The books went back to their pre-2026-12-14 path, `/data/booklore/books`, on `docker-main`'s `hddpool-1` mount.

The application tree's SHA-256 sum matched on both hosts. So did the books: 55 files, 1,701,533,974 bytes, and the same SHA-256 sum over all of them. I set `BOOKS_HOST_PATH=/data/booklore/books` in `.env`. The folder is owned by UID/GID 1000, which is the container's user.

The project started at 1:03:05 PM, so it was down 63 seconds after the real stop. Both containers reported healthy. The application answered 200 on `127.0.0.1:6060` and through `https://booklore.alphasecunited.com`. The container listed 53 author folders under `/books`, `books` held 55 rows, and PostgreSQL logged no collation warning.

## Forgejo

I stopped Forgejo at 1:03:30 PM and copied `/opt/docker/forgejo`; all 702 files matched by SHA-256. It started at 1:03:52 PM, 22 seconds later.

- The web page returned 200 locally and through `https://forgejo.alphasecunited.com`.
- Anonymous `/v2/` returned 401.
- `ssh-keyscan` on `192.168.40.35:222` read `SSH-2.0-OpenSSH_10.2`.
- The authenticated API read version 16.0.7 and listed both repositories.

The user's package listing came back empty, so I read the database read-only. The `alert-bot` and `teamspeak-monitor` container packages are there, owned by the `homelab-images` organization, with 6 versions and 28 blobs. My user isn't a member of that organization, which is why its listing skipped them.

## Dockhand

Dockhand manages both hosts, so its connections had to swap back in the reverse order of 2026-12-14.

1. **Agent on docker-blue.** I created a Hawser token for environment 2 and wrote it straight into `/opt/docker/hawser/compose.yaml` on `docker-blue` without printing it.
   - The file is `docker-main`'s agent definition with agent name `docker-blue`, root-owned at mode 0600, beside the updater script and an empty `stacks` directory.
   - `PUT /api/environments/2` changed the environment to `hawser-edge`.
   - The agent connected as `docker-blue` on 0.2.54, Dockhand listed the host's stacks through it, and I created its stopped `hawser-updater`.
2. **Hub.** I stopped the hub at 1:05:48 PM and copied `/opt/docker/dockhand`; its 71 files matched by SHA-256.
   - I changed the published address to `192.168.40.35:3003` and started it at 1:06:06 PM. It answered 307 locally.
   - After I pointed NPM host 31 at `192.168.40.35`, all seven environments showed a fresh `hawserLastSeen` within a minute and listed their containers: 12, 5, 4, 10, 11, 9 and 3.
3. **docker-main on the socket.** `PUT /api/environments/1` changed `docker-main` to `socket` on `/var/run/docker.sock`. Its test returned Docker 29.9.3 with 12 containers.
   - I deleted the `hawser` stack on environment 1; its preview listed no named volumes and no files Dockhand could delete.
   - `DELETE /api/hawser/tokens/7` returned 404. `DELETE /api/hawser/tokens?id=7`, the form the 2026-12-14 record names, revoked the `docker-main` token.
   - I removed `/opt/docker/hawser`, both agent images and the `hawser_default` network from `docker-main`.
4. **Stacks.** I released the `forgejo`, `dockhand` and `bookorbit` stacks from environment 2 with files kept, and moved the `forgejo` and `dockhand` definitions from `imported/docker_blue/` back to `imported/docker_main/`.
   - The `dockhand` definition now publishes `192.168.40.35`, and both definitions pass `docker compose config --quiet`.
   - `POST /api/stacks/adopt` adopted all three on environment 1, with `bookorbit` at `/opt/docker/bookorbit/docker-compose.yml` and its `.env`.
   - Environment 1 holds `dockhand`, `forgejo`, `bookorbit`, `immich` and `cadvisor`, plus the unmanaged `cli-proxy-api`. Environment 2 holds `cadvisor`, `rustdesk` and its `hawser` agent.

## Clean-up on docker-blue

I removed `/opt/docker/bookorbit`, `/opt/docker/forgejo` and `/opt/docker/dockhand` from `docker-blue`, along with their four images. Then I ran `pct fstrim 108` on `red-server`, which trimmed 8.2 GiB, and Red's `local-lvm` read 63.47%. `docker-blue` runs five containers in 3.4G of 30G: `hbbs`, `hbbr`, cAdvisor, `hawser`, and the stopped `hawser-updater`.

## Verification

At the end:

- `immich`, `forgejo`, `booklore` and `aiproxy` returned 200 over HTTPS, and `dockhand` returned 307.
- Prometheus read all 17 `probe_success` series as 1. Of 46 `up` targets, only app-01's two were down, as they have been since it was stopped.
- `docker-main` runs ten containers, using about 1.8 GB of its 8 GB of memory and 30G of its 99G disk.

## Ansible

`fleet-updates` lists `bookorbit`, `cli-proxy-api`, `dockhand`, `forgejo` and `immich` under `docker-main`, and only `rustdesk` under `docker-blue`. That holds in the repository and in the deployed copy at `/home/ansible/fleet-updates` on `ansible-01`, which kept its `ansible` ownership. The validator passed in both places with `11 OS-update hosts, 6 compose hosts, 15 projects`.

## Records updated

- [BookOrbit](../../../../../Platforms/BookOrbit/README.md) and [Dockhand](../../../../../Platforms/Dockhand/README.md). For Dockhand's [configuration references](../../../../../Platforms/Dockhand/Configuration/), `docker-main-compose.yaml` is the hub again and `docker-blue-compose.yaml` the agent, both as they were before 2026-12-14; `npm-proxy-host.json` forwards to `192.168.40.35`.
- [NPM proxy hosts](../../../../../Platforms/Nginx%20Proxy%20Manager/Configuration/internal-proxy-hosts.md) and the [NPM record](../../../../../Platforms/Nginx%20Proxy%20Manager/README.md)
- [UniFi local DNS](../../../../Network/UniFi/Configuration/local-dns.md)
- [Services](../../../../../Operations/Inventory/Galaxy/Services.md), [LXCs](../../../../../Operations/Inventory/Galaxy/LXCs.md), the [Platforms index](../../../../../Platforms/README.md) and [RustDesk](../../../../../Platforms/RustDesk/README.md)
- [fleet-updates](../../../../../Platforms/Ansible/Source/fleet-updates/README.md)
