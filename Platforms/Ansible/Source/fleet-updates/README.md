# Fleet Updates

**Created:** 2026-07-20  
**Last updated:** 2026-12-19

I run two playbooks from `ansible-01` to keep the Linux fleet current. `os-update.yml` patches packages through apt or dnf, and `docker-compose-update.yml` pulls new images and recreates the compose stacks. Both use the same `ansible` account, the same key, and the same inventory style as `ssh-key-automation` next door.

## Scope

The inventory holds 11 running Linux guests for OS updates and 6 hosts with directly managed compose projects. The five Proxmox nodes, stopped guests, and every Windows host are absent on purpose. This automation patches guests, not hypervisors, and apt or dnf can't patch Windows. Keeping the Proxmox nodes out means a run here can never reboot a node that's holding the controller or another guest.

`os_update_targets` covers ansible-01, monitor-01, docker-main, docker-network, docker-blue, media-01, alpha-prod-01, app-01, edge-01, security-01, and splunk-siem. Ten run apt; splunk-siem runs dnf on Rocky Linux. The playbook detects which one per host from `ansible_facts.pkg_mgr`, so I don't group hosts by package manager. `ansible-01` uses a local connection so the controller doesn't depend on an SSH round trip to patch itself. A hostname assertion stops that local entry from patching the wrong runner if someone invokes this copy elsewhere.

`docker_compose_targets` covers docker-main (5 managed stacks), docker-network (1), docker-blue (1), media-01 (1), alpha-prod-01 (5), and monitor-01 (2), totaling 15 projects. On 2026-12-14 I moved `bookorbit`, `cli-proxy-api`, `dockhand` and `forgejo` from docker-main to docker-blue and removed App Portal's `deploy` project when I deleted it ([docker-main Apps Moved to docker-blue](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md)). All four went back to docker-main on 2026-12-15 once Grey's bare-metal move was off ([CLI Proxy API](../../../CLI%20Proxy%20API/Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md), [the other three](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md)). I removed `ollama` and `sure` from docker-main and `meshcentral` from docker-blue on 2026-12-14 when I retired them ([App Retirements](../../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md)). I removed `docker-mcp-gateway` from docker-blue on 2026-12-06 when I [retired the UniFi MCP](../../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/UniFi%20MCP%20Retirement%20-%202026-12-06.md), and `executor-v2` on 2026-12-09 when I [retired the self-hosted Executor](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md); `tests/validate_project.py` expects 19. On 2026-10-05 I brought the list back in line with `docker compose ls`: BookOrbit replaced BookLore, and Homarr, Sure, Dockhand, App Portal (project `deploy`, two Compose files) and MeshCentral joined. Docusaurus left the list the same day because its container has been stopped since 2026-09-22, and a fleet run must not be the thing that starts it again. I removed Homarr on 2026-11-01 when I [retired it](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md), and Homelab Dashboard on 2026-09-26. I removed the Portainer server and four Edge Agent projects on 2026-09-16. The media project requests the `vpn` profile so the update matches its deployed eight-container topology. cAdvisor follows `:latest` under the separate monitoring-exporters project, so those eight compose projects aren't duplicated here. Ollama keeps its tested release digest while still taking part in the same health-checked reconcile. TeamSpeak monitor has a private registry image; this inventory retains its existing `pull: never` setting. app-01 is left out because Coolify owns its two generated projects; a manual `docker compose up -d` would fight Coolify's own reconcile. The retired `teamspeak` project is absent so a fleet run cannot recreate server 01.

## os-update.yml

The play upgrades packages and never reboots unless I tell it to. On apt hosts it refreshes the cache and runs a safe upgrade with autoremove and autoclean. On dnf hosts it runs `name: '*' state: latest`. It sets `NEEDRESTART_MODE=l` so needrestart lists services instead of restarting them mid-run, and `DEBIAN_FRONTEND=noninteractive` so no prompt can hang the play.

Reboot handling is report-only by default. The play checks `/var/run/reboot-required` on Debian. On Rocky it tries the standalone `needs-restarting` helper, the dnf4 `dnf needs-restarting -r` subcommand, and `dnf5 needs-restarting --reboothint`. If none answer, a mismatch between the running and newest installed kernels can still prove that a reboot is needed. A matching kernel alone does not rule out another reason, so the play reports that fallback as inconclusive instead of returning a false negative.

Normal patching runs two guests at a time so concurrent package extraction doesn't saturate the shared guest-storage SSD. Pass `-e reboot=auto` to reboot flagged remote hosts one at a time. That path records the boot ID, schedules the reboot through a transient systemd timer outside the SSH session, waits for the guest to stop answering on TCP 22, waits for SSH to come back, proves the boot ID changed, and allows up to 5 minutes for systemd and startup health checks to settle. That last check waits for `systemctl is-system-running` to say `running`, so a host with an old failed unit stays `degraded` and fails the play even when the reboot itself worked; `security-01` did exactly that on [2026-10-06](../../../../Operations/Maintenance/Fleet%20Reboots%20-%202026-10-06.md). On a failure at that step, read the boot ID and `systemctl --failed` before treating it as a bad reboot. The local ansible-01 connection refuses automatic reboot. Override the package or reboot batch size with `-e os_update_serial=N`.

The wait for the SSH listener to drop is there so the reconnect can't race the shutdown. Without it, a guest still answering five seconds after the timer fires lets the reconnect succeed before the reboot starts, and the boot ID check then fails on a guest that reboots correctly. That wait uses a 120-second `reboot_drop_timeout` and never fails the play on its own, because a guest that reboots faster than it samples never looks down. The boot ID comparison is the actual proof.

