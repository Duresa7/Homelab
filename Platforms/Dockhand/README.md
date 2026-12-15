# Dockhand

**Created:** 2026-09-15  
**Last updated:** 2026-12-15

I run Dockhand on `docker-main` at [dockhand.alphasecunited.com](https://dockhand.alphasecunited.com) to manage the Docker hosts in the lab. It replaced Dockge on 2026-09-15 and Portainer on 2026-09-16. It spent 2026-12-14 to 2026-12-15 on `docker-blue`; see [Move to docker-blue](#move-to-docker-blue---2026-12-14) and [Move back to docker-main](#move-back-to-docker-main---2026-12-15).

On 2026-10-09 I added the `minecraft` stack to `alpha-prod-01`, environment 6. Its editable definition is `/opt/docker/dockhand/stacks/alpha_prod_01/minecraft/compose.yaml` on the hub, `docker-main`; the world bind mount is `/opt/docker/minecraft/data` on Alpha. The final deployment succeeded through Hawser and the saved file matches the [platform reference](../Minecraft/Configuration/compose.yaml). Minecraft is excluded from automatic updates. [Deployment and verification](../Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

| Item | Value |
|---|---|
| Dockhand | 1.0.51 (`fnsys/dockhand:v1.0.51`, pinned by digest in the hub Compose file), updated and read live on 2026-10-05 |
| Hub | `docker-main` (CT 110, `192.168.40.35:3003`), local Docker socket; on `docker-blue` from 2026-12-14 to 2026-12-15 |
| Agents | Hawser Edge on six hosts. `docker-blue` runs 0.2.54 since 2026-12-15 and `docker-main` no longer runs one; the other five read 0.2.50 on 2026-10-05 |
| Environments | Seven; `app-01` and Coolify are excluded |
| Compose projects | 42 imported definitions, counted on 2026-09-16 |
| Private registry | `forgejo.alphasecunited.com/homelab-images/<image>:stable` |
| Update schedule | Daily 3:00 AM Eastern auto-update on six environments; Mondays on `alpha-prod-01` with a vulnerability gate. Hawser, NPM and CLI Proxy API carry `dockhand.update: "false"` |

| Host | Address | Connection | Projects at import, 2026-09-15 | Containers at import |
|---|---|---|---:|---:|
| docker-main | 192.168.40.35 | Local Docker socket; Hawser Edge from 2026-12-14 to 2026-12-15 | 10 | 15 |
| docker-blue | 192.168.40.39 | Hawser Edge; local Docker socket from 2026-12-14 to 2026-12-15 | 7 | 11 |
| docker-network | 192.168.85.2 | Hawser Edge | 5 | 6 |
| monitor-01 | 192.168.73.2 | Hawser Edge | 4 | 9 |
| media-01 | 192.168.40.42 | Hawser Edge | 4 | 11 |
| alpha-prod-01 | 192.168.80.118 | Hawser Edge | 8 | 8 |
| security-01 | 192.168.72.2 | Hawser Edge | 2 | 2 |

The initial Dockge replacement preserved application container IDs and start timestamps. A later repair, limited to the TeamSpeak monitor, recreated `teamspeak-monitor`. After retiring Portainer on 2026-09-16 I verified seven connected hosts, 42 Compose projects, 64 running containers, and six stopped Hawser updater containers.

I retired the six WUD stacks on 2026-09-27 because Dockhand already handles image checks and updates. [Retirement and verification](../Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Access and configuration

On 2026-09-15 I changed the administrator username and password to my shared application login. I verified a fresh HTTPS login, administrator access, and all seven environments. Authentication remains enabled. NPM proxy host 31 forwards to `http://192.168.40.35:3003` (`192.168.40.39` from 2026-12-14 to 2026-12-15) with certificate 1, Force SSL, HTTP/2, and WebSocket upgrades. Internal DNS points the service name to NPM at `192.168.85.2`.

The hub runs `/opt/docker/dockhand/compose.yaml`, stores state at `/opt/docker/dockhand/data`, and uses `/opt/docker/dockhand/stacks` for new stack definitions. It mounts the local Docker socket and `/opt/docker` at the same path. The six remote hosts run `/opt/docker/hawser/compose.yaml`. Each agent initiates an authenticated connection to `wss://dockhand.alphasecunited.com/api/hawser/connect` with a host-specific token. The `.env` beside that file still holds the token, but since the cutover the deployed `compose.yaml` carries the resolved value itself; both files are root-owned at mode 0600 on all six hosts. `docker-blue`'s agent, set up again on 2026-12-15, has no `.env`: its token is only in `compose.yaml`, at mode 0600. The agents map the service name directly to `192.168.85.2` and publish no listener port. The hub reference remains pinned by digest. Hawser uses `latest` with the companion updater. I retain the [configuration references](Configuration).

## Existing stack files

I imported all 47 Compose projects on 2026-09-15; 42 remain after removing the five Portainer projects. Dockhand now reads their editable definitions from `/opt/docker/dockhand/stacks/imported/<host>/<project>/compose.yaml` on the hub, `docker-main`. I resolved environment files into protected mode-0600 definitions, merged BookLore's override, retained absolute bind and build paths, and enabled the already-running media VPN services in the imported definition. The host directory names use underscores, such as `docker_blue`.

I validated each normalized definition against its source with Docker Compose before adoption. Import did not deploy or restart any application. I then created, deployed, read, saved, and removed a disposable stack through Dockhand on every host. All seven tests passed. The 69 existing container IDs, start times, and running states remained unchanged during this preparation.

The imported files are the source for future Dockhand stack edits. Deploying a project through Dockhand also writes its normalized definition over the project's own Compose file. The [registry and agent cutover](Documentation/Change%20Records/Registry%20and%20Agent%20Cutover%20-%202026-09-15.md) did that to eleven of the 42 on 2026-09-15: five application projects and the six Hawser projects. Those eleven are now JSON with their environment files resolved inline, at mode 0600. The other 31 still hold their original YAML at their original modes, and a UI edit does not reach them, so I must reconcile one of those before using it for a later command-line deployment. The copies tracked in this repository stay in the authored YAML form, referencing secrets rather than resolving them, so they are the readable reference and never a byte match for a rewritten host file.

## Move to docker-blue - 2026-12-14

On 2026-12-14 I moved the hub from `docker-main` to `docker-blue`, along with Forgejo, BookOrbit and CLI Proxy API, ahead of [Grey's move to bare-metal Ubuntu](../../Infrastructure/Compute/Galaxy/Documentation/Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md). First I created a Hawser token for environment 1 through `POST /api/hawser/tokens`, wrote `/opt/docker/hawser/compose.yaml` on `docker-main` (mode 0600, agent name `docker-main`, the same layout as the other agents), changed environment 1 from `socket` to `hawser-edge` through `PUT /api/environments/1`, and started the agent. It connected as `docker-main`, version 0.2.54, and Dockhand listed the host's stacks through it. I also created its stopped `hawser-updater` container.

I then stopped the hub, copied `/opt/docker/dockhand` to `docker-blue` with numeric ownership, changed the published address to `192.168.40.39:3003`, started it, and pointed NPM proxy host 31 at `192.168.40.39`. All seven environments reconnected within a minute. I changed environment 2 from `hawser-edge` to `socket`; its connection test returned Docker 29.9.3 and 10 containers. I deleted the `hawser` stack on environment 2 with files removed (its preview listed no named volumes), revoked the `docker-blue` token through `DELETE /api/hawser/tokens?id=1`, which now reads inactive, and removed the `hawser-updater` container, the agent images and `/opt/docker/hawser` from `docker-blue`.

I removed the `forgejo`, `dockhand` and `bookorbit` stacks from environment 1 with files kept, moved the `forgejo` and `dockhand` definitions from `imported/docker_main/` to `imported/docker_blue/`, and adopted all three on environment 2. The `dockhand` definition now publishes `192.168.40.39:3003`, and I raised its image from the 1.0.48 digest it had kept since the import to the 1.0.51 digest the hub has run since 2026-10-05, so a redeploy from Dockhand no longer downgrades it. Both definitions pass `docker compose config --quiet`. `cli-proxy-api` stays unmanaged. Environment 1 now holds `immich` and `cadvisor`. [docker-main Apps Moved to docker-blue](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).

## Move back to docker-main - 2026-12-15

I called off Grey's bare-metal move on 2026-12-15, so the hub went back to `docker-main` with Forgejo, BookOrbit and CLI Proxy API, reversing the 2026-12-14 steps in the opposite order:

1. I created a Hawser token for environment 2 through `POST /api/hawser/tokens`, written straight into `/opt/docker/hawser/compose.yaml` on `docker-blue` without being printed. The file is `docker-main`'s agent definition with agent name `docker-blue`, root-owned at mode 0600, beside the updater script and an empty `stacks` directory. `PUT /api/environments/2` changed environment 2 to `hawser-edge`. The agent connected as `docker-blue` on 0.2.54, Dockhand listed the host's stacks through it, and I created its stopped `hawser-updater` container.
2. I stopped the hub at 1:05:48 PM and copied `/opt/docker/dockhand` to `docker-main` with numeric ownership. All 71 files matched by SHA-256. I changed the published address to `192.168.40.35:3003` and started it at 1:06:06 PM. It answered 307 locally. I pointed NPM proxy host 31 at `192.168.40.35`, and within a minute all seven environments reported a fresh `hawserLastSeen` and listed their containers.
3. `PUT /api/environments/1` changed `docker-main` to `socket` on `/var/run/docker.sock`. The environment test returned Docker 29.9.3 with 12 containers. I deleted the `hawser` stack on environment 1; its preview listed no named volumes and no files Dockhand could delete. `DELETE /api/hawser/tokens?id=7` revoked the `docker-main` token. I removed `/opt/docker/hawser`, both agent images and the `hawser_default` network from `docker-main`.
4. I released the `forgejo`, `dockhand` and `bookorbit` stacks from environment 2 with files kept, moved the `forgejo` and `dockhand` definitions from `imported/docker_blue/` back to `imported/docker_main/`, changed the `dockhand` definition's address to `192.168.40.35`, and adopted all three on environment 1. Both definitions pass `docker compose config --quiet`. Environment 1 holds `dockhand`, `forgejo`, `bookorbit`, `immich` and `cadvisor`, plus the unmanaged `cli-proxy-api`; environment 2 holds `cadvisor`, `rustdesk` and its `hawser` agent.

The 2026-12-14 `docker-blue` token stays listed as inactive beside the new one. [docker-blue Apps Moved Back to docker-main](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md).

## Homelab Dashboard retirement

I removed the stopped `homelab-dashboard-aio` stack and its imported definition through the authenticated stack API on 2026-09-26, then removed its deployment directory, data, images and unused network. [Retirement](../../Archive/Platforms/Homelab%20Dashboard/Documentation/Change%20Records/Retirement%20-%202026-09-26.md).

On 2026-11-19 I removed the leftover `netbird` stack from `docker-network`, environment 3, through the stack API with files removed. NetBird itself came off the host on 2026-11-12, and the delete preview listed no named volumes. [NetBird retirement follow-up](../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md#follow-up---2026-11-19).

## Executor 2 and ssh-mcp on docker-blue

On 2026-10-31 I removed the stale `executor` stack from `docker-blue`, environment 2, through the stack API with files removed and volumes kept; Executor 1 had already been removed from the host. I adopted `executor-v2` and `ssh-mcp` from normalized definitions under `imported/docker_blue/`, written root-only at mode 0600 straight from `docker-blue` so their resolved secrets never left the two hosts. Both containers kept running throughout. [Executor 2 Migration](../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md).

On 2026-12-09 I removed four stacks left by retired services through the stack API, with files removed and volumes kept: `docker-mcp-gateway`, `executor-v2` and `ssh-mcp` on `docker-blue`, and `wazuh-mcp-server` on `security-01`. Each preview listed no named volumes. [Retired MCP Leftovers Cleanup](../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).

On 2026-12-14 I removed the imported `ollama` and `docusaurus` stacks from `docker-main`, environment 1, and `meshcentral` from `docker-blue`, environment 2, through the stack API with files removed and volumes kept, after taking the apps themselves off their hosts. Each delete preview listed only the stack's own folder and no named volume, and each returned `success: true`. Sure was never imported. [App Retirements](../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md).

## Portainer retirement

I retired Portainer and its four Edge Agents on 2026-09-16. I removed their data, images, host files, imported definitions, credentials, NPM host, DNS record, dedicated firewall rules, and maintenance and monitoring entries. Dockhand still reaches every host; all remaining containers retained their IDs and start times. [Retirement record](../../Archive/Platforms/Portainer/Documentation/Change%20Records/Retirement%20-%202026-09-16.md).

## Updates

I verified Dockhand's authenticated image-pull and container-replacement path on all seven hosts on 2026-09-15 using disposable `busybox:stable` containers with no host mounts, published ports, or network access. Every replacement started; I removed the test containers and newly introduced image tags. Existing application container IDs and states remained unchanged.

Registry-backed containers can use Dockhand's container update controls. This does not require adopting every existing Compose file. A pinned version or digest still controls which release can be selected. The check found nine available updates; I did not apply them.

I published the existing contents of six custom images to the private `homelab-images` organization in Forgejo: `docusaurus`, `mcp-ssh-manager`, `unifi-network-mcp`, `alert-bot`, `teamspeak-monitor`, and `wazuh-mcp-server`. Each uses `forgejo.alphasecunited.com/homelab-images/<image>:stable`. Dockhand's [registry entry](Configuration/forgejo-registry.json) uses a non-administrator service account with package read/write permission, so native pull and push controls both work. Anonymous manifest access returned HTTP 401.

Registry checks, pull/replacement, and native image push passed for all six images using disposable containers. I completed the [registry and agent cutover](Documentation/Change%20Records/Registry%20and%20Agent%20Cutover%20-%202026-09-15.md) on 2026-09-15. All six running custom applications now use the private registry names with update checks enabled. A fleet-wide Check for updates returned zero registry errors. The migration preserved all twelve targeted image IDs and every unrelated container ID and start time.

Custom source changes still require a build and publication before Check for updates can discover them. The deployed definitions retain the four existing build contexts and add the two MCP Dockerfiles. Dockhand's stack build controls can build them; Images > Push publishes the selected image to Forgejo. A registry check does not fetch or modify source code.

Dockhand's own update check passed with no error. Its self-update flow is in Settings > About. I applied the [Hawser update overlay](Configuration/hawser-update-overlay.yaml) and installed the [updater script](Scripts/update-hawser.sh) on all six agent hosts. To update an agent, I select its stopped `hawser-updater` container in Dockhand and press Start, following the [upstream workflow](https://dockhand.pro/manual/#updating-hawser-agent). The maintenance profile keeps this helper out of normal stack deployments. The Hawser container itself is excluded from direct image updates. Starting it briefly disconnects that host from Dockhand while its agent is replaced. Application containers stay running.

On 2026-09-16 I ran all six updater helpers through Dockhand. Each exited with code 0; every agent matched the pulled `latest` image at 0.2.48 and passed the connection test. Only security-01's agent was recreated, with unchanged image contents. All application containers remained unchanged. The helpers are stopped in `exited` state and can be started again. [Update verification](Documentation/Change%20Records/Hawser%20Update%20Verification%20-%202026-09-16.md).

## Schedules and image cleanup

On 2026-09-18 I verified the live schedules. Six environments check and automatically apply image updates daily at 3:00 AM Eastern without a vulnerability scanner. alpha-prod-01 checks and automatically updates on Mondays at 3:00 AM, uses both scanners, and blocks updates with critical or high vulnerabilities. All seven environments prune dangling images on Mondays at 4:00 AM. Each uses `America/New_York`. I did not change these settings or test a scheduled update during this verification.

On 2026-09-25 the first scheduled run to find an NPM release stopped NPM and then lost the Hawser connection that runs through it, so the replacement was never created and every agent stayed disconnected until I started NPM by hand at 6:12 AM. Anything Dockhand's own connection depends on must be excluded from these updates: that is the Hawser containers and NPM today. I gave NPM the label in its live Compose file and in the imported definition under `stacks/imported/docker_network/`. [Incident](../../Security/Incidents/Nginx%20Proxy%20Manager/Scheduled%20Update%20Stranded%20the%20Proxy%20-%202026-09-25.md).

I also removed 57 reviewed untagged, unused images and measured a 23.97 GB increase in available filesystem space. All 70 containers, 30 volume definitions, and tagged image references were preserved; all 64 running containers stayed running. I excluded images with tags or container references even when Docker listed them as dangling. [Cleanup and schedule verification](Documentation/Change%20Records/Image%20Cleanup%20and%20Schedules%20-%202026-09-18.md).

## Records

- [Dockge replacement and verification](Documentation/Change%20Records/Dockge%20Replacement%20-%202026-09-15.md)
- [Fleet verification](Evidence/Dockge%20Replacement%20-%202026-09-15/Exports/Verification.json)
- [Local TeamSpeak monitor registry-check error](Documentation/Troubleshooting/Local%20TeamSpeak%20Monitor%20Registry%20Check%20-%202026-09-15.md)
- [Login alignment and update-path verification](Documentation/Change%20Records/Login%20Alignment%20and%20Update%20Verification%20-%202026-09-15.md)
- [Private registry and editable stack preparation](Documentation/Change%20Records/Registry%20and%20Stack%20Preparation%20-%202026-09-15.md)
- [Registry and agent cutover](Documentation/Change%20Records/Registry%20and%20Agent%20Cutover%20-%202026-09-15.md)
- [Hawser update verification](Documentation/Change%20Records/Hawser%20Update%20Verification%20-%202026-09-16.md)
- [Image cleanup and schedule verification](Documentation/Change%20Records/Image%20Cleanup%20and%20Schedules%20-%202026-09-18.md)
- [NPM scheduled update outage](../../Security/Incidents/Nginx%20Proxy%20Manager/Scheduled%20Update%20Stranded%20the%20Proxy%20-%202026-09-25.md)
- [Cutover validation failures](Documentation/Troubleshooting/Cutover%20Validation%20Failures%20-%202026-09-15.md)
- [Troubleshooting index](Documentation/Troubleshooting/README.md)
