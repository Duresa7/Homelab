# Guest Retirements

**Created:** 2026-12-14  
**Last updated:** 2026-12-14

**Change date:** 2026-12-14  
**Target:** VM 102 `kali-pen`, VM 114 `docker-admin` and VM 310 `HQ-WS001` on `grey-server`; VM 112 `hermes-01` on `red-server`

## Outcome

I destroyed four guests I no longer use, as the first clearing step of the [Grey bare-metal Ubuntu plan](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md). `kali-pen`, `HQ-WS001` and `hermes-01` were stopped. `docker-admin` was running with only its `cadvisor` container and no workload. I kept no backup of any of them. Galaxy now holds nine VMs, eight LXCs and three templates.

Hermes Agent ran only on `hermes-01`, so it is retired with it: [Hermes Agent Retirement](../../../../../Archive/Platforms/Hermes%20Agent/Documentation/Change%20Records/Retirement%20-%202026-12-14.md).

## Before

Read at about 5:30 PM EST. `docker ps -a` on `docker-admin` listed one container, `cadvisor` (`ghcr.io/google/cadvisor:latest`). `qm config` confirmed each guest's name and disks:

| Guest | Node | State | Volumes |
|---|---|---|---|
| VM 102 `kali-pen` | grey-server | stopped | `local-lvm:vm-102-disk-0` (EFI), `vm-102-disk-1` (100G); the Kali 2026.2 installer ISO from `local` attached as `ide2` |
| VM 114 `docker-admin` | grey-server | running | `local-lvm:vm-114-disk-0` (EFI), `vm-114-disk-1` (100G) |
| VM 310 `HQ-WS001` | grey-server | stopped | `ssd-lvm1:vm-310-disk-0` (EFI), `vm-310-disk-1` (64G), `vm-310-disk-2` (TPM) |
| VM 112 `hermes-01` | red-server | stopped | `local-lvm:vm-112-disk-0` (EFI), `vm-112-disk-1` (60G, 9.20% used) |

## Removal

| Owner | Change and observed result |
|---|---|
| Tailscale | `tailscale logout` on `docker-admin` exited 0, and `tailscale status` then read `Logged out.` |
| Proxmox | At 5:38 PM `qm shutdown 114 --timeout 120` stopped `docker-admin`. `qm destroy <vmid> --purge 1 --destroy-unreferenced-disks 1` for 114, 102 and 310 on Grey, then 112 on Red, each exited 0 and reported every volume `successfully removed`. `lvs` then found no `vm-102-`, `vm-114-`, `vm-310-` or `vm-112-` volume. `pvesm status` read Grey's `local-lvm` at 35.17% (539,616,623 KiB available), `ssd-lvm1` at 8.05% (1,765,281,816 KiB available), and Red's `local-lvm` at 45.27% (81,047,896 KiB available). `qm list` on Grey shows VMs 105, 109, 302 and 303 and templates 101, 300 and 9000; Red has no VM left, only CTs 106, 108 and 842. The Kali installer ISO stays in Grey's `local` storage. |
| Wazuh | `manage_agents -r 023` on `security-01` answered `Agent '023' removed.`, and `agent_control -l` no longer lists `docker-admin`. No other retired guest had an agent. |
| Prometheus | I removed `docker-admin`'s two targets (`192.168.50.180:9100` in `node`, `:9101` in `cadvisor`) from the tracked [prometheus.yml](../../../../../Platforms/Prometheus/Configuration/prometheus-config/prometheus.yml) and its entry from `Tools/inventory.py`, rebuilt the dashboards, and deleted `node-docker-admin.json`. The rebuild changed only the host counts in `containers.json` (nine cAdvisor hosts to eight) and `monitoring-health.json` (20 node_exporters to 19). `promtool check config` returned `SUCCESS`. I copied the files to `~/monitoring/` on `monitor-01`, which had matched the repository byte for byte, and sent Prometheus `SIGHUP`. The target API then listed 50 active targets, 48 up; the two down are `app-01`'s, stopped since 2026-12-13. |
| UniFi firewall | Deleted `Allow monitor-01 to docker-admin exporters` and `Allow HQ-WS001 to NPM HTTPS`. Both delete calls reported the connector's `body could not be read` failure after HTTP 200, and reading each back returned 404. I removed `192.168.80.22` from `Allow alpha-prod-01 and hermes-01 to NPM HTTPS` and renamed it `Allow alpha-prod-01 to NPM HTTPS`; the readback shows source `192.168.80.118` only, enabled, index 10000, logging on. The controller holds 65 user-defined policies, all enabled. |
| ssh-access | `hosts.remove` for `docker-admin` returned `removed: true`, and I wrote `exports.markdown` over the local `SSH Access.md`. `kali-pen`, `HQ-WS001` and `hermes-01` had no entry. |
| Ansible | I removed `hermes-01` and `docker-admin` from the tracked inventories of `fleet-updates`, `host-access-baseline`, `monitoring-exporters` and `ssh-key-automation`, and from the validators of the first three. Each live copy on `ansible-01` matched the repository before the edit, and I replaced it with the edited file. I also removed `docker-admin` from the untracked `wazuh-agent-deployment` inventory there. `grep` then found neither name in any of the five inventories. Validators: `fleet-updates` passed (`11 OS-update hosts, 6 compose hosts, 19 projects`), `monitoring-exporters` passed (`11 node_exporter hosts, 8 cAdvisor hosts`), `ssh-key-automation` passed (`18 supported hosts, 0 unknown hosts`). |
| Records | Moved the guests' detail blocks to [Retired Guests](../../../../../Archive/Operations/Inventory/Galaxy/Retired%20Guests%20-%202026-12-14.md). Moved the `hermes-01` and `docker-admin` provisioning records, `docker-admin`'s cloud-init seed files and the Hermes Agent platform folder under `Archive/`. Updated the Galaxy inventories, `Nodes.md`, and the Prometheus, Wazuh, Tailscale and UniFi records. |

## Open items

- `host-access-baseline`'s validator fails, and it failed the same way before this change: its approved `ai-agent` list predates `ts-router-01` and `ts-router-02`, which the inventory gained on 2026-11-26.
- I left the Active Directory side of `HQ-WS001` in place: its computer object, its Action1 and Entra device records, and `192.168.65.20` in `Allow Trusted to Identity RDP`, `Allow docker-blue to Identity SSH and RDP` and `Allow Identity to MeshCentral`.
- I still need to forget the UniFi clients and fixed-IP reservations for `docker-admin` (`192.168.50.180`), `hermes-01` (`192.168.80.22`), `HQ-WS001` (`192.168.65.20`) and `kali-pen` in the UniFi interface, since the API does not cover them.
- I still need to confirm that `docker-admin` is gone from the Tailscale admin console's machine list.
- Grafana's file provider has `disableDeletion: false`, so it should drop the `node-docker-admin` dashboard at its next scan. I have not checked that in Grafana.
- The diagrams still draw these guests. That is on the diagram item in the root [TODO](../../../../../TODO.md).
