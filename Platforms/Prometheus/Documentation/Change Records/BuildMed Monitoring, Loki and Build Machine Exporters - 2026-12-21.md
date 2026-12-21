# BuildMed Monitoring, Loki and Build Machine Exporters

**Created:** 2026-12-21  
**Last updated:** 2026-12-21

**Date of change:** 2026-12-21  
**Host:** CT 104 `monitor-01` (`192.168.73.2`), plus Jedi PC (`192.168.50.241`) and Andor (`192.168.50.102`)

I moved BuildMed's monitoring from the Grafana Cloud stack `gracioussnipe309` onto the self-hosted Grafana at `https://grafana.alphasecunited.com`, added Loki and Grafana Alloy to the monitoring stack, and put `windows_exporter` on the two Windows machines that build BuildMed's Unreal project. The Cloud stack stays in place for external uptime checks later.

## Summary

| Item | State on 2026-12-21 |
|---|---|
| Loki | 3.7.11, single binary, filesystem storage, 30-day retention, no published port |
| Alloy | v1.23.0, ships every container's log on `monitor-01` to Loki |
| Grafana | 13.4.0; new datasources `loki`, `buildmed-github` (plugin 2.13.0) and `buildmed-infinity` (plugin 4.1.9) |
| BuildMed folder | UID `buildmed`, four dashboards: AI-agent, Delivery, DevOps, Build machines |
| BuildMed rules | 5 in folder BuildMed, all active: `buildmed-ci` (2), `build-machines` (2) and `credentials` (1, token expiry reminder) |
| Routing | `team=buildmed` goes to contact point `buildmed-devops-discord` (BuildMed Discord `#devops`); everything else stays on `discord-bot` |
| Build machines | `windows_exporter` 0.32.2 on Jedi PC and Andor, TCP 9182 reachable from `192.168.73.2` only |
| Prometheus | 3.17.0; new jobs `windows` (2), `loki` (1), `alloy` (1); 50 active targets, 48 up, the two down being the stopped `app-01` |

## Step 1 - Find the stack

The stack is the Compose project at `/home/dkadi/monitoring/` on `monitor-01`, which this platform already documents. `grafana.alphasecunited.com` resolves to `192.168.85.2`, which is Nginx Proxy Manager on `docker-network`, and NPM proxies it to `192.168.73.2:3000`.

Before the change, `monitor-01` had 2 GiB of memory with 1.2 GiB available, 2 cores, and a 20 GiB root filesystem with 6.9 GiB free. The nine containers on the host held about 200 MB of JSON log between them: Grafana 104 MB over 12 days, blackbox_exporter 57 MB over two weeks, the alert bot 35 MB, and the rest under 2 MB each. That is roughly 15 MB of raw log a day.

The live `docker-compose.yml` was not the versioned YAML. It was a rendered JSON form of the same project dated 2026-09-15 23:23, the day Hawser joined the host, with every `${VAR}` already substituted: the Discord bot token and the alert-bot shared secret sat in it in plaintext, mode 0600. I compared its four interpolated values with `.env` and all four matched, so deploying the versioned YAML changed no running value. The redacted copy is [monitor-01-monitoring-docker-compose-2026-12-21.json](../../../../Backups/monitor-01-monitoring-docker-compose-2026-12-21.json).

## Step 2 - Loki and Alloy

[loki/loki.yml](../../Configuration/loki/loki.yml) runs Loki as one binary on the `loki_data` volume, TSDB schema v13, with `retention_period: 720h` and the compactor's `retention_enabled: true`, which is what actually deletes expired chunks. Both in-process caches are capped at 50 MB and the container at 512 MiB. [alloy/config.alloy](../../Configuration/alloy/config.alloy) discovers containers through the Docker socket, mounted read-only, and labels each stream with `host`, `container`, `compose_project` and `service`. Alloy is capped at 384 MiB.

Neither container publishes a port. Grafana reads Loki at `http://loki:3100` and Alloy pushes to the same address over the Compose network, so no new listener exists on the host and NPM has no route to either.

Before starting anything I validated each file with its own binary. `loki -verify-config` and `alloy validate` both passed, and `promtool check config` passed for the new `prometheus.yml`. Pulling the two images took the free space from 6.9 GiB to 5.9 GiB: Alloy is 801 MB and Loki 220 MB.

