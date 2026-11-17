# ubuntu-dev Move to Secure

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, about 11:50 to 13:30 EST  
**Status:** Applied and verified. Open items below.  
**Previous record:** [Trust Zone Redesign Pass 3](Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md)  
**Affected systems:** VM 105 `ubuntu-dev`; UniFi Network 11.0.102; the Proxmox Datacenter firewall; `C-SRV-SSH-Scope`; ssh-mcp; both Ansible projects; Prometheus on `monitor-01`; Andor-ParrotOS-PC's mount of the Samba share

## Decision

The trust zone plan kept `ubuntu-dev` in Core with a written list of extra grants. I decided instead to put it on Secure (VLAN 50) with my admin devices, so it reaches what they reach and the per-host exceptions for it go away. It runs the AI agents, so it now carries the Admin zone's full reach; I accepted that.

`ubuntu-dev` is now `192.168.50.179`, static, NIC `ens19` (Proxmox `net1`, tag 50). `192.168.40.179` is gone.

## Backup

`unifi-11.0.102-ubuntu-dev-move-2026-11-17.unf`, taken at 11:53 before the first change, 284,160 bytes, SHA-256 `5f40e06085dbda2664d2283a9f2d7d04bb7c8448d80b998596635c52ccd92dc5`, on `docker-blue` in `~/backups/unifi/`, mode 0600. Every file I edited on a host has a `.bak-2026-11-17-move` copy beside it, or in `/root` where noted.

## How it ran

T3 runs on `ubuntu-dev` (`t3 serve` on port 3773) and Jedi PC was connected to it at the old address, so a hard switch would have cut the session. The move ran in two steps, with both addresses live in between.

**Step 1, both addresses.**

1. `Proxmox-Trunk` no longer excludes Secure, so VLAN 50 reaches the five node ports. It still excludes Management, IoT and Trusted.
2. `qm set 105 --net1 virtio,bridge=vmbr0,tag=50,firewall=1`. NetworkManager first took a DHCP lease on it (`192.168.50.204`); I deleted that connection.
3. New netplan file for `ens19`, `192.168.50.179/24`, with source-based routing rules (tables 140 and 150) so a reply always left on the interface its request came in on. Applied under a five-minute auto-revert, then confirmed.
4. UniFi fixed IP `192.168.50.179` for the new MAC, client name `ubuntu-dev-secure`.
5. Each dependant changed to accept both addresses, then the default route moved to `ens19`, again under an auto-revert.

**Step 2, after I confirmed T3 and the Jedi PC share on the new address.** Andor's mount was remounted, `net0` was deleted from VM 105 under an auto-restore timer on `grey-server`, the netplan was reduced to `ens19` alone, and every reference to `192.168.40.179` came out.

## What changed

| System | Change |
|---|---|
| UniFi port profile | `Proxmox-Trunk` excludes Management, IoT and Trusted; Secure removed from the list |
| UniFi policies | `192.168.40.179` out of `Allow Automation SSH to AlphaSec-Servers`, `… to Dmz`, `Allow Automation to Security SSH` and `Allow Automation to Proxmox SSH`. `Allow Automation to Identity SSH (Core)` and `Allow docker-blue and ubuntu-dev to Identity RDP` now name `docker-blue` alone and are renamed `Allow docker-blue to Identity SSH (Core)` and `Allow docker-blue to Identity RDP`. `Allow ubuntu-dev to Proxmox GUI and SPICE` and `Allow ubuntu-dev to Printer` disabled, as the Admin allow-alls cover both. New: `Allow monitor-01 to ubuntu-dev node exporter`, TCP 9100 from `192.168.73.2` to `192.168.50.179` |
| UniFi objects | `AG-Automation-Hosts` holds `192.168.40.39` only |
| Proxmox `cluster.fw` | `192.168.40.179 # ubuntu-dev` deleted from `pve_admins`; 45 lines, `b12ecfc4…` |
| `C-SRV-SSH-Scope` | `192.168.40.179` removed from the remote addresses; `gpupdate` on HQ-DC01 and the RSOP store shows the new list |
| `ai-agent@ubuntu-dev` key | `from="192.168.50.179"` on root of the five nodes, `dkadi` on `docker-blue`, `monitor-01` and `ansible-01`, and `ai-agent` on all nine running guests. Same option in `ssh-key-automation/identities/ubuntu-dev.yml` and `host-access-baseline/playbooks/ai-agent-account.yml` on `ansible-01`; both validators pass |
| ssh-mcp | `ubuntu_dev` profile host `192.168.50.179` in `config/config.toml` and `config.unpinned.toml`; `known_hosts` gained the new address |
| Prometheus | Target `192.168.50.179:9100`; reloaded; `up` |
| Samba | `interfaces = lo ens19`; restarted. The `ai-agent` and `shared-folder` shares answer only on the new address |
| Andor-ParrotOS-PC | `/etc/fstab` mounts `//192.168.50.179/ai-agent` at `/mnt/UbuntuDev` |
| Jedi PC | I repointed T3 and the mapped drive myself |