```bash
cd /home/ansible/fleet-updates
export LANG=C.utf8 LC_ALL=C.utf8

# Preview the whole fleet, change nothing.
ansible-playbook playbooks/os-update.yml --check

# Patch the whole fleet, report reboots, reboot nothing.
ansible-playbook playbooks/os-update.yml

# Patch one host or group.
ansible-playbook playbooks/os-update.yml -e target=splunk-siem

# Patch and reboot one remote host when its check requires a reboot.
ansible-playbook playbooks/os-update.yml -e target=splunk-siem -e reboot=auto
```

Every host connects through the dedicated `ansible` account. Its sudo rule is `NOPASSWD: ALL`, so scheduled runs don't carry a sudo password or stop at an interactive prompt. Override the upgrade type with `-e apt_upgrade=full` for a dist-upgrade when I actually want new dependencies pulled in.

## docker-compose-update.yml

The play runs `docker compose pull` then `docker compose up -d` for each registry-backed stack listed on the host. It uses `community.docker.docker_compose_v2` with `pull: always` and `state: present`, which pulls every registry image then recreates only the containers whose image or config changed. An optional `profiles` list passes deployed compose profiles such as media-01's `vpn` profile. `teamspeak-monitor` sets `pull: never`. It has referenced `forgejo.alphasecunited.com/homelab-images/teamspeak-monitor:stable` since the 2026-09-15 cutover, so a pull would now resolve, but the image is built on its own host and published to that registry by hand. Publication stays a deliberate step instead of something a scheduled fleet run reaches through. The module still reconciles the project with `up -d`. The module becomes root because several projects protect their `.env` files from non-owner reads.

The module retries a failed registry pull up to three times, then passes `docker compose up -d --wait` with a 180-second default timeout. It returns the full `docker compose ps --all` state for each project, including stopped containers. The play asserts that each project has at least one container, every container is running, and every configured health check is healthy. Its own assertion failure names only the affected containers, not their commands or labels. A successful recap therefore proves both reconciliation and the settled state of every service in the 23 managed projects.

Each stack is pinned by `project_name` taken from `docker compose ls`, not from the directory name. immich runs as project `immich` out of `/opt/docker/immich-app`, so pinning the name keeps the update on the running project instead of starting a second one called `immich-app`.

## Floating image tags are the intended policy

Most managed projects track floating tags rather than fixed versions, and that's deliberate. Taking the newest image is the reason this play exists. On docker-main, Immich follows `v4` through `IMMICH_VERSION` in its `.env`, and CLI Proxy API runs my locally built image with `pull_policy: never`, so a fleet run only restarts it on the image already there. Nginx Proxy Manager on docker-network has been pinned to 2.15.1 since the 2026-09-25 incident, so a fleet run reconciles it without moving it. On monitor-01, Prometheus, Grafana, the Proxmox exporter, blackbox exporter, NUT exporter, and PeaNUT also run `:latest`. Stateful dependencies keep the application-supported references in their live Compose files: Immich's Valkey and PostgreSQL follow the Compose file attached to the current Immich release. BookOrbit, Dockhand and Ollama are pinned by digest, so a fleet run only moves them when I change the pin.

Be clear about what that buys and costs. A scheduled run can land a new major release without me reading its notes first, including on the monitoring stack that watches the rest of the fleet. The `--wait` behavior and the `ps --all` assertion are what catch it: a project whose containers don't come back running and healthy fails the play loudly instead of leaving a half-started stack. What they can't catch is an image that starts cleanly and behaves differently, such as a Grafana major that changes how a datasource or dashboard resolves.

cAdvisor stays out of this project because monitoring-exporters owns its installation and post-start metric checks. That project now pulls `ghcr.io/google/cadvisor:latest` across all eight Docker hosts in its `cadvisor_targets` group.

```bash
cd /home/ansible/fleet-updates
export LANG=C.utf8 LC_ALL=C.utf8

# Preview every stack on every compose host.
ansible-playbook playbooks/docker-compose-update.yml --check

# Update every stack on every compose host.
ansible-playbook playbooks/docker-compose-update.yml

# Update the stacks on one host.
ansible-playbook playbooks/docker-compose-update.yml -e target=docker-main
```

A `--check` run reports `changed=true` for every stack because `pull: always` can't know whether a pull would fetch a newer layer without pulling it. A real run reports `changed` only for stacks whose containers it actually recreated.

## Adding a host

For OS updates, add the host under `os_update_targets` with its `ansible_host` and `ansible_user`, then confirm the controller key already reaches it. For compose, add the host under `docker_compose_targets` and list its stacks under `compose_projects`, one entry per project with `name` and `project_src`. Add `profiles` only when the deployed project requires one or more compose profiles. Get the project name and path from `docker compose ls --format json`, using the `Name` field for `name` and the directory of `ConfigFiles` for `project_src`. Run `python3 tests/validate_project.py` and `ansible-playbook --syntax-check` before the first live run.

## Publication note

The copy in this repository uses `dkadi` in workload-owned compose paths on alpha-prod-01 and monitor-01. The copy deployed at `/home/ansible/fleet-updates` on `ansible-01` uses the accounts that own those directories.

## Semaphore

`semaphore/task-templates.yml` defines an optional web interface with an OS Updates view and a Docker Compose view, each carrying a dry-run template, a full-run template, and a single-target template. Semaphore isn't required; every operation runs from `ansible-playbook` directly.
