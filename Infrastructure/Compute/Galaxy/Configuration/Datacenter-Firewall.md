# Galaxy Data Center Firewall

**Created:** 2026-07-04  
**Last updated:** 2026-11-17

**Last verified:** 2026-11-17, after `ubuntu-dev` moved to Secure. The file has 45 lines (`b12ecfc4…`), all five nodes read that digest and report `enabled/running`, and the live `PVEFW-0-pve_admins-v4` set on each holds only `192.168.50.0/24`; from `192.168.50.179`, TCP 22, 8006 and 3128 open on all five. Earlier that day, after pass 3, the file had 47 lines (`1d4428e4…`), all five nodes read that digest and report `enabled/running`, the live `pve_svc_clients` set holds only `192.168.73.2`, and no rule names `192.168.80.0/24`. Earlier that day, after pass 1, the file had 49 lines (`b597aebc…`) and the live `PVEFW-0-pve_admins-v4` set on each node held exactly two entries, `192.168.40.179` and `192.168.50.0/24`. On 2026-11-05 the file had 53 lines (`29bac090…`), Grey and Red reported `enabled/running`, and the live `pve_svc_clients` set on both held two members. On 2026-10-11, after adding `192.168.50.102` to `pve_admins`, all five nodes read the 53-line file (`f9e894e5…`), reported `enabled/running`, and held six members in the live `pve_admins` set. On 2026-09-27, after adding `192.168.10.176`, they read the 52-line file with five members. The earlier check, on 2026-09-06 after removing `192.168.40.39` from `pve_admins`, found this: All five nodes read the 51-line file, `pve-firewall status` is enabled and running on each, the live `pve_admins` set holds four members without `192.168.40.39`, the live `pve_ssh_manager` set holds it, and from `docker-blue` TCP 22 opens to all five nodes while TCP 8006 does not. Earlier the same day the audit readback of the 52-line file had found the `pve_ssh_manager` IPSet and its rule, which this record had never listed.

`/etc/pve/firewall/cluster.fw` enables the Datacenter firewall and applies `pve_mgmt` through `[RULES]`. The `GROUP` enters all five `PVEFW-HOST-IN` chains, so one ordered rule set governs every node. No node has a separate `host.fw`.

## IPSets

### `pve_cluster`: Proxmox nodes (inter-node SSH + GUI proxy)

| Address | Host |
|---|---|
| 192.168.70.10 | grey-server |
| 192.168.70.11 | purple-server |
| 192.168.70.12 | blue-server |
| 192.168.70.13 | red-server |
| 192.168.70.14 | green-server |

### `pve_admins`: approved admin sources (GUI + SSH)

**Comment:** Approved admin sources (GUI + SSH)

| Address | Host |
|---|---|
| 192.168.50.0/24 | Secure (VLAN 50), the admin devices' network, in the UniFi zone `AlphaSec-Admin` |

### `pve_automation`: automation control node (GUI + SSH)

| Address | Host |
|---|---|
| 192.168.40.36 | ansible-01 |

### `pve_svc_clients`: service / API consumers (GUI/API 8006 only)

| Address | Host |
|---|---|
| 192.168.73.2 | monitor-01 (PVE exporter / Proxmox API) |

`docker-main` (`192.168.40.35`) left this set on 2026-11-17. Nothing on it called the API any more, and UniFi already blocked its 8006 to the nodes.

### `pve_ssh_manager`: Docker MCP Gateway SSH Manager

| Address | Host |
|---|---|
| 192.168.40.39 | docker-blue |

This set and its TCP 22 rule are the only Proxmox-side grant `docker-blue` holds. Since 2026-10-31 they carry [ssh-mcp](../../../../Archive/Platforms/SSH%20MCP/README.md), which replaced SSH Manager on the same host and reached all five nodes through them that day. The set name and the rule comment still say SSH Manager. Until 2026-09-06 the address was also a `pve_admins` member, which admitted it to 8006 and 3128 as well; I removed that membership the same day, so `docker-blue` reaches the nodes on port 22 and nothing else. The set had been on the file since 2026-08-31 without appearing in this record.

