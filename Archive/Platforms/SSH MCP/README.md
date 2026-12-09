# SSH MCP

**Created:** 2026-10-31  
**Last updated:** 2026-12-06

**Retired on 2026-12-06.** The container, its keys and the Executor `ssh` app are gone, and its key is off every host. Agent work now runs from `ubuntu-dev` as `ssh dkadi@<host>` with passwordless sudo: [Retirement](Documentation/Change%20Records/Retirement%20-%202026-12-06.md). The rest of this page describes the service as it ran.

I ran [ssh-mcp](https://github.com/tufantunc/ssh-mcp) on `docker-blue` as the agents' SSH path into the lab. It replaced SSH Manager MCP on 2026-10-31 and kept the same 26 servers under the same names. On 2026-11-04 I added `hermes_01`, and on 2026-11-05 the live configuration held 26 profiles. On 2026-11-10 I renamed `parrot_os_mac` to `macbook_pro`, and on 2026-11-11 I removed `win11_dev` with its VM, leaving 25 profiles. Agents reach it through [Executor](../../../Platforms/Executor/README.md) as the `ssh` app.

## Current State

| Item | Value |
|---|---|
| Version | ssh-mcp 2.22.0 from npm, installed into `node:22-slim` by the tracked [Dockerfile](Configuration/Dockerfile) |
| Image | `homelab/ssh-mcp:2.22.0`, built on `docker-blue` |
| Host | `docker-blue` (CT 108, `192.168.40.39`) |
| Endpoint | `http://192.168.40.39:8813/`, Streamable HTTP at `POST /`, bearer token required; `GET /health` is open |
| Live Compose path | `/opt/docker/ssh-mcp/docker-compose.yml` |
| Live configuration | `/opt/docker/ssh-mcp/config/config.toml`, UID 65532, mode 0600 in a 0700 directory |
| Secrets | `/opt/docker/ssh-mcp/ssh-mcp.env` (bearer token and 13 sudo passwords since 2026-11-26), root-only at mode 0600, read by Docker at start; `keys/ssh-mcp-docker-blue` and the older `keys/id_ed25519`, owned by the container user (UID 65532) at mode 0400 in a 0700 directory |
| Keys | 23 profiles use ssh-mcp's own key, `ssh-mcp@docker-blue` (`SHA256:5fpN5ohzWrZ8…`): 18 since 2026-11-17, `docker_admin` since 2026-11-19, the two Tailscale routers since 2026-11-26, `jedi_pc` since 2026-11-30 and `app_01` since 2026-12-06, with no source restriction since the evening of 2026-11-17 ([SSH Key Source Locks Removed](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)). The 6 profiles whose hosts were off still use `id_ed25519`, the `ai-agent@ubuntu-dev` key, until each host gets the new key: `hermes_01`, `hq_dc02`, `hq_mgt01`, `obipc`, `macbook_pro`, `surface_pro`. On 2026-12-06 I started `app-01`, ran `ssh-identity-onboard.yml` on `ansible-01` for identity `ssh-mcp` with `ssh_target_hosts` set to `["app-01"]` (`changed=1`, `failed=0`), changed the profile's `keyRef`, and ran the install script, which reported `profiles: 29`, `pins: 29`, `sudo passwords: 13`; the `HUP` reload logged `Profiles: changed app_01 (keyRef).`, and `run-command` returned `app-01` and `dkadi`, `privileged-command` `root`. The new key exists only on `docker-blue`; the install script recreates only `id_ed25519`. [Trust Zone Redesign Pass 3](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md) |
| Audit log | `/opt/docker/ssh-mcp/data/ssh-mcp/audit.log`, one JSON record per command, rotated at 100 MB with ten files kept |
| Profiles | 29 since 2026-11-30, when I added `jedi_pc` for Jedi PC on ssh-mcp's own key with no sudo password; the install script reported `profiles: 29`, `pins: 29`, `sudo passwords: 13`, the reload log `Profiles: added jedi_pc.`, and `run-command` returned `jedi-pc\dures`. Its default SSH shell is `cmd.exe`, not PowerShell ([Jedi PC Profile Added](Documentation/Change%20Records/Jedi%20PC%20Profile%20Added%20-%202026-11-30.md)). 28 from 2026-11-26, when I added `ts_router_01` and `ts_router_02` for the two Tailscale subnet routers, on ssh-mcp's own key with password-backed sudo; the install script reported `profiles: 28`, `pins: 28`, `sudo passwords: 13`, and after the container was recreated both returned `dkadi` from `run-command` and `root` from `privileged-command` ([Full Rollout and Subnet Routers](../../../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md#10-ssh-key-automation-and-ssh-mcp)). 26 from 2026-11-19, when I added `docker_admin` on ssh-mcp's own key with no sudo password; the install script reported `profiles: 26`, `pins: 26`, `sudo passwords: 12` and the reload log `Profiles: added docker_admin.` ([docker-admin Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md)). 25 from 2026-11-17, when I removed `e2b_01` with `e2b-01`; 26 on 2026-11-11; the install script reported `profiles: 26`, `pins: 26`, `sudo passwords: 12` after `e2b_01` was added, and `list-connections` listed 26. `hermes_01` was added on 2026-11-04: [hermes-01 Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/hermes-01%20Provisioning%20-%202026-11-04.md). `e2b_01` was added on 2026-11-11, with host keys read through the guest agent and the container recreated through Ansible: [e2b-01 Provisioning](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md#3-ssh-mcp) |
| Profile renames | 2026-11-10: `parrot_os_mac` became `macbook_pro`. I changed the `name` line in the tracked config, in `config.unpinned.toml` and in the live config, leaving the pin, host and key untouched, then sent `HUP`. The log printed `Profiles: added macbook_pro; removed parrot_os_mac.`, `list-connections` still showed 26 profiles, and the live config kept UID 65532 and mode 0600. The profile has no sudo password, so `ssh-mcp.env` did not change. The Mac was off, so the new name is untested against the host. Hermes's `homelab-ops` skill on `hermes-01` and its [tracked copy](../Hermes%20Agent/Configuration/skills/homelab-ops/SKILL.md) use the new name |
| Profile renames, 2026-11-25 | `andor_parrot_os_pc` became `andor` when the desktop moved from Parrot Security to Windows 11 Pro: user `dures`, Windows host keys pinned, its sudo password removed from `ssh-mcp.env`, container recreated. `run-command` returned `andor\dures`. [Andor Profile Moved to Windows](Documentation/Change%20Records/Andor%20Profile%20Moved%20to%20Windows%20-%202026-11-25.md) |
| Profile removals | 2026-11-11: `win11_dev`, after I deleted VM 103. I removed its block from the tracked config, `config.unpinned.toml` and the live config with a script that checks every other profile parses back identical, then sent `HUP`. The log printed `Profiles: removed win11_dev.`, `list-connections` showed 25 profiles, and the live config kept UID 65532 and mode 0600. `ssh-mcp.env` held nothing for it. [win11-dev Removal](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Removal%20-%202026-11-11.md) |
| Tools | 15 |
| Restart policy | `unless-stopped` |

The bearer token is in my password manager as `SSH MCP Bearer Token - docker-blue`. Executor's `ssh` app holds it as an encrypted app account, and the deploy script submitted it without it passing through an MCP call.

## Access Model

Every profile is `role = "admin"` on one custom tier, `homelab`, which holds all four command classes: `read-only`, `safe`, `destructive` and `privileged`. `approvalMode = "auto"`, so nothing waits for approval. That matches the unrestricted SSH Manager setup it replaced, where I am the confirmation step.

Since 2026-12-06 `dkadi` holds passwordless sudo on every running Linux guest, so the stored sudo passwords are no longer what gets these profiles to root ([change record](../../../Platforms/Ansible/Documentation/Change%20Records/dkadi%20Passwordless%20Sudo%20and%20Node%20Accounts%20-%202026-12-06.md)). Before that, the profiles reached root the way SSH Manager did: direct root login on the five Proxmox nodes and `docker-main`; passwordless sudo on `ansible-01`, `ubuntu-dev`, `media-01` and `docker-admin`; password-backed sudo on `alpha-prod-01`, `app-01`, `docker-blue`, `docker-network`, `edge-01`, `hermes-01`, `monitor-01`, `security-01`, `splunk-siem`, `surface_pro`, `ts-router-01` and `ts-router-02`. The five Windows profiles log in as `Administrator` on HQ-DC01, HQ-DC02 and HQ-MGT01, `local-obipc` on ObiPC and `dures` on Andor. `macbook_pro` uses `dkadi`.

ssh-mcp refuses a fixed list whatever the policy grants, and no setting removes it: `shutdown`, `reboot`, `halt`, `poweroff` and `eval` as commands; `rm -rf /`, `mkfs`, `dd of=/dev/`, `iptables -F`, a recursive `chmod 777 /` or `chown /`, `curl | sh`, fork bombs; and any write that names `/etc/cron*`, `/etc/systemd` or an `authorized_keys` file through a redirect, `tee`, `cp`, `mv`, `install`, `dd of=` or an upload. On 2026-10-31 `reboot` and `tee /etc/systemd/system/x.service` were both refused with `POLICY_DENIED`.

Every host key is pinned. [pin-host-keys.py](Scripts/pin-host-keys.py) writes a `trustedHostKey` into each profile from `/opt/docker/ssh-mcp/known_hosts`, which came from SSH Manager's verified store, and the server runs with `--hostKeyMode=strict`, so an unpinned or changed key refuses the connection. The pins are not tracked here.

## How It Differs from SSH Manager

- Commands reach the host's own shell unchanged. SSH Manager re-encoded Windows commands and ate every `$`; ssh-mcp does not, and the Windows hosts' shell is PowerShell 5.1.
- `privileged-command` wraps the whole command in `sudo -S sh -c`, so a `;` chain runs as root throughout.
- No tunnels, rsync, backup, database or health-check helpers: SSH Manager had 37 tools and ssh-mcp has 15. `run-command` covers the commands those helpers ran.
- A command runs for up to 240 seconds and Executor's `ssh` app waits 280. The 60-second ceiling Executor 1 imposed is gone.
- `monitor_01` connects directly. ssh-mcp's ProxyJump through `ansible_01` failed its handshake with `incomplete message` in monitor-01's sshd log, and `docker-blue` reaches `192.168.73.2:22` directly.

## Records

- [Retirement - 2026-12-06](Documentation/Change%20Records/Retirement%20-%202026-12-06.md)
- [Trust Zone Redesign Pass 3 - 2026-11-17](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md): ssh-mcp's own key on 18 profiles
- [Deployment and SSH Manager replacement - 2026-10-31](Documentation/Change%20Records/Deployment%20and%20SSH%20Manager%20Replacement%20-%202026-10-31.md)
- [Runbook](Documentation/Runbook.md)
- [Compose reference](Configuration/docker-compose.yml), [Dockerfile](Configuration/Dockerfile), [configuration without pins](Configuration/config.toml)
- [Install script](Scripts/install-on-docker-blue.sh), [host-key pinning](Scripts/pin-host-keys.py)
- [Fleet smoke test](Tests/fleet-smoke.mjs)
- [Executor 2 migration](../Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md), which created the `ssh` app
- [Docker MCP Gateway](../../../Platforms/Docker%20MCP%20Gateway/README.md), where SSH Manager ran until 2026-10-31

## Upstream

- [Repository](https://github.com/tufantunc/ssh-mcp) and [security model](https://github.com/tufantunc/ssh-mcp/blob/main/SECURITY.md)
- [npm package](https://www.npmjs.com/package/ssh-mcp)