A dry run of `docker compose up -d` against the YAML would also have recreated `prometheus`, `pve-exporter` and `blackbox-exporter`, because their rendered configuration differs in form from the JSON file. I started only what changed, `docker compose up -d loki alloy grafana`, and reloaded Prometheus with `SIGHUP`, so the other containers kept running. They will be recreated, with identical settings, the next time the whole project is brought up.

Verification at 3:49 PM:

- `loki`, `alloy` and the recreated `grafana` running; Grafana health `database: ok`, version 13.4.0.
- The `loki` datasource health check: `Data source successfully connected.`
- `label/container/values` in Loki listed all nine containers: `alert-bot`, `alloy`, `blackbox-exporter`, `cadvisor`, `grafana`, `hawser`, `loki`, `prometheus` and `pve-exporter`.
- `loki_data` at 2.9 MB, `alloy_data` at 52 KB; `loki` using 101 MiB and `alloy` 59 MiB; root filesystem 5.8 GiB free.

## Step 3 - windows_exporter on Jedi PC and Andor

I chose `windows_exporter` scraped by Prometheus over Alloy on Windows. Every other target here is pulled, and a pulled target gives an `up` series for free, which is the down signal. Alloy would either push through `remote_write`, which means opening Prometheus's write receiver, or need its own exporter endpoint scraped anyway. The log shipping Alloy would add was not needed for this.

On each machine, over SSH as `dures`, I downloaded `windows_exporter-0.32.2-amd64.msi`, checked its SHA-256 against the release digest `03978be4ba62fcc3577e8c30e7dedc6f97fdae0dc2d65cd09aba5b1db8b26719`, and installed it with `msiexec /qn /norestart`, collectors `cpu,cpu_info,memory,logical_disk,physical_disk,net,os,system,gpu`. Neither machine rebooted and no process was stopped. On both, the `windows_exporter` service read `Running` with start type `Automatic`, and all nine collectors reported `windows_exporter_collector_success 1`.

Each machine has one inbound rule on TCP 9182, `windows_exporter 9182 from monitor-01`, with remote address `192.168.73.2`. The MSI added no rule of its own. From `ubuntu-dev`, on the same VLAN, the port timed out.

Secure (VLAN 50) is in `AlphaSec-Admin` and `monitor-01` in `AlphaSec-Core`, so I created the UniFi policy `Allow monitor-01 to build machine windows_exporter` (`c1f56f1c-7ec5-49b5-9cbc-85ee20618ca8`): TCP IPv4 from `192.168.73.2` to `192.168.50.241` and `192.168.50.102` port 9182, return traffic and logging on, index 10002. From `monitor-01`, both `/metrics` endpoints answered HTTP 200.

What the machines reported:

| | Jedi PC | Andor |
|---|---|---|
| Memory | 32 GB | 32 GB |
| Discrete GPU | NVIDIA GeForce RTX 5070 Ti | NVIDIA GeForce RTX 3070 |
| Unreal drive | `E:` DevDrive-1, 500 GB, 78 GB free (15.6%) | `D:` DevDrive, 466 GB, 254 GB free |
| Sleep on AC | never | never |
| Clean shutdowns, past 14 days (event 1074) | 13 | 23 |
| Unexpected shutdowns, past 14 days (event 41) | 0 | 3 |

Both also have an integrated AMD Radeon, which the dashboards and rules ignore by joining on `windows_gpu_info{name=~"NVIDIA.*"}`.

The Prometheus job is `windows`, with `host` labels `jedi-pc` and `andor`, `role: build-machine`, and an `unreal_drive` label naming the volume. A `metric_relabel_configs` rule drops `windows_gpu_process_*`, 210 series a scrape on Jedi PC that churn with every short-lived process; GPU engine time is kept because utilisation is computed from it. I also added `loki` and `alloy` self-scrapes. After the reload all four new targets read `up`.

## Step 4 - BuildMed folder, plugins and the Cloud dashboards

I created the folder `BuildMed` with UID `buildmed` through the API before deploying, so the new dashboard provider and the alert provisioning both attach to it rather than each creating a folder of that name.