## Security Group: `pve_mgmt`

**Comment:** Proxmox SSH/GUI management access. Applied via `GROUP pve_mgmt` in `cluster.fw [RULES]`; attaches to every node's `PVEFW-HOST-IN`.

| Type | Action | Protocol | Source | Destination | Dest. Port | Log Level | Comment |
|------|--------|----------|--------|-------------|------------|-----------|---------|
| in | ACCEPT | tcp | +pve_cluster | - | 22,8006 | nolog | inter-node SSH + GUI proxy |
| in | ACCEPT | tcp | +pve_admins | - | 22,8006,3128 | nolog | personal admin devices (3128 = SPICE proxy) |
| in | ACCEPT | tcp | +pve_automation | - | 22,8006 | nolog | ansible control node |
| in | ACCEPT | tcp | +pve_svc_clients | - | 8006 | nolog | dashboards / API consumers |
| in | ACCEPT | tcp | 192.168.73.2/32 | - | 9100 | nolog | monitor-01 Prometheus node_exporter |
| in | ACCEPT | tcp | 192.168.73.2/32 | 192.168.70.10/32 | 3493 | nolog | monitor-01 NUT exporter to Grey NUT |
| in | ACCEPT | tcp | 192.168.73.2/32 | 192.168.70.13/32 | 3493 | nolog | monitor-01 NUT exporter to Red NUT |
| in | ACCEPT | - | 10.6.0.0/24 | 192.168.70.0/24 | - | nolog | WG VPN - MGMT |
| in | ACCEPT | tcp | +pve_ssh_manager | - | 22 | nolog | Docker MCP Gateway SSH Manager |
| in | DROP | tcp | - | - | 22 | nolog | DROP SSH |
| in | DROP | tcp | - | - | 8006 | nolog | Drop GUI |

I replaced the former `192.168.70.0/24` TCP 8006 accept with `pve_cluster`, which contains only the five registered node addresses. Another device on MGMT-A does not inherit TCP 8006 access from its subnet.

Proxmox also maintains an auto-generated `management` IPSet for VNC `5900:5999`, SPICE `3128`, migration `60000:60050`, SSH 22, & GUI 8006. The explicit `pve_mgmt` drops for 22 and 8006 run first, so they take precedence. I left the generated set unchanged.

That generated set holds exactly one member, `192.168.70.0/24`, so its accepts only ever admit a node. Anything a client off MGMT-A needs, `pve_mgmt` has to grant by name. This is not obvious from the rule list, because the generated 3128 and `5900:5999` accepts read as though the ports are open. They are open between nodes and closed to everything else. That is what cost me the SPICE console on 2026-08-07.

## History

- On 2026-11-17 `ubuntu-dev` moved to Secure at `192.168.50.179`, which `192.168.50.0/24` already covers, so I deleted `192.168.40.179 # ubuntu-dev` from `pve_admins`. The edit also dropped the two trailing blank lines: 47 lines to 45. The previous file is `/root/cluster.fw.bak-2026-11-17-move` on `grey-server`. [ubuntu-dev Move to Secure](../../../Network/UniFi/Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md).

- On 2026-11-17, in pass 3 of the trust zone redesign, I deleted `IN ACCEPT -source 10.6.0.0/24 -dest 192.168.80.0/24 -log nolog # WG VPN - Server`, which a node never matches, and took `192.168.40.35 # docker-main dashboard` out of `pve_svc_clients`. No container on `docker-main` referred to the API, no 8006 connection was open, and its 8006 to `grey-server` already timed out at UniFi. The file went from 49 lines (`b597aebc…`, SHA-256) to 47 (`1d4428e4…`). `pve-firewall compile` exited 0, all five nodes read the new digest and report `enabled/running`, and `monitor-01` still gets HTTP 200 on 8006 from every node. The pre-change copy is [grey-server-pve-cluster.fw-2026-11-17-pass3](../../../../Backups/grey-server-pve-cluster.fw-2026-11-17-pass3). This copy and the pass 1 copy on `grey-server` matched their `Backups/` files by hash and are deleted from the host. The complete record is [Trust Zone Redesign Pass 3 - 2026-11-17](../../../Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md).

