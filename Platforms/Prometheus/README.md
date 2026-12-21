# Prometheus

**Created:** 2026-07-13  
**Last updated:** 2026-12-21

I run Prometheus and Grafana in Docker on CT 104 `monitor-01` at `192.168.73.2`. On 2026-12-21 I added Loki and Grafana Alloy to the stack, put `windows_exporter` on the BuildMed build machines Jedi PC and Andor, and moved BuildMed's dashboards and CI alerts here from Grafana Cloud into a `BuildMed` folder whose alerts go to the BuildMed Discord's `#devops` channel; Prometheus then listed 50 active targets, 48 up, the two down being the stopped `app-01` ([BuildMed Monitoring, Loki and Build Machine Exporters](Documentation/Change%20Records/BuildMed%20Monitoring%2C%20Loki%20and%20Build%20Machine%20Exporters%20-%202026-12-21.md)). On 2026-12-14 I removed `docker-admin`'s node_exporter and cAdvisor targets and its node dashboard when I destroyed the VM; the target API then listed 50 active targets, 48 up, the two down being the stopped `app-01` ([Guest Retirements](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md)). The same day I removed the `openwebui` and `mesh` blackbox probes and their Uptime rows when I retired those apps, which left 48 active targets, 46 up ([App Retirements](../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md)). On 2026-12-09 I removed the `https://executor.alphasecunited.com/` blackbox probe and the Uptime dashboard's Executor row when I retired the self-hosted Executor; the target API then listed 52 active targets, all up ([Executor Retirement and Move to Executor Cloud](../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md)). On 2026-11-26 I added the Tailscale subnet routers `ts-router-01` (`192.168.85.3`) and `ts-router-02` (`192.168.85.4`) to the `node` job; both read `up`, and the target API showed 52 of 54 targets up, the two down being `app-01` ([Full Rollout and Subnet Routers](../Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md#11-node_exporter-and-wazuh)). On 2026-11-19 I added `docker-admin` at `192.168.50.180` to the `node` and `cadvisor` jobs; the target API then read 49 of 51 targets up, the two down being `app-01`, which is off ([docker-admin Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md)). On 2026-10-05 Prometheus 3.15.0 reported 50 targets, all up, across six jobs: `node` 17, `cadvisor` 8, `blackbox` 22, `proxmox` 1, `nut` 1 and `prometheus` 1. Grafana 13.2.3 holds the 25 alert rules as file provisioning; Prometheus itself holds no rules, and there is no Alertmanager. Grafana routes every homelab alert to the [Discord Alert Bot](../Discord%20Alert%20Bot/README.md) on the same host; alerts labelled `team=buildmed` go to the BuildMed Discord instead. On 2026-11-12 I removed the NetBird probe when I [retired NetBird](../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md), and Prometheus reported 49 active targets. On 2026-12-15 I commented out `splunk-siem`'s node_exporter target and the `splunk.alphasecunited.com` probe when I shut the VM down on Red, which left 46 active targets, 44 up ([Splunk record](../Splunk/Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md#move-to-red-and-shutdown)).

The 52 targets are `node_exporter` on 20 Linux hosts, cAdvisor on all 9 Docker hosts, the Proxmox API exporter, `blackbox_exporter` probes of 19 internal service names plus the Discord alert bot's health endpoint, UPS-02 over NUT, and Prometheus itself. TeamSpeak voice reachability arrives as node_exporter textfile metrics from `alpha-prod-01` rather than a scrape target, so those four public and local UDP checks add series without changing the target count: see [TeamSpeak Reachability Monitoring - 2026-07-28](../Teamspeak%20Hosting/Documentation/Change%20Records/TeamSpeak%20Reachability%20Monitoring%20-%202026-07-28.md).

The [Galaxy Green baseline and monitoring record](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Green%20Baseline%20and%20Monitoring%20-%202026-07-31.md) contains the 2026-07-31 rollout, rollback checks, and live 49-target validation. I use `AG-Proxmox-Nodes` as the destination Network List for `Allow Monitor to Proxmox monitoring`; that dated record explains the membership expansion under its former name.

**Owner:** Homelab infrastructure monitoring

## Layout

- `Configuration/`: versioned reference configuration matching the live deployment, including the Compose file, `blackbox.yml`, and the whole Grafana provisioning tree.
- `Documentation/Change Records/`: dated implementation and repair records.
- `Documentation/Runbook.md`: routine health checks, configuration changes, dashboard edits, and rollback.
- `Documentation/TODO.md`: current Prometheus backlog.
- `Documentation/Troubleshooting/`: issue index and one dated record per operational problem.
- `Tests/`: validation scripts for the live target set, for every dashboard query, and for dashboard layout.
- `Tools/`: the dashboard generator. The JSON under `Configuration/grafana/dashboards/` is its output.

## Deployed Service

| Item | Value |
|---|---|
| Prometheus UI | `https://prometheus.alphasecunited.com/` through NPM; direct fallback `http://192.168.73.2:9090/` |
| Grafana UI | `https://grafana.alphasecunited.com/`; direct fallback `http://192.168.73.2:3000/` |
| Uptime dashboard | `https://grafana.alphasecunited.com/d/uptime` |
| Homelab Overview dashboard | `https://grafana.alphasecunited.com/d/homelab-overview` |
| A host's own dashboard | `https://grafana.alphasecunited.com/d/node-<host>`, e.g. `/d/node-grey-server` |
| Live host configuration | `/home/dkadi/monitoring/` on `monitor-01` |
| Loki | 3.7.11 at `http://loki:3100` on the Compose network only, no published port; Grafana datasource `loki` |
| BuildMed dashboards | `https://grafana.alphasecunited.com/dashboards/f/buildmed/`: AI-agent, Delivery, DevOps, Build machines |
| Versioned configuration | [Configuration/](Configuration/) |
| Versions (2026-10-05 on `monitor-01`) | Prometheus 3.15.0, Grafana 13.2.3, PeaNUT 6.0.0, blackbox_exporter 0.28.0, pve-exporter 3.10.1, cAdvisor 0.60.6, node_exporter 1.9.0; all registry-backed monitoring images except the local alert bot follow `:latest` |
| Fleet exporter versions | node_exporter 1.9.0 on 19 of the 20 hosts, with `ubuntu-dev` on 1.10.2; on 2026-11-26 the 18 reachable 1.9.0 hosts reported it, `app-01` being off; docker-main now serves 1.9.0 after the [duplicate-exporter repair](Documentation/Troubleshooting/Duplicate%20Exporters%20Contended%20for%20Port%209100%20-%202026-10-07.md), verified 2026-10-07; cAdvisor 0.60.6 on all eight Docker hosts (2026-10-05) |
| Retention | Prometheus 15 days; Loki 30 days |
| Scrape intervals | 15s default; 30s for cAdvisor and NUT, 60s for blackbox probes |

I retired WUD on 2026-09-27 because Dockhand already handles image checks and updates. I removed its six scrape targets and its container-image alert, leaving OS-update and reboot alerts in place. [Retirement record](Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Containers on monitor-01

Eleven containers run on the host across four Compose projects since 2026-12-21. `prometheus`, `grafana`, `pve-exporter`, `blackbox-exporter`, `nut-exporter`, `alert-bot`, `loki` and `alloy` come from `~/monitoring/docker-compose.yml`. Alloy tails every container on the host through the read-only Docker socket and pushes to Loki, which keeps 30 days; neither publishes a port. `cadvisor` comes from `/opt/docker/cadvisor`, deployed by the same Ansible playbook that manages the other seven Docker hosts. PeaNUT runs from `/opt/docker/peanut`. `hawser` runs from `/opt/docker/hawser`: it is the [Dockhand](../Dockhand/README.md) agent, added on 2026-09-15, and its one-shot `hawser-updater` companion sits exited beside it rather than running.

The 2026-08-10 restart exposed a limit in the old policy: Docker held `HasBeenManuallyStopped=true` for Prometheus, so `unless-stopped` skipped it while the other containers returned. I changed Prometheus alone to `restart: always`, started it, and verified both readiness paths, 52 healthy targets, and 20 passing probes. The diagnosis and correction are in [issue 5](Documentation/Troubleshooting/Container%20Remained%20Stopped%20After%20monitor-01%20Restart%20-%202026-08-10.md).

## Scrape Jobs

Jobs are named after the exporter type, with the hostname in a `host` label and a `role` label for dashboard filtering. Before 2026-07-25 there was one job per host, which made `job` double as a hostname and stopped scaling at 14 targets.

| Job | Targets |
|---|---|
| `node` | grey-server, purple-server, blue-server, red-server, green-server, security-01, edge-01, docker-main, ansible-01, docker-blue, media-01, app-01, alpha-prod-01, docker-network, monitor-01, ubuntu-dev (configured `host` label `ubuntu-dev`) |
| `cadvisor` | all 8 Docker hosts: docker-main, docker-network, docker-blue, media-01, alpha-prod-01, app-01, security-01, monitor-01 |
| `proxmox` | PVE API exporter, covering Galaxy nodes, guests, and storages dynamically |
| `blackbox` | the 17 service names published through NPM, plus `http://alert-bot:8080/health` over the Compose network |
| `nut` | APC Back-UPS RS 1500MS2 UPS-02 on grey-server; UPS-01 left the target set on 2026-08-31 while its data cable remains disconnected |
| `prometheus` | self-scrape |
| `windows` | `windows_exporter` 0.32.2 on the BuildMed build machines: `jedi-pc` (`192.168.50.241`) and `andor` (`192.168.50.102`), `role: build-machine`, with an `unreal_drive` label; per-process GPU memory series are dropped |
| `loki`, `alloy` | self-scrapes over the Compose network |

The current target set has no retired lab endpoints. The retained node-exporter
targets use the all-interface listener expected by the automation. Prometheus has
its administrative API disabled. All 56 targets were up on 2026-09-26. I removed the retired dashboard probe and uptime panels; its unreachable alert cleared. [Retirement](../../Archive/Platforms/Homelab%20Dashboard/Documentation/Change%20Records/Retirement%20-%202026-09-26.md).

cAdvisor follows `ghcr.io/google/cadvisor:latest`: v0.60.6 on all eight hosts since the 2026-10-05 playbook run. Its 2026-09-03 reconciliation registered all 69 running containers across the nine Docker hosts. A historical 2026-07-28 query returned 53 named containers across the eight hosts then in scope; `game-01` joined later. cAdvisor covered `docker-main` alone from 2026-07-25 to 2026-07-26, because v0.52.1 registers no containers under Docker 29's `overlayfs` driver and `docker-main` was the only Docker host still on `overlay2`. v0.60.5 handles the containerd snapshotter. See [the troubleshooting record](Documentation/Troubleshooting/cAdvisor%20Registers%20No%20Containers%20Under%20the%20Docker%2029%20overlayfs%20Driver%20-%202026-07-25.md).

## Grafana Configuration Is Versioned

Until 2026-07-25 the datasource and both imported dashboards existed only inside the `grafana_data` Docker volume. Removing that volume would have destroyed all of it with nothing in git to rebuild from.

`Configuration/grafana/` now holds the datasource definition, the dashboard providers, all 29 dashboards, and 25 Grafana-managed alert rules, mounted read-only into the container. `allowUiUpdates` is off, so the repository stays authoritative.

The 25 rules sit in six groups. Availability, Capacity, Network and Power and hardware cover host, exporter, service, Proxmox node and named guest availability, container restart loops, filesystem, Proxmox storage, memory, CPU, load and disk capacity, service latency, TLS certificate expiry, the GitHub webhook range sync on edge-01, UPS state and hardware temperature. Storage health reads the SMART and NVMe textfiles on the five nodes. Updates carries three notify-only rules for pending security updates, other OS updates and a required reboot, fed by the node_exporter textfile collectors on all 17 hosts. Only those three Updates rules carry a `class` label, `class: updates`; the other 22 carry no `class` label at all, and the Discord alert bot supplies `infrastructure` as the fallback when the label is absent. Grafana holds all 25 as file-provisioned rules with no evaluation error in the folder `AlphaSec United Alerts`, and since 2026-12-21 five more in the folder `BuildMed` from `buildmed-alerts.yaml`: the two `buildmed-ci` rules moved from Grafana Cloud, two build-machine rules, and a reminder 14 days before the GitHub token expires on 2027-12-21. A first child route sends anything labelled `team=buildmed` to the contact point `buildmed-devops-discord`, a Discord webhook into the BuildMed server's `#devops` channel, and stops there. `Metrics source stopped reporting` skips the `windows` job, whose machines are shut down most nights, renamed from `Homelab Alerts` on 2026-09-03; the bot prints the folder name in each message footer. Since 2026-09-02 the root notification policy routes every alert to the contact point `discord-bot`, a webhook into the [Discord Alert Bot](../Discord%20Alert%20Bot/README.md) on the same Compose network, which posts to `#bots` as the Anubis AS bot user and colours the message by class; a child route groups the Updates class by rule name and repeats once a year, so an update is announced once and resolved once. The records are [Grafana Alert Rules - 2026-09-01](Documentation/Change%20Records/Grafana%20Alert%20Rules%20-%202026-09-01.md), [Guest, CPU and Load Alert Rules - 2026-09-02](Documentation/Change%20Records/Guest%20CPU%20and%20Load%20Alert%20Rules%20-%202026-09-02.md) [Certificate, Drive Health and Update Alert Rules - 2026-09-02](Documentation/Change%20Records/Certificate,%20Drive%20Health%20and%20Update%20Alert%20Rules%20-%202026-09-02.md) and, for the webhook range rule, [GitHub Webhook Range Sync on edge-01 - 2026-10-15](../../Infrastructure/Network/Cloudflare/Documentation/Change%20Records/GitHub%20Webhook%20Range%20Sync%20on%20edge-01%20-%202026-10-15.md).

Since 2026-08-27 there are two providers, because twenty node dashboards in the same folder as the overview would bury it, and because the header dropdowns filter by tag. Their paths must not nest: Grafana's file provider walks its path recursively, so a provider pointing at the parent would claim the node dashboards too and the two would fight over the same files on every scan.

The dashboards carry `"editable": true`, which is not a contradiction with `allowUiUpdates: false`. Provisioning still refuses to persist a browser edit; leaving the flag on keeps panel-edit and Explore reachable so a query can be read without hunting for it in git. To iterate, change the generator and re-run it. A hand edit to a file under `dashboards/` is overwritten by the next build.

The datasource file pins `name: prometheus` and `uid: bfgnkdi47u5tsa` on purpose. Provisioning matches on name, so it adopts the entry that already existed instead of creating a duplicate. The UID was pinned so the two imported dashboards kept resolving; they are gone now, but the pin stays because `homelab-overview.json` references that UID throughout.

## Dashboards

`buildmed-ai-agent.json` is kept out of this repository and gitignored, because its panels carry BuildMed's private data inline. The live copy, and the only one Grafana reads, is `/home/dkadi/monitoring/grafana/dashboards/buildmed/buildmed-ai-agent.json` on `monitor-01`. A deploy must copy files into that folder without deleting what is already there.

29 dashboards in two Grafana folders since 2026-12-14, all generated from [Tools/](Tools/README.md) and committed here; that day I removed `node-docker-admin`. A third folder, `BuildMed`, has held four more since 2026-12-21 from its own provider: AI-agent, Delivery and DevOps were exported from Grafana Cloud with their datasource UIDs rewritten, and Build machines is generated by `Tools/build_buildmed_dashboard.py`. On 2026-11-26 I added node dashboards for `docker-admin`, `ts-router-01` and `ts-router-02`; Grafana's store then held 30 dashboards, and the query assertion found nothing empty on the three new boards.

| Folder | Dashboard | UID | Purpose |
|---|---|---|---|
| Homelab | Homelab Overview | `homelab-overview` | Eight health tiles, one table of everything failing a check, the fleet table, and service reachability |
| Homelab | Proxmox · Galaxy Cluster | `proxmox-cluster` | Quorum, the five nodes, every guest, guest I/O, every storage |
| Homelab | Containers | `containers` | Every container across the eight cAdvisor hosts, with restart and OOM tables; the nine-host set held 71 on 2026-09-05 |
| Homelab | Uptime | `uptime` | 25 checks: TeamSpeak through Playit, Cloudflare connector, Caddy and Coolify origins, 19 internal HTTPS names, and the alert bot; status bars, observed uptime, and coverage |
| Homelab | Services & Uptime | `services-uptime` | The 19 published names through NPM plus the alert bot's health endpoint, 20 probes: reachability, latency by request phase, TLS expiry |
| Homelab | Storage & Drive Health | `storage-health` | Capacity and days-to-full first, then NVMe, SATA SMART and ZFS |
| Homelab | Network | `network` | Throughput, errors and drops, TCP state, connection tracking |
| Homelab | Power & UPS | `power-ups` | UPS-02 battery, runtime, load, mains, and status flags; UPS-01 is absent while its data cable remains disconnected |
| Homelab | Monitoring Health | `monitoring-health` | Target health, scrape cost, TSDB growth, the 17 node_exporters |
| Homelab | TeamSpeak | `teamspeak` | ts02 and ts03, with the fault isolated to the server or the path in front of it |
| Nodes | one per host | `node-<host>` | Status, CPU, memory, filesystems, disk, network, then whatever else that host has |
| BuildMed | AI-agent | `buildmed-ai-agent` | Private data stored in the dashboard itself; not in this repository |
| BuildMed | Delivery | `buildmed-delivery` | Pull requests and delivery flow from GitHub |
| BuildMed | DevOps | `buildmed-devops` | CI runs on `medsim-unreal` from GitHub |
| BuildMed | Build machines | `buildmed-build-machines` | Jedi PC and Andor: up or down, CPU, memory, Unreal drive free space, disk I/O, NVIDIA GPU |

Every header carries two dashboard-link dropdowns filtered by tag: **Homelab** lists the ten and **Nodes** the
twenty, and both keep the current time range. The fleet table, the guest table, the filesystem and drive
tables and the scrape target list link their host column to that host's dashboard, so each of those is a route
into a node board. A host column is not a link everywhere; several tables, among them the failing-check table
on the overview, print the name on its own.

### One dashboard per host

Twenty of the 30 are per-host. Each is a real dashboard with its own UID and its own entry in the folder,
not a `$host` filter on a shared one, because a host is a thing you open rather than a variable you set, and
because a filter can only show what is true of every host. A per-host board can show `grey-server`'s ZFS pool
and its UPS, `media-01`'s containers and `blue-server`'s NVMe, and omit each of those sections from the hosts
that lack the capability.

They are generated rather than written for the obvious reason: twenty hand-kept copies of one layout
diverge the first time one is edited. The layout lives once in `Tools/build_dashboards.py` and the capability
flags in `Tools/inventory.py` decide which sections each host grows.

### Conventions

Panel type follows the data's job: a stat tile for one current value, a bar gauge for a ratio against a limit,
a time series for change over time, a state timeline for up-or-down over time, a table with in-cell bars for
one row per thing, and a table with a written-out empty state for a list that should normally be empty. Above
eight series a time series shows `topk(N)` and says so in its title, with a table beside it covering the rest.

A panel carries its number and nothing else. Since the [2026-09-14 restyle](Documentation/Change%20Records/Dashboard%20Style%20Overhaul%20-%202026-09-14.md)
there are no markdown bands under row headers, no sparklines inside stat tiles, no legend tables under graphs
and no navigation panel; the two header dropdowns are the navigation. Sixty-nine panels keep a short
description drawn from fifteen distinct texts, each saying how a value is computed or why it reads the
way it does; the other 726 have none. A stat tile is one large centred number coloured by its
thresholds, and a count against a fixed total renders as `5 / 5`.

Colour is either state or resource. Tiles, table cells and bar gauges are coloured by their thresholds, so
green, amber and red keep meaning something. A single-series graph wears its resource's tint from `TINT` in
`Tools/dashlib.py`: salmon for compute, blue for memory, orchid for storage, teal for network, yellow for
power, lavender for a count that judges nothing. Multi-series graphs colour by series name rather than by
rank, so a host keeps its colour when a filter changes the series count.

Temperatures display in Fahrenheit. `node_hwmon_temp_celsius` reports Celsius, so the queries convert with
`* 9 / 5 + 32` and their thresholds move with them; changing only the display unit would label a Celsius
number as Fahrenheit.

Hardware panels are scoped to the machine that owns the hardware. `node_exporter` inside an LXC reports the
node's ZFS pools, NVMe data, sensors and disk statistics, because those read from `/sys` and `/proc` paths
that are not namespaced. Unfiltered, one physical ZFS pool appears as three and one CPU's sensors appear
under seven hostnames.

CPU package temperature joins on the sensor label rather than the chip name:

```promql
node_hwmon_temp_celsius * on (host, chip, sensor) group_left (label)
  node_hwmon_sensor_label{label=~"Package id 0|Tctl"} * 9 / 5 + 32
```

Intel reports the die as `Package id 0` on a `coretemp` chip; AMD reports it as `Tctl`. The previous
`chip=~".*coretemp.*"` filter silently omitted `grey-server`, the fleet's one AMD node.

## History

The 2026-07-13 baseline cleanup installed the three missing Proxmox exporters and removed stale jobs: [Security Monitoring Baseline Cleanup - 2026-07-13](Documentation/Change%20Records/Security%20Monitoring%20Baseline%20Cleanup%20-%202026-07-13.md).

On 2026-07-22 I published Prometheus and Grafana through internal NPM and closed the [Grafana plaintext administrator credential incident](../../Security/Incidents/Grafana/Plaintext%20Administrator%20Credential%20-%202026-07-22.md): [Internal HTTPS Service Onboarding - 2026-07-22](../Nginx%20Proxy%20Manager/Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md).

The 2026-07-25 expansion took the target set from 7 to 36 and built the overview dashboard. Two follow-ups on 2026-07-26 brought it to 44: enabling UPS collection, then upgrading cAdvisor so the six `overlayfs` hosts report containers. All three are recorded in [Fleet Metrics Expansion and Grafana Overview - 2026-07-25](Documentation/Change%20Records/Fleet%20Metrics%20Expansion%20and%20Grafana%20Overview%20-%202026-07-25.md). Exporter rollout runs from `ansible-01`; the playbooks live in [monitoring-exporters](../Ansible/Source/monitoring-exporters/README.md).

On 2026-07-26 I moved the stack from `security-01` on `grey-server` to CT 104 `monitor-01` on `blue-server`, added the new host's two exporters, and retired the old monitoring files and volumes. The final target set is 46 of 46 `up`: [Monitoring Relocation to monitor-01 - 2026-07-26](Documentation/Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md).

On 2026-09-12 I removed Game 01's node, cAdvisor and panel targets and its Grafana node dashboard. Prometheus then reported 54 targets, all up, and Grafana had no firing or pending Game 01 alert.

On 2026-09-15 I added the private [Uptime dashboard](https://grafana.alphasecunited.com/d/uptime), covering 29 service checks with status bars, a 99.99% sampled-uptime target, and monitoring coverage. I added four missing HTTP probes and a local Cloudflare/Caddy/Coolify collector, which took the target set to 58. The [change record](Documentation/Change%20Records/Uptime%20Dashboard%20-%202026-09-15.md) records the measurement limits and verification.

On 2026-09-16 I removed the retired Portainer HTTPS probe and regenerated the three affected Grafana dashboards. The target API then reported 57 healthy targets; Uptime covered 28 checks and Services & Uptime 23 probes. [Retirement record](../../Archive/Platforms/Portainer/Documentation/Change%20Records/Retirement%20-%202026-09-16.md).

Since 2026-10-12, I alert on all monitored filesystem and Proxmox storage capacity at **90% or higher for 15 minutes**, evaluated every five minutes. The dedicated `media-01:/data` rule retains the same threshold, and the shared filesystem rule excludes it to avoid duplicate alerts. I first changed [media storage](Documentation/Change%20Records/Media%20Storage%20Alert%20Threshold%20-%202026-10-12.md), then [extended the threshold to the remaining storage rules](Documentation/Change%20Records/Storage%20Capacity%20Alert%20Thresholds%20-%202026-10-12.md).