Grafana installs both plugins at startup from `GF_PLUGINS_PREINSTALL_SYNC=grafana-github-datasource,yesoreyeram-infinity-datasource`. They are provisioned in [datasources/buildmed.yaml](../../Configuration/grafana/provisioning/datasources/buildmed.yaml) with pinned UIDs. The GitHub token reaches the datasource as `$BUILDMED_GITHUB_TOKEN` from `.env`.

I exported AI-agent (`buildmed-ai-agent`), Delivery (`buildmed-delivery`) and DevOps (`buildmed-devops`) from the Cloud folder `medsim`. Delivery and DevOps read the GitHub datasource, 10 and 9 references, with `__expr__` and Mixed. All 28 of AI-agent's queries read Infinity with their data inline, so that dashboard makes no outbound request at all. I rewrote `cg5foduy88ydcc` to `buildmed-github` and `grafanacloud-infinity` to `buildmed-infinity`, dropped the numeric `id`, and kept the UIDs, so the paths match Cloud's. They load from `grafana/dashboards/buildmed/` through a third provider, [dashboards/buildmed.yaml](../../Configuration/grafana/provisioning/dashboards/buildmed.yaml).

`buildmed-ai-agent.json` is not in this repository, because its inline data is private. It stays on `monitor-01` in `/home/dkadi/monitoring/grafana/dashboards/buildmed/`, and the path is gitignored.

Verified: the folder lists all four dashboards, and the `buildmed-infinity` health check passes. `buildmed-github` returns `401 Unauthorized. Check your API key/Access token`, because the token was not in `.env` yet. Step 7 closes that.

## Step 5 - Build machines dashboard and rules

[Tools/build_buildmed_dashboard.py](../../Tools/build_buildmed_dashboard.py) generates `buildmed-build-machines` from the same `dashlib` as the homelab boards: exporter up or down, time since boot, Unreal drive free as a percentage and in bytes, CPU busy, memory used against available memory, disk read and write, and the NVIDIA card's busiest engine, dedicated memory, temperature in Fahrenheit and power as a share of rated board power. `assert_dashboard_layout.py` found no overlaps, and `assert_dashboard_queries.py` ran all 14 queries against the live Prometheus with 14 returning data.

The two machines are shut down most evenings, so a "target down" rule would post nearly every night. [buildmed-alerts.yaml](../../Configuration/grafana/provisioning/alerting/buildmed-alerts.yaml) has instead:

- **Build machine went down mid-build**: `windows_exporter` unreachable for 5 minutes, and its CPU above 50% in the ten minutes before it dropped. A crash, hang or power loss during a build looks like that; an idle shutdown does not. It clears when the machine answers again, or 12 hours after the drop.
- **Unreal drive low on space**: Jedi PC `E:` or Andor `D:` under 15% free for 15 minutes. Jedi PC's `E:` read 15.6% at install time, so this one is close to firing.

Both evaluate with health `ok` and state `inactive`.

The homelab rule `Metrics source stopped reporting` matched `up{job!="node"}`, which would have included the new `windows` job and posted to `#bots` on every shutdown. I changed it to `up{job!~"node|windows"}` and restarted Grafana. It then still matched 29 series, and Grafana held 29 rules: the 25 homelab rules and the four BuildMed ones. Step 7 added a fifth.

## Step 6 - BuildMed Discord webhook and routing

At 2:47 PM I created the webhook `Grafana (self-hosted)` (`1584658491270897857`) in the BuildMed Discord's `#devops` channel, beside the Cloud stack's `Grafana DevOps` webhook. Its URL is `BUILDMED_DISCORD_WEBHOOK` in `.env`.

[buildmed-contact-point.yaml](../../Configuration/grafana/provisioning/alerting/buildmed-contact-point.yaml) holds `buildmed-devops-discord`, a Discord integration carrying the Cloud contact point's title and message templates. The link label now reads "Open in GitHub" only for a GitHub URL and "Open dashboard" otherwise. In [contact-points.yaml](../../Configuration/grafana/provisioning/alerting/contact-points.yaml) a first child route matches `team=buildmed` and sends it there with `continue: false`. Every BuildMed rule carries that label, and so does any `DatasourceError` one of them raises. The homelab rules carry no `team` label and still reach `discord-bot` exactly as before.

