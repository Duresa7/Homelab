# Prometheus Runbook

**Created:** 2026-07-13  
**Last updated:** 2026-12-21

## Health Check

On `monitor-01`, the stack is healthy when the Compose project's eight containers run (six until `loki` and `alloy` joined on 2026-12-21), readiness succeeds, the configuration passes `promtool`, and both assertions exit zero. cAdvisor is not one of those six: it is an extra container belonging to the Ansible project at `/opt/docker/cadvisor`, so `docker compose ps` here won't list it. Check it with `docker ps` or through its target in the assertion. Nine containers run on the host altogether, the monitoring six plus cAdvisor, `peanut` and `hawser`; I verified all nine on 2026-09-27.

```bash
sudo docker compose -f ~/monitoring/docker-compose.yml ps
curl -fsS http://127.0.0.1:9090/-/ready
curl -fsS http://127.0.0.1:3000/api/health
sudo docker exec grafana wget -qO- http://loki:3100/ready
sudo docker exec prometheus promtool check config /etc/prometheus/prometheus.yml
curl -fsS http://127.0.0.1:9090/api/v1/targets | python3 assert_targets.py
python3 assert_dashboard_queries.py ~/monitoring/grafana/dashboards
```

[assert_targets.py](../Tests/assert_targets.py) checks that all 54 expected targets are present and `up`, keyed on scrape URL with the `job` and `host` labels verified. [assert_dashboard_queries.py](../Tests/assert_dashboard_queries.py) walks a whole directory of dashboards and runs every query (1,466 across the 27 on 2026-09-15), failing on any that errors or comes back empty. Panels that are correct when empty are listed in `Tests/allow-empty.json`, which the builder generates, so a panel designed to be empty when healthy registers itself. Upload the scripts temporarily and remove the remote copies afterward, or run them from a workstation against `http://192.168.73.2:9090`. `assert_dashboard_queries.py` reads `allow-empty.json` from beside itself and falls back to one stale title without it, turning any of them that is empty at the time into a failure. Send `Tests/allow-empty.json` up with the scripts and remove it with them, or run that assertion from the repository.

Do not treat a successful file copy or a HUP signal as proof of reload. Verify the target API.

## Change the Target Set

1. Edit [Configuration/prometheus-config/prometheus.yml](../Configuration/prometheus-config/prometheus.yml) first.
2. Upload it to a candidate path under `/home/dkadi/monitoring/`.
3. `docker cp` the candidate into the container and run `promtool check config` against it.
4. Write the candidate into `/home/dkadi/monitoring/prometheus-config/prometheus.yml`.
5. Send `docker kill -s HUP prometheus`.
6. Wait at least one scrape interval for the job in question, then run the target assertion and remove candidate files.

The inode dance this runbook used to prescribe is gone. `/home/dkadi/monitoring/prometheus-config/` is bind-mounted as a **directory**, so a replaced file is visible to the container and `mv`, `sed -i`, and redirection all work. The single-file mount it replaced pinned the inode at container start and swallowed three reloads: 2026-07-13, again on 2026-07-28, and again on 2026-08-06, each time reporting success while serving the old configuration. A restart is no longer required for a configuration change, but still verify through the target API rather than trusting the HUP.

Adding a target on another VLAN needs a UniFi policy from `AlphaSec-Observability` (MONITOR-A, VLAN 73) to that zone, and may need a rule in the Proxmox cluster firewall as well. Both layers enforce independently: on 2026-07-25 the UniFi policy for NUT was in place and the path stayed blocked until `/etc/pve/firewall/cluster.fw` was addressed on 2026-07-26. Build a `cluster.fw` candidate outside `/etc/pve`, check it before installing, then `pve-firewall compile`; new accepts must sit above the trailing `IN DROP` rules. Check the `pve_svc_clients` IPSet too when the Proxmox exporter moves. Test reachability from `monitor-01` with `curl` before adding the target, so a failure is a firewall problem rather than a mystery.

## Change a Dashboard

The dashboard JSON is generated. Editing a file under `Configuration/grafana/dashboards/` is wasted work;
the next build overwrites it.

1. Change `Tools/build_dashboards.py`, `Tools/dashlib.py` or `Tools/inventory.py`. See
   [Tools/README.md](../Tools/README.md) for which file does what.
2. `python3 Tools/build_dashboards.py`
3. `python3 Tests/assert_dashboard_layout.py Configuration/grafana/dashboards` (offline); catches overlapping
   panels and anything past column 24, which Grafana accepts and then silently reflows.
4. `python3 Tests/assert_dashboard_queries.py Configuration/grafana/dashboards http://192.168.73.2:9090`;
   runs every query and fails on any that error or come back empty unexpectedly.