The other addresses `ubuntu-dev` listens on (SSH, T3, RustDesk, Apache on 80) bind all interfaces, so they needed no change. No Nginx Proxy Manager host forwards to `ubuntu-dev`, and no UniFi DNS record named it. The Wazuh agent is registered with address `any`.

## Tests

| Test | Result |
|---|---|
| Jedi PC: T3 and the mapped drive on `192.168.50.179` | Working, confirmed by me |
| Samba sessions after the final restart | Jedi PC and Andor both on `192.168.50.179:445` |
| From `ubuntu-dev`, SSH with its own key to `grey-server`, `blue-server`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem`, `monitor-01`, `ansible-01`, `docker-network` | All logged in |
| From `ubuntu-dev`, TCP 22, 8006 and 3128 to all five nodes | Open |
| From `ubuntu-dev`, HQ-DC01 22 and 3389, the printer on 631, Jedi PC 22, Secure Client 3389, the Internet | Open |
| `docker-blue` to `192.168.50.179` 22 and 3773 | 22 open, 3773 blocked, as intended |
| `monitor-01` to `192.168.50.179:9100` | HTTP 200 |
| All 18 running ssh-mcp profiles | Each returned its hostname |
| Prometheus | 47 of 49 targets up; the two down are on `app-01`, which is off, as before |
| Wazuh agent `020` | Active |
| Live `pve_admins` on all five nodes | `192.168.50.0/24` only; each node reads `b12ecfc4…` and reports `enabled/running` |
| T3 environment links to Jedi-PC and parrot | Both reachable after the old NIC was removed |

## Correction found on the way

CT 108 `docker-blue` runs on `red-server`, not `blue-server`. The cluster task log has a `vzmigrate` of 108 from `blue-server` at 02:07 on 2026-11-16. I corrected [LXCs](../../../../../Operations/Inventory/Galaxy/LXCs.md).

## Open items

- **Core can't reach `ubuntu-dev`.** That is the zone rule working, but it breaks one documented workflow: docker-main pulls the CLI Proxy API panel build from `ubuntu-dev:8765`. The [runbook](../../../../../Platforms/CLI%20Proxy%20API/Documentation/Runbook.md) now says so and gives the workaround.
- **`Proxmox-Trunk` also sits on Jango Switch port 3**, which is empty. VLAN 50 is now one more VLAN a device plugged in there could tag.
- The old Personal-A client record for `ubuntu-dev` (MAC ending `78:03`) keeps its fixed IP `192.168.40.179`. No active policy names that address any more; clear the reservation with the 2026-11-24 policy cleanup.
- The two disabled `ubuntu-dev` policies, and three older disabled ones that still name `192.168.40.179`, go with the 2026-11-24 deletion.
- The diagrams in `Assets/Diagrams` still draw `ubuntu-dev` in Personal-A.
- Host backups to clear after a week: the `.bak-2026-11-17-move` files on each host, `/root/105.conf.bak-2026-11-17-*`, `/root/cluster.fw.bak-2026-11-17-move` and `/root/pve-authorized_keys.bak-2026-11-17-move` on `grey-server`, and `/root/*.bak*` netplan copies on `ubuntu-dev`.

## Rollback

Re-add `net0` (`virtio=XX:XX:XX:XX:XX:XX,bridge=vmbr0,firewall=1,tag=40`) from `/root/105.conf.bak-2026-11-17-net1` on `grey-server`, restore `/root/00-installer-config.yaml.bak-2026-11-17` on `ubuntu-dev`, then put each `.bak-2026-11-17-move` file back and restore the UniFi backup above.