The policy API showed the root on `discord-bot`, then the `team=buildmed` route to `buildmed-devops-discord`, then the `class=updates` route. Grafana 13.4 has removed the old receiver test endpoint, so I sent one test through `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers/eg7z76xbc1mgwa/test`, which returned `success` in 338 ms. Reading `#devops` back, message `1584674672581288168` arrived at 3:51 PM from webhook `1584658491270897857`, titled "BuildMed: Self-hosted Grafana test", with the "Open dashboard" link.

## Step 7 - GitHub token, CI rules and the Grafana Cloud wind-down

The GitHub token went into `.env` as `BUILDMED_GITHUB_TOKEN` over the stdin of an SSH session, and I recreated Grafana alone with `docker compose up -d --no-deps grafana`. The file kept mode 0600. The token is fine-grained, read-only on the BuildMed org, and expires on 2027-12-21. The `buildmed-github` health check then returned `Data source is working`.

I ran the queries behind all nine DevOps panels and all eight Delivery panels through Grafana's query API, and every one returned rows without an error. I then changed the milestone panel to read milestone names from GitHub when it loads, limited to open milestones, and its percentages matched GitHub's own counts.

I set `isPaused: false` on `main is red` and `Landing CI failed` and restarted Grafana. Both evaluated at 5:29 PM and 5:30 PM with health `ok` and state `Normal`. That matches GitHub: the latest push to `main` had succeeded and no landing run had failed in the past hour. To show that `Normal` was not an empty result, I ran the same two queries over 14 days, where the landing rule counted the failed runs GitHub lists.

The new rule `GitHub token expires soon` fires when fewer than 14 days are left. It carries `reminder: "true"`, and a nested route under `team=buildmed` repeats it every three days instead of every four hours.

With both rules evaluating here, I paused `buildmed-main-red` and `buildmed-landing-failed` in the Cloud stack. Reading both back showed `isPaused: true`, with only that field and the update time changed.

## Step 8 - Alert-bot shared secret rotated

The old Compose file had held `ALERT_BOT_SECRET` in plaintext, so I replaced it. At 5:37 PM I generated a new value on `monitor-01` with `openssl rand -hex 32` straight into `.env`, which kept mode 0600, and recreated `alert-bot` and `grafana` with `docker compose up -d --no-deps`. A comparison by key name showed `ALERT_BOT_SECRET` as the only value changed. Both were ready after 9 seconds, and the bot logged in as Anubis AS.

- `POST /grafana` answered 401 with the old secret and 200 with the new one.
- A test of the `discord-bot` contact point, using the credential Grafana has stored, returned `success`. The bot posted it to `#bots` as message `1584701364200669385`.
- The `buildmed-devops-discord` contact point was unchanged, and `main is red` and `Landing CI failed` evaluated with health `ok` after the restart.

I then deleted the rollback copy of `.env` from the host. Nothing else about the bot changed: its Discord token, channel, image and Compose definition, and the `discord-bot` contact point definition, are as they were.

## Host cleanup

Before the edit I copied the live `docker-compose.yml`, `.env`, `contact-points.yaml`, `alphasec-united-alerts.yaml` and `prometheus.yml` into a staging folder on `monitor-01`. The last three were byte-identical to the versions in git, so git already holds them. The compose file is in `Backups/` with both secrets redacted. I then removed the staging folder and the copies from the host.

## Rollback

Restore the previous `docker-compose.yml`, `prometheus.yml`, `contact-points.yaml` and `alphasec-united-alerts.yaml` from git; remove `loki/`, `alloy/`, `grafana/dashboards/buildmed/` and the four new provisioning files; then `docker compose up -d --remove-orphans` and `docker kill -s HUP prometheus`. Remove `loki_data` and `alloy_data` if the logs are not wanted. On each Windows machine, uninstall `windows_exporter` from Apps and remove the firewall rule `windows_exporter 9182 from monitor-01`. Delete the UniFi policy above and the `#devops` webhook.

## Open

- `main is red` looks back 24 hours, as it did in Grafana Cloud. If `main` breaks and nobody pushes for a day, the alert clears while `main` is still red.
- Jedi PC's `E:` is at 15.6% free, so `Unreal drive low on space` will fire after one more large cook or package.
- Only `monitor-01`'s own containers ship logs. Other hosts, and Windows event logs, would each need Alloy of their own.