5. Upload `dashboards/` to `~/monitoring/grafana/` on `monitor-01` and `chmod 0644` the files.
6. Wait 30 seconds. Grafana re-reads both provider directories on its own interval, so no restart is needed.

Changing `provisioning/dashboards/homelab.yaml` is the exception: provider configuration is read at startup,
so it needs `docker restart grafana`. A restart is enough; no recreate, and it preserves the environment.

Verify a provisioning change by checking that the dashboards actually registered, rather than trusting a
clean log. Grafana 13 keeps them in unified storage, not the old `dashboard` table:

```bash
sudo docker cp grafana:/var/lib/grafana/grafana.db /tmp/g.db && sudo chown $USER /tmp/g.db
python3 - <<'EOF'
import sqlite3, json
c = sqlite3.connect("file:/tmp/g.db?mode=ro", uri=True)
for _, res, name, value in c.execute('select "group", resource, name, value from resource'):
    if res == "dashboards":
        print(name, json.loads(value)["spec"]["title"])
EOF
rm -f /tmp/g.db
```

Provisioned dashboards are read-only in the browser by design. `"editable": true` in the JSON only keeps
panel-edit and Explore reachable so a query can be read; provisioning still refuses to save.

## Change Alert Rules

The alert rules live in `Configuration/grafana/provisioning/alerting/alphasec-united-alerts.yaml`. Change the versioned file first, validate every PromQL expression against the live Prometheus API, upload the file under `~/monitoring/grafana/provisioning/alerting/`, and restart Grafana with `docker restart grafana`. Alerting provisioning is not re-read on an interval, and the authenticated `POST /api/admin/provisioning/alerting/reload` needs the Grafana administrator credential, which the host does not hold; I restarted Grafana for the 2026-09-03, 2026-09-14 and 2026-09-18 rule changes. A clean restart is not the final proof: confirm the Grafana log records `finished to provision alerting`, that all 23 rule UIDs remain present, and that no rule instance holds an evaluation error.

Delivery is `contact-points.yaml` in the same directory: one webhook contact point into the `alert-bot` container and the root policy that routes to it. Its bearer secret is `$ALERT_BOT_SECRET`, which Grafana reads from its environment, which Compose reads from the untracked mode-0600 `.env` beside `docker-compose.yml`. Changing that secret means recreating both `grafana` and `alert-bot`. Do not call a delivery change complete until one throwaway rule has fired and its message has appeared in `#bots`.

## BuildMed Folder

The `BuildMed` folder (UID `buildmed`) has its own dashboard provider, datasources, rules and contact point, set up in [BuildMed Monitoring, Loki and Build Machine Exporters - 2026-12-21](Change%20Records/BuildMed%20Monitoring%2C%20Loki%20and%20Build%20Machine%20Exporters%20-%202026-12-21.md).