- On 2026-11-17, in pass 1 of the trust zone redesign, I replaced the six device addresses in `pve_admins` with two entries: `192.168.40.179` `ubuntu-dev` and `192.168.50.0/24`, the Secure network, which had moved into the UniFi zone `AlphaSec-Admin` that morning. The set comment went from "Approved admin devices (GUI + SSH)" to "Approved admin sources (GUI + SSH)", and the file went from 53 lines (`29bac090…`) to 49 (`b597aebc…`). `pve-firewall compile` exited 0. All five nodes read `b597aebc…`, report `enabled/running`, and hold exactly the two entries in the live `PVEFW-0-pve_admins-v4` set. From `ubuntu-dev`, TCP 22, 8006 and 3128 open on all five nodes. A second check I first recorded as from Jedi PC ran from `ubuntu-dev` too, because the T3 preview browser's traffic leaves from there; later that day Andor-ParrotOS-PC (`192.168.50.102`) opened 22 and 8006 on all five nodes, which tests the `192.168.50.0/24` entry. From `docker-blue`, which is outside the set, 22 opens through `pve_ssh_manager` and 8006 times out, so the drop rules still apply to addresses outside the set. No Trusted device was available to test from; the Trusted addresses are gone from the live set on every node. The UniFi half is `Allow Admin to AlphaSec-Mgmt`, and `Device Access --> Proxmox` is disabled. The pre-change copy is [grey-server-pve-cluster.fw-2026-11-17](../../../../Backups/grey-server-pve-cluster.fw-2026-11-17); the host copy was deleted in pass 3. The complete record is [Trust Zone Redesign Pass 1 Completion - 2026-11-17](../../../Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).

- On 2026-10-11 I added `192.168.50.102` Andor-ParrotOS-PC to `pve_admins`, directly after Jedi PC. The candidate differed by that one line, and the file went from 52 lines to 53. `pve-firewall compile` exited 0. All five nodes read one digest, report `enabled/running`, and `ipset test` finds the address in the live set on each. From the desktop, TCP 22, 8006 and 3128 all open on all five nodes. The UniFi half is the desktop's MAC added to `Device Access --> Proxmox`. I kept no copy of the file. The complete record is [Andor-ParrotOS-PC Admin Access - 2026-10-11](../../../Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md).

- On 2026-09-27 I added `192.168.10.176` Parrot OS-Mac to `pve_admins`. The candidate differed by that one line, and the file went from 51 lines to 52. `pve-firewall compile` exited 0. All five nodes read one digest, report `enabled/running`, and hold five members in the live set. From the laptop, TCP 22, 8006 and 3128 all open on all five nodes. The UniFi half is the same device's MAC added to `Device Access --> Proxmox`. The pre-change copy is [grey-server-pve-cluster.fw-2026-09-27](../../../../Backups/grey-server-pve-cluster.fw-2026-09-27). The complete record is [Parrot OS-Mac Admin Access - 2026-09-27](../../../Network/UniFi/Documentation/Change%20Records/Parrot%20OS-Mac%20Admin%20Access%20-%202026-09-27.md).

