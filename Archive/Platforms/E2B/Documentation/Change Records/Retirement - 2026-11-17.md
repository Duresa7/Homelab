# Retirement

**Created:** 2026-11-17  
**Last updated:** 2026-11-19

**Status:** Complete  
**Date:** 2026-11-17

I retired the E2B Embed trial eight days before its 2026-11-25 review and destroyed VM 113 `e2b-01` (`192.168.80.30`, SERVERS-A) on `grey-server`. The VM had been stopped since before the trust zone redesign. I kept no backup or snapshot of it; the deployment notes, configuration and build scripts stay in this archived folder.

## Removal

| Owner | Change and observed result |
|---|---|
| Nginx Proxy Manager | Through the authenticated API I deleted proxy hosts 39 `e2b`, 40 `api.e2b`, 41 `sandbox.e2b` and 42 `desktop.e2b.alphasecunited.com`, each returning `true`, then certificate 3 (`*.e2b.alphasecunited.com` and `e2b.alphasecunited.com`), which only those four used. The API then listed 24 hosts and certificates 1 and 2; `39.conf` to `42.conf` are gone and `nginx -t` passed. The staging script and its secret-reference file are deleted. |
| UniFi DNS | Deleted `e2b.alphasecunited.com` (`fa4e90f0…`), `api.e2b` (`0f41c33c…`), `sandbox.e2b` (`7e423abc…`) and `desktop.e2b` (`16d6e343…`). The controller then listed 30 records, none with `e2b`. |
| UniFi firewall | `Allow NPM to e2b-01 E2B` was already disabled in pass 2 of the trust zone redesign; it goes with the disabled-policy cleanup. No enabled policy names `192.168.80.30`. |
| Wazuh | `manage_agents -r 022` on `security-01`; `client.keys` and `agent_control -l` no longer list `e2b-01`. |
| ssh-mcp | Removed the `e2b_01` profile from `config/config.toml` and `config.unpinned.toml` on `docker-blue` (backups `*.bak-2026-11-17-e2b`) and from the tracked [config.toml](../../../../../Platforms/SSH%20MCP/Configuration/config.toml), then restarted the container. 25 profiles; the host and repository copies match by MD5 (`463aa44d…`), and the container came back healthy. |
| Ansible | Removed `e2b-01` from both inventories, from `host-access-baseline/tests/validate_project.py`, and from the target lists of the seven `ssh-key-automation` identities on `ansible-01` (backups in `/home/ansible/e2b-removal-bak-2026-11-17/`). Validators: `11 ai-agent hosts, 0 key-only host, 6 dkadi hosts` and `7 identities, 17 supported hosts, 0 unknown hosts`. The tracked inventory and validator files match `ansible-01` by MD5. |
| Proxmox | Saved `/root/113.conf.bak-2026-11-17-destroyed` on `grey-server`, then `qm destroy 113 --purge 1 --destroy-unreferenced-disks 1`. Both logical volumes (`vm-113-disk-0`, 4 MiB; `vm-113-disk-1`, 300 GiB) were removed; no backup job, replication job or HA resource named 113. Grey's `local-lvm` then read 31.32% used. |
| Records | Moved this platform folder and the [`e2b-01` provisioning record](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md) under `Archive/`, moved the VM's inventory block to [E2B 01 Archived Guest](../../../../Operations/Inventory/Galaxy/E2B%2001%20Archived%20Guest%20-%202026-11-17.md), and updated the living records that described E2B as current. |

## Left in place on 2026-11-17, and what became of it

- The `e2b-sandbox` agent skill: on 2026-11-19 I moved it in my `tools-and-scripts` repository from `ai-configs/skills/` to [`archive/ai-configs/skills/e2b-sandbox`](https://github.com/Duresa7/tools-and-scripts/tree/main/archive/ai-configs/skills/e2b-sandbox). I took it off the `ai-configs` skill list and deleted its two links in `~/.claude/skills` and `~/.agents/skills` on `ubuntu-dev`. The links in this folder now point at the archived copy.
- `ubuntu-dev`'s `~/.config/e2b/env` and the `~/.bashrc` line that loaded it were already gone when I checked on 2026-11-19. I uninstalled `@e2b/cli` 2.23.0 with `npm uninstall -g`, and `e2b` is no longer on the path.
- The UniFi client record for `e2b-01` and its fixed IP `192.168.80.30` were gone on 2026-11-19. A client search with offline clients included found nothing named `e2b`. The only client at that address is an offline `game-01` history entry, last seen 2026-09-12, with no fixed IP. `Allow NPM to e2b-01 E2B` is not among the controller's 67 policies, and no policy names `192.168.80.30`.
- The `wazuh-agent-deployment` inventory on `ansible-01`, which the table above did not cover, still listed `e2b-01`. I deleted its three lines on 2026-11-19, and `ansible-inventory --graph` now shows 13 targets without it.
- `FORBIDDEN_ADDRESSES` in the Prometheus target test still lists `192.168.80.30`. It is a guard, not a target, and stays.
- The Galaxy diagram still draws `e2b-01`. That is on the diagram item in the root [TODO](../../../../../TODO.md).

On 2026-11-19 nothing else named E2B: no VM 113, `-113-` volume, seed file, backup job, replication job or HA resource on `grey-server`. No `.bak` copies left on `grey-server`, `docker-blue` or `ansible-01`. No Wazuh agent or `client.keys` entry, and no ssh-mcp profile. No UniFi DNS record, and no record or tunnel hostname in Cloudflare.