- **Routing.** Any rule carrying `team: buildmed` goes to `buildmed-devops-discord`, the BuildMed Discord's `#devops` channel, and never reaches `#bots`. A new BuildMed rule needs that label; a homelab rule must not carry it.
- **GitHub token.** `BUILDMED_GITHUB_TOKEN` in `.env` is a fine-grained, read-only token on the BuildMed org. It expires on 2027-12-21, and the rule `GitHub token expires soon` posts to `#devops` from 14 days before, repeating every three days. Renewal is [below](#renew-the-buildmed-github-token). A missing or expired token turns both `buildmed-ci` rules into `DatasourceError` alerts in `#devops`.
- **Build machines.** Jedi PC and Andor run `windows_exporter` as an automatic service on TCP 9182, open only to `192.168.73.2` in each machine's Windows firewall and in the UniFi policy `Allow monitor-01 to build machine windows_exporter`. Regenerate their dashboard with `python3 Tools/build_buildmed_dashboard.py`.
- **Webhook.** `BUILDMED_DISCORD_WEBHOOK` in `.env` is the `#devops` webhook `Grafana (self-hosted)`. If it is deleted or reset in Discord, put the new URL there and recreate Grafana.

## Change a Secret in .env

Every secret below lives in `/home/dkadi/monitoring/.env` on `monitor-01`, mode 0600. Never print that file. To see which keys it holds, mask the values: `sed 's/=.*/=<masked>/' ~/monitoring/.env`. `docker compose config` and `docker inspect` print the same secrets in full, so do not run them bare; `docker compose config -q` validates without printing.

Define this helper in a `bash` session on `monitor-01`. It prompts without echo, so the value stays out of the screen, the shell history and the process list, and it changes only the named key:

```bash
cd ~/monitoring
set_env() {
  local v; read -rsp "$1: " v; echo
  [ -n "$v" ] || { echo "empty, nothing changed"; return 1; }
  ( umask 077; grep -v "^$1=" .env > .env.new; printf '%s=%s\n' "$1" "$v" >> .env.new )
  mv .env.new .env; stat -c '%a %n' .env
}
```

### Rotate the Discord bot token

1. In the Discord developer portal, open the **Anubis AS** application, then **Bot > Reset Token**. The old token stops working at once, so the bot is silent until step 3.
2. Save the new token in the password manager.
3. On `monitor-01`: `set_env DISCORD_TOKEN`, paste, then `sudo docker compose up -d --no-deps alert-bot`. Grafana does not use this value.
4. `sudo docker logs --since 2m alert-bot` must show `discord ready as Anubis AS`, and `sudo docker ps --filter name=alert-bot` must read `healthy`.
5. In Grafana, open **Alerting > Contact points > discord-bot**, send a test, and confirm it appears in `#bots`.

### Rotate the alert-bot shared secret

Grafana and the bot must hold the same value, so both are recreated together.

1. On `monitor-01`, generate the value straight into `.env`, so it is never shown. A password manager copy is optional, since the value can always be regenerated.

   ```bash
   cd ~/monitoring
   ( umask 077; cp -p .env .env.rollback
     grep -v '^ALERT_BOT_SECRET=' .env > .env.new
     { printf 'ALERT_BOT_SECRET='; openssl rand -hex 32; } >> .env.new )
   mv .env.new .env; stat -c '%a %n' .env
   ```

2. `sudo docker compose up -d --no-deps alert-bot grafana`.
3. Wait for `curl -fsS http://127.0.0.1:3000/api/health` to answer and for `alert-bot` to read `healthy`.
4. Send the same `discord-bot` contact point test and confirm it appears in `#bots`. A mismatch shows as `rejected webhook` in `sudo docker logs alert-bot`.
5. If the test fails, restore with `mv .env.rollback .env` and repeat step 2. If it passes, `rm .env.rollback`.

Last rotated on 2026-12-21.

Splunk needs no change: `/splunk` checks the source address, not this secret.

### Renew the BuildMed GitHub token

The current token expires on 2027-12-21.

1. At `https://github.com/settings/personal-access-tokens`, regenerate the token, or create a fine-grained one with BuildMed as resource owner and read-only Actions, Contents, Metadata, Pull requests and Issues. Give it no write permission.
2. On `monitor-01`: `set_env BUILDMED_GITHUB_TOKEN`, paste, then `sudo docker compose up -d --no-deps grafana`.
3. Check that `GET /api/datasources/uid/buildmed-github/health` returns `Data source is working`, that the DevOps dashboard fills, and that `main is red` and `Landing CI failed` evaluate without an error.
4. In `buildmed-alerts.yaml`, set the new expiry in the `buildmed-github-token-expiry` rule: the timestamp in `expr`, from `date -u -d 2027-12-21 +%s` with the new date, and the date in the summary and the file header. Upload it and run `sudo docker restart grafana`.
5. Update the expiry date in this runbook, and delete the old token in GitHub if it was not regenerated in place.

## Logs

Loki keeps 30 days of every container's output on `monitor-01`, shipped by Alloy. Query it in Grafana's Explore with the `loki` datasource, for example `{container="grafana"} |= "error"`. Neither container publishes a port; from the host, reach Loki through another container, as in the health check above. `sudo du -sh /var/lib/docker/volumes/monitoring_loki_data` shows its disk use, which was 2.9 MB on the first day.

## Silence Alerts for Planned Downtime

For a host I take down on purpose, silence its notifications in Grafana rather than editing a rule or removing a target. A silence mutes delivery only: the rule keeps evaluating, the dashboards keep showing the host as down, and nothing under `Configuration/` changes. It lives in Grafana's alertmanager state, so it needs no restart, and it expires on its own.

Create it with the Grafana administrator login, from **Alerting > Silences > New silence** or `POST /api/alertmanager/grafana/api/v2/silences`. Stage the login in a mode-0600 curl configuration file passed with `-K`, never in a command argument. Two silences cover a host, because silence matchers are ANDed and the guest rule labels a VM by its Proxmox `name` rather than `host`:

- `host="<host>"`, for every host-labelled rule, `Host is down` included.
- `alertname="VM or container is down"` and `name="<guest name>"`, for a VM or LXC.

Set an end time and a comment saying why. Verify with `GET /api/alertmanager/grafana/api/v2/alerts`: the host's alerts should read `suppressed` with the new silence ID in `silencedBy`, and other hosts' alerts should not. When the host is back, expire both silences early with `DELETE /api/alertmanager/grafana/api/v2/silence/<id>` and confirm its targets are `up`. The first use was [app-01 Maintenance Silence - 2026-10-11](Change%20Records/app-01%20Maintenance%20Silence%20-%202026-10-11.md).

## Rollback

The relocation deleted the old host-side backups with the retired stack. Roll back the current service by rebuilding from [Configuration](../Configuration/) on a prepared host, creating a new untracked mode-0600 `pve.yml`, and starting the Compose project. Then check readiness, run `promtool`, and verify the intended target set.

`GF_DATABASE_WAL` is gone. I removed it from the repository Compose file on 2026-08-04, but the live Compose file kept the line: the 2026-08-31 fleet pull recreated Grafana from that live file, and a 2026-09-01 inspection still found one matching environment entry. The 2026-09-02 Discord alert bot deployment put the versioned file on the host and recreated Grafana from it, which is what removed it. The versioned Compose file now carries only a comment saying the variable is deliberately absent. Checked again on 2026-09-14: the running container holds zero `GF_DATABASE_WAL` environment entries, and no `grafana.db-wal` or `grafana.db-shm` sits beside the database. I confirmed the database state on 2026-08-04: the variable was `true`, SQLite header bytes 18 and 19 were `1 1`, and only `grafana.db` existed, with no `-wal` or `-shm` sidecar. `grafana.db` was therefore the whole database at that measurement. Check again before relying on that: if `grafana.db-wal` and `grafana.db-shm` exist beside it, WAL is on and all three files travel together, or stop the container first so SQLite checkpoints the log back into the main file. The measured history is in [issue 4](Troubleshooting/Grafana%20SQLite%20Locks%20Under%20Its%20Own%20Housekeeping%20-%202026-07-26.md).

The old `grafana.db` and Prometheus TSDB were deleted by design during the relocation and have no project backup. Rebuilding starts with a fresh database and the provisioned datasource and dashboard from git. To roll back only the current provisioning layer, restore the prior versioned files and recreate Grafana.

The complete relocation and rebuild rollback are in [Monitoring Relocation to monitor-01 - 2026-07-26](Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md#rollback).

## Exporter Rollout

Exporters are installed from `ansible-01`, not by hand:

```bash
cd /home/ansible/monitoring-exporters
export LANG=C.utf8 LC_ALL=C.utf8

python3 tests/validate_project.py
ansible-playbook playbooks/node-exporter.yml --check
ansible-playbook playbooks/node-exporter.yml
ansible-playbook playbooks/cadvisor.yml
```

Both playbooks are idempotent and verify what they installed rather than trusting the package manager: `node-exporter.yml` asserts the version the running exporter reports, and `cadvisor.yml` compares the containers cAdvisor registered against the containers Docker reports running, failing on a mismatch. Pass `-e target=<host>` for a single host and `-e cadvisor_state=absent` to remove cAdvisor.

cAdvisor follows `ghcr.io/google/cadvisor:latest`, v0.60.6 on `monitor-01` on 2026-09-24. Do not move it back to `gcr.io/cadvisor/cadvisor`: that registry stops at v0.55.1, and anything before v0.60.5 registers zero containers on the hosts using Docker's `overlayfs` driver. Full detail is in the [project README](../../Ansible/Source/monitoring-exporters/README.md).

## User Endpoints

- Homelab Overview: `https://grafana.alphasecunited.com/d/homelab-overview`
- A host's own dashboard: `https://grafana.alphasecunited.com/d/node-<host>`, for example `/d/node-red-server`
- The other nine topic dashboards are in the `Homelab` folder and in the header dropdown on every board
- Prometheus: `https://prometheus.alphasecunited.com/`; direct fallback `http://192.168.73.2:9090/`
- Grafana: `https://grafana.alphasecunited.com/`; direct fallback `http://192.168.73.2:3000/`

Exporter endpoints on 9100, 9101, 9102, 9115, 9221, and 9995 are backend services. Query them through Prometheus except during diagnostics.

Prometheus starts with `--web.external-url=https://prometheus.alphasecunited.com`. Grafana uses `GF_SERVER_DOMAIN`, `GF_SERVER_ROOT_URL`, and HTTP behind NPM. NPM at 192.168.85.2 is the routine cross-zone source to TCP 3000 and 9090 on `monitor-01`; Jedi PC has the separate break-glass path. Port 443 to `security-01` remains for Wazuh.

The Grafana administrator credential is held outside this repository. Retrieve it from the password manager's CLI; Prometheus itself has no authentication.
