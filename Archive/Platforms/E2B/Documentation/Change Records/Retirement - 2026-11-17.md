# Retirement

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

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

## Left in place

- The `e2b-sandbox` agent skill, in the separate `ai-configs` repository, still documents this deployment as its self-hosted target, and `ubuntu-dev`'s `~/.bashrc` sources `~/.config/e2b/env`, which points at the deleted names. Pending my decision.
- The UniFi client record for `e2b-01` (MAC ending `64:2B`) and its fixed IP `192.168.80.30` go with the UniFi cleanup.
- `FORBIDDEN_ADDRESSES` in the Prometheus target test still lists `192.168.80.30`; it is a guard, not a target, and stays.
- The Galaxy diagram still draws `e2b-01`.