- On 2026-09-06 I removed `192.168.40.39` from `pve_admins`, leaving `docker-blue` with the `pve_ssh_manager` TCP 22 grant alone. The file went from 52 to 51 lines, `pve-firewall compile` exited 0, and every node's live sets and a port test from `docker-blue` confirmed the result. The pre-change copy is [grey-server-pve-cluster.fw-2026-09-06](../../../../Backups/grey-server-pve-cluster.fw-2026-09-06); the host keeps no copy. The complete record is [docker-blue Firewall Grant Narrowed to pve_ssh_manager](../Documentation/Change%20Records/docker-blue%20Firewall%20Grant%20Narrowed%20to%20pve_ssh_manager%20-%202026-09-06.md).

- Earlier on 2026-09-06 the documentation audit found that the live file also defined the IPSet `pve_ssh_manager`, holding `192.168.40.39`, and a matching `IN ACCEPT` for TCP 22 commented `Docker MCP Gateway SSH Manager`, placed after the two VPN accepts and before the terminal drops. Neither was in this record. The file's modification time was 2026-08-31 at 22:54 EDT, so both landed with the SSH Manager work that day and the record only captured the `pve_admins` half.

- On 2026-08-31 I added `192.168.40.39` `docker-blue SSH Manager` to `pve_admins`. UniFi policy `Allow docker-blue SSH Manager to Proxmox` limits the source to TCP 22 and the five node addresses, so `docker-blue` does not gain a network path to the 8006 and 3128 ports that the shared `pve_admins` rule also names. All five nodes read the new member with one digest, reported their firewall enabled and running, and answered a root SSH command through Executor. The complete record is [SSH Manager Fleet Reach Completion - 2026-08-31](../../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/SSH%20Manager%20Fleet%20Reach%20Completion%20-%202026-08-31.md).

- On 2026-08-13 I replaced `192.168.40.135` `debian-dev` with `192.168.40.179` `ubuntu-dev` in `pve_admins`, as development moved to the new workstation. The same two-firewall lesson held: adding the address here was necessary but not sufficient, and on the UniFi side a client-MAC entry never produced a working rule for the new guest, so an explicit `Allow ubuntu-dev to Proxmox` policy carries that half. After both changes all five nodes answered TCP 22 from the new address, and I removed the old one.

- On 2026-08-08 I added `192.168.40.135` `debian-dev` to `pve_admins`, which gives it the same TCP 22, 8006, and 3128 access as Jedi PC. That guest was then the machine I developed on, so it needed the access a workstation has rather than the access a workload guest has. Neither firewall was enough on its own: UniFi's `Device Access --> Proxmox` matches by MAC, so its client list needed VM 102's address as well, and I added it there first. Before the change, both TCP 22 and 8006 from `192.168.40.135` timed out silently against every node. After it, all 15 paths across the five nodes and three ports opened, and `red-server` read the new IPSet member back, so pmxcfs carried the file cluster-wide.
- On 2026-08-07 I added `3128` to the `+pve_admins` accept so the SPICE console reaches Virt-Viewer from an admin device. The UniFi port group `Proxmox-Admin-Ports` needed the same port, and neither firewall alone was enough. The file stayed at 45 lines because the change edits one line. The complete record is [SPICE Console Firewall Access - 2026-08-07](../Documentation/Change%20Records/SPICE%20Console%20Firewall%20Access%20-%202026-08-07.md).

- On 2026-07-30 I added `192.168.70.14 # green-server` before the first PXE install. Both the API and cluster file showed five `pve_cluster` members, `pve-firewall compile` passed, and the firewall remained enabled and running. Green completed the repaired PXE run and joined as the fifth node on 2026-07-31. The service build and repair are in [Galaxy PXE Provisioning Service - 2026-07-30](../../../../Platforms/Galaxy%20PXE/Documentation/Change%20Records/Provisioning%20Service%20-%202026-07-30.md).

- On 2026-07-27 I removed `pve_termix` and its TCP 22 accept. `docker-main` remains in `pve_svc_clients` for the dashboard's TCP 8006 API use, but it failed all four post-change SSH probes. Jedi PC and `ansible-01` passed SSH and TCP 8006 to all four nodes. Monitoring passed its API, node-exporter, and NUT checks. The complete record is [MGMT-A Final Lockdown - 2026-07-27](../../../Network/UniFi/Documentation/Change%20Records/MGMT-A%20Final%20Lockdown%20-%202026-07-27.md).

- On 2026-07-26 I moved PeaNUT to `monitor-01` and deleted the two `192.168.40.35` TCP/3493 accepts, taking the file from 51 lines to 49. The two `192.168.73.2` accepts now carry both readers: `prometheus-nut-exporter` and PeaNUT. I diffed the candidate before writing it, so the only change was those two lines, and both terminal `IN DROP` entries stayed last. After the reload, live iptables held exactly two 3493 accepts and Prometheus still scraped `ups01` and `ups02`. The complete record is [PeaNUT Relocation to monitor-01 - 2026-07-26](../../../../Platforms/PeaNUT/Documentation/Change%20Records/Relocation%20to%20monitor-01%20-%202026-07-26.md).

- On 2026-07-26 I moved the monitoring source from 192.168.72.2 to 192.168.73.2. The additive candidate first placed both sources in `pve_svc_clients` and kept both node-exporter and NUT rule sets during the verification window. At cutover I removed the four old entries. The final file contains the new IPSet member plus three matching rules, retains both PeaNUT rules and both terminal drops, and has no 192.168.72.2 entry. The `pve_svc_clients` member is outside `[RULES]`; missing it would leave the Proxmox job down even if all three group rules were correct. The complete record is [Monitoring Relocation to monitor-01 - 2026-07-26](../../../../Platforms/Prometheus/Documentation/Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md).

- On 2026-07-26 I added the same destination-specific TCP/3493 accepts for `192.168.72.2`, so `prometheus-nut-exporter` on `security-01` can read both UPS units. This is the second firewall the path needed: the UniFi policy "Allow Security to Proxmox NUT" was already in place and 3493 stayed blocked, because this file is enforced independently on every node. Worth remembering when adding any future scrape target that lands on a node. The two new rules sit above the trailing `IN DROP` entries, which are order-sensitive.

- On 2026-07-22 I added destination-specific TCP/3493 accepts from PeaNUT on `docker-main` to the NUT listeners on Red and Grey. The compiled rules and live connections passed; no other Proxmox node or port was added.
- On 2026-07-14 I added `pve_termix` and its TCP/22-only allow for Termix on `docker-main`. UniFi already allowed the path; the Proxmox `DROP SSH` rule was the connection blocker. Live Termix SSH sessions to all four nodes passed after the change. I retired that exception on 2026-07-27.
- I renamed the prior `zero_access` security group to `pve_mgmt` and reorganized its flat host list into purpose-named IPSets.
- I removed the redundant `grey-server` `host.fw`. It applied the same group a second time (a duplicate `PVEFW-HOST-IN` jump) and held only two **disabled** Bezel rules (TCP `45876` from `192.168.40.32`, sport `8090`). All host protection now comes from the datacenter group, uniformly across nodes.
- The former TCP 9100 accept from all of `192.168.70.0/24` was removed during the Security-A migration; the `192.168.72.2/32` accept replaced it.

See [Galaxy Datacenter Firewall IPSet Restructure - 2026-07-13](../Documentation/Change%20Records/Datacenter%20Firewall%20IPSet%20Restructure%20-%202026-07-13.md) for the baseline restructure, the platform-owned [Termix SSH Host Onboarding - 2026-07-14](../../../../Archive/Platforms/Termix/Documentation/Change%20Records/Termix%20SSH%20Host%20Onboarding%20-%202026-07-14.md) for the later SSH-source addition and verification, and the UniFi-owned [Security-A Migration - 2026-07-12](../../../Network/UniFi/Documentation/Change%20Records/Security-A%20Migration%20-%202026-07-12.md) for the preceding cross-system work.
