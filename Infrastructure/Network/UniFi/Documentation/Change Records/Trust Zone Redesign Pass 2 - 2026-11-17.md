# Trust Zone Redesign: Pass 2, the Server Regroup

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, 06:00 to 06:40 EST  
**Status:** Applied. The 62 disabled policies stay until 2026-11-24, then get deleted with the empty `AlphaSec-Access` zone. The household rows of the test matrix were not run, by decision.  
**Plan:** [Trust Zone and SSH Access Redesign](../Change%20Plans/Trust%20Zone%20and%20SSH%20Access%20Redesign.md)  
**Previous record:** [Pass 1 Completion](Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md)  
**Affected systems:** UniFi Network 11.0.102 on Ahsoka Gateway; the `unifi_insights` Splunk app on `splunk-siem`

Every UniFi change ran through the UniFi MCP, except deleting the `Temp` VPN server, which went to the controller API from inside the MCP container with the MCP's own account. The helper script used for that was removed from the container afterwards.

## Backup

`unifi-11.0.102-pass2-2026-11-17.unf`, taken at 11:26:07 UTC before the first change, 275,808 bytes, SHA-256 `b177e9227efb6c5d538d834174e1b0ce50e58453c9748c0a1f35b00a5fbdade0`, on `docker-blue` in `~/backups/unifi/`, mode 0600.

## Step 1: flow reads

The controller's flow history starts at 2026-11-15 19:47 UTC.

- **Personal-A, all 8,285 local flows.** Nothing reached Management, Trusted, Secure Client or Server-Provision over the Internal default except two paths the plan cuts on purpose: `ubuntu-dev` SSH to a Secure Client host (`192.168.60.102`), and `ubuntu-dev` opening Wazuh directly at `192.168.72.2:443` once. Every other path maps to a new policy: NPM, Security-A SSH and 3000, Proxmox, Identity RDP, DMZ SSH, the printer.
- **Access-A**, newest 3,000 flows and 2,000 from 2026-11-16 00:00 to 12:00 UTC: only `docker-network` to its backends, all carried by C1, C2, C5 and C6. `docker-network` (`192.168.85.2`) is the only client on Access-A; `.3` and `.6`, named in the old egress trio, are not present.
- **MONITOR-A**, same sampling: only targets that existing policies already name.
- **Security-A, MGMT-A, SERVERS-A**, all flows: nothing rides a default into the networks that move. MGMT-A opened nothing to SERVERS-A, so M3 (`Allow AlphSec-Mgmt to AlphSec-Servers`) has no use and was disabled with the rest.
- **Into the moving hosts** from Trusted, Secure Client, Identity and Management: Trusted traffic came from the MacBook's old address; Secure Client, Identity and Management opened nothing.

No extra policy was needed beyond the plan's list.

## Step 2: zone

`AlphaSec-Core`, ID `64a8311c-528f-41ca-ba36-9b947e9dddde`.

## Step 3: 40 policies

All allow with return traffic and flow logging on, unless the table says otherwise. Addresses are specific IPs, not address groups; ports use the existing port groups where the policy they replace did.

| Plan | Name | Source | Destination | Ports |
|---|---|---|---|---|
| A2 | `Allow Admin to AlphaSec-Core` | `AlphaSec-Admin` | Core | All |
| C1 | `Allow Core to Core` | Core | Core | All |
| C24a | `Allow Automation SSH to AlphaSec-Servers` | Core `.40.179`, `.40.39`, `.40.36` | `AlphaSec-Servers` | TCP 22 |
| C25a | `Block Core SSH to AlphaSec-Servers` (block) | Core | `AlphaSec-Servers` | TCP 22 |
| C2 | `Allow Core to AlphaSec-Servers` | Core | `AlphaSec-Servers` | All |
| C24b | `Allow Automation SSH to Dmz` | the three automation hosts | Dmz | TCP 22 |
| C25b | `Block Core SSH to Dmz` (block) | Core | Dmz | TCP 22 |
| C3 | `Allow Core to Dmz` | Core | Dmz | All |
| C4 | `Allow Core to Wazuh - Security-A` | Core | `192.168.72.2` | `Wazuh Ports` |
| C5 | `Allow NPM to security-01 Wazuh web` | `192.168.85.2` | `192.168.72.2` | TCP 443 |
| C6 | `Allow NPM to splunk-siem web UI (Core)` | `192.168.85.2` | `192.168.72.3` | TCP 8000 |
| C7 | `Allow monitor-01 to Security exporters` | `192.168.73.2` | `192.168.72.2`, `.3` | `PG-Node-Exporter` |
| C8 | `Allow Automation to Security SSH` | the three automation hosts | `AlphaSec-Security` | TCP 22 |
| C18 | `Allow docker-blue to security-01 3000` | `192.168.40.39` | `192.168.72.2` | TCP 3000 |
| C9 | `Allow monitor-01 to Proxmox monitoring (Core)` | `192.168.73.2` | five nodes | TCP 9100, 8006 |
| C10 | `Allow monitor-01 to Proxmox NUT (Core)` | `192.168.73.2` | `192.168.70.10`, `.13` | TCP 3493 |
| C11 | `Allow Automation to Proxmox SSH` | the three automation hosts | five nodes | TCP 22 |
| C12 | `Allow ansible-01 to Proxmox GUI` | `192.168.40.36` | five nodes | TCP 8006 |
| C12 | `Allow ubuntu-dev to Proxmox GUI and SPICE` | `192.168.40.179` | five nodes | TCP 8006, 3128 |
| C13 | `Allow docker-main to Identity LDAPS` | `192.168.40.35` | `192.168.65.10`, `.11` | TCP 636 |
| C14 | `Allow Automation to Identity SSH (Core)` | `ubuntu-dev`, `docker-blue` | `192.168.65.10`, `.11`, `.12` | TCP 22 |
| C15 | `Allow docker-blue and ubuntu-dev to Identity RDP` | `ubuntu-dev`, `docker-blue` | `192.168.65.10`, `.11`, `.12`, `.20` | TCP and UDP 3389 |
| C16 | `Allow monitor-01 to Windows Exporter (Core)` | `192.168.73.2` | `192.168.65.10`, `.11`, `.12` | `PG-Windows-Exporter` |
| C17 | `Allow docker-blue and ansible-01 SSH to Admin` | `docker-blue`, `ansible-01` | `AlphaSec-Admin` | TCP 22 |
| C19 | `Allow docker-blue SSH to Secure Client` | `docker-blue` | Internal, network Secure Client | TCP 22 |
| C20 | `Allow NPM and monitor-01 Web Egress` | `192.168.85.2`, `192.168.73.2` | External | `PG-Egress-Web`; no return policy, IPv4 |
| C21 | `Allow NPM and monitor-01 NTP Egress` | same | External | `PG-NTP`, UDP; no return policy, IPv4 |
| C22 | `Block NPM and monitor-01 Other External Egress` (block) | same | External | All, IPv4 |
| C23 | `Allow ubuntu-dev to Printer` | `192.168.40.179` | `192.168.20.212` | `PG-Printing` |
| S1 | `Allow splunk-siem to alert bot (Core)` | `192.168.72.3` | `192.168.73.2` | TCP 8080 |
| S2 | `Allow security-01 Hawser to NPM HTTPS (Core)` | `192.168.72.2` | `192.168.85.2` | TCP 443 |
| V2 | `Allow alpha-prod-01 and hermes-01 to NPM HTTPS` | `192.168.80.118`, `.22` | `192.168.85.2` | TCP 443 |
| M2 | `Allow Proxmox Nodes to Galaxy PXE (Core)` | five nodes | `192.168.40.36` | `PG-Galaxy-PXE-Callback` |
| N1 | `Allow Internal to NPM` | Internal | `192.168.85.2` | TCP 80, 443 |
| N6 | `Allow Server-Provision to Galaxy PXE callback` | Internal, network Server-Provision | `192.168.40.36` | `PG-Galaxy-PXE-Callback` |
| N6 | `Allow Server-Provision to Galaxy TFTP` | same | `192.168.40.36` | UDP 69 |
| N8 | `Allow Internal to docker-blue RustDesk` | Internal | `192.168.40.39` | TCP and UDP 21115 to 21119, 443 |
| | `Allow Management Access to Core` | Vpn, network `Management Access` | Core | All |
| | `Allow Identity to MeshCentral (Core)` | `192.168.65.12`, `.20` | `192.168.40.39` | TCP 443 |
| | `Allow HQ-WS001 to NPM HTTPS (Core)` | `192.168.65.20` | `192.168.85.2` | TCP 443 |

The automation hosts are `ubuntu-dev` (`.40.179`), `docker-blue` (`.40.39`) and `ansible-01` (`.40.36`). C12 and N6 are two policies each, because their ports differ by source or protocol. N8 is one TCP-and-UDP policy, like the pass 1 interim it replaces, so it also opens UDP 21115, 21117 to 21119 and 443, which nothing listens on. Names ending `(Core)` duplicate a disabled policy's name; they lose the suffix when the old one is deleted. The readback confirmed the three ordered pairs: Core to Servers reads C24a 10000, C25a 10001, C2 10002; Core to Dmz the same with C24b, C25b and C3; Core to External reads C20, C21, C22.

## Step 4: cleared

- `VPN: Temp Ban` and `VPN: Temp #2` deleted, then the disabled `Temp` WireGuard server (`10.6.10.1/24`, UDP 51824) deleted through the controller API. 20 networks remain.
- `Allow Devices to Personal-A` and `Allow Device --> media-01`, disabled since pass 1, deleted.
- `Block Trusted to Personal-A` deleted at 11:28:46.03 UTC, in the same program as the moves.

## Step 5: the moves

| Network | Moved into `AlphaSec-Core` (UTC) |
|---|---|
| Personal-A (40) | 11:28:46.24 |
| Access-A (85) | 11:28:46.46 |
| MONITOR-A (73) | 11:28:46.67 |

The controller accepted all three. The program ran inside Executor on `docker-blue`, which talks to the controller directly, so this session's own path through NPM was down for well under a second, and the call returned normally.

## Steps 7 and 8

- `AlphaSec-Observability` renamed `AlphaSec-Security`; it holds Security-A alone.
- `AG-Observability-Hosts` is `192.168.72.2`, `192.168.72.3`; `monitor-01` is out. The MCP's update field is `members`; `group_members` is refused.
- `Allow VPN to AlphSec-Mgmt`, `… AlphSec-Servers` and `Allow VPN to AlphaSec-Security` now take network `Management Access` as source instead of the whole Vpn zone.
- `Allow VPN to Identity RDP` carries TCP and UDP 22 and 3389.
- `Block Observability Other External Egress` and `Block Identity Other External Egress` already had flow logging on; no change.
- N7 `Block Internal to Dmz` created; it sits at 10002 below the disabled `DMZ Allow List`.
- `Allow Internal to Printer` became `Allow Internal to Untrusted`: destination all of Untrusted, all ports, flow logging on.

## Step 9: disabled

At 11:35:23 to 11:36:01 UTC, 53 policies were disabled with no failure: every row of the plan's fate table not marked "Kept", plus the three pass 1 interim policies and `Allow Admin to AlphaSec-Access (temporary)`. Nine were already disabled from pass 1. Kept enabled: the 25 "Kept" rows, A1 and A3 to A8, `Allow Management Access to Admin`, the 40 new Core policies and N7, which is 74.

The controller holds 136 policies: 127 allow and 9 block; 74 enabled (68 allow, 6 block) and 62 disabled.

## Step 10: Splunk

In `unifi_insights/default/savedsearches.conf` on `splunk-siem`:

- `[UniFi - Intrusion detection blocked]` excluded Web Infrastructure Servers signatures by `src_zone="AlphaSec-Access"`. That zone is empty now, and `src_zone="AlphaSec-Core"` would hide every Core host, so it names the proxy instead: `src="docker-network"`. `src` carries the UniFi client name, as the [2026-09-12 correction](../../../../../Platforms/Splunk/Enterprise/Documentation/Change%20Records/UniFi%20Scan%20Exclusion%20Correction%20-%202026-09-12.md) found.
- `[UniFi - Internal host blocked repeatedly]` now includes `192.168.50.0/24`. Its description also called Trusted "VLAN 50"; it is VLAN 10.

No search named `AlphaSec-Observability`. The host file matched the tracked copy (`c93ac94d…`) before the edit, and both read `af117b84740033e4ee3f0fa7c1bdb4d3` after; ownership stayed `splunk:splunk`, and the pre-edit copy is `/root/savedsearches.conf.bak-2026-11-17`. `Splunkd` restarted at 11:39:19 UTC and answered on 8089 at 11:40:10; `unifi-flow-collector` stayed active. `btool` resolves both searches to the edited text. No Splunk credential was used.

## Tests

Run after the moves, and again after the disables, from each host's own shell through Executor. `124` is a timeout, which is what a firewall drop looks like.

| From | Test | Result |
|---|---|---|
| Andor-ParrotOS-PC (`AlphaSec-Admin`) | UniFi console; `192.168.72.2:443`, `:22`; `192.168.72.3:8000`; `monitor-01` 9090; `media-01` 22; `alpha-prod-01` 22; `edge-01` 22; HQ-DC01 3389 and 22; all five Proxmox nodes 22 and 8006; the printer 631; NPM 81 | All open |
| Andor-ParrotOS-PC | `grafana`, `jellyfin`, `wazuh`, `splunk`, `executor`, `immich`, `semaphore`, `ts3-manager`, `mesh` | All answer |
| `ubuntu-dev` | Every NPM name in the proxy-host inventory | 23 answer. `apps`, `dashboard`, `mcp` and `netbird` no longer resolve (retired). `e2b` returns 502; its VM is stopped. `appportal` returns its backend's own 404 for `/`. |
| `docker-main` | `alpha-prod-01:22`, `edge-01:22` | Time out; the flow log shows both blocked by C25a and C25b |
| `docker-main` | NPM 443, HQ-DC01 636 | Open |
| `docker-blue`, `ansible-01` | SSH port on `alpha-prod-01`, `edge-01`, `security-01`, Jedi PC; `docker-blue` also HQ-DC01 22 and 3389 | Open |
| `ansible-01` | `ansible all -m ping` from `fleet-updates` | 10 of 12 succeed; `app-01` and `hermes-01` are stopped VMs |
| `monitor-01` | `192.168.40.39:8813` (ssh-mcp) and `:8811` (UniFi MCP) without a token | Both 401 |
| `monitor-01` | Exporters on Security-A, Proxmox, DMZ, SERVERS-A; Wazuh 1514; the Internet | Open |
| `monitor-01` | `192.168.72.2:443` | Times out, as intended |
| Prometheus | Targets | 47 of 49 up; the two down are on `app-01` |
| `docker-network` (NPM) | Its backends in Core, Security-A and SERVERS-A; web egress | Open |
| `docker-network` | TCP 53 to `1.1.1.1` | Times out: C22 |
| `alpha-prod-01` | `192.168.40.35:22`, the admin target, `monitor-01` 9090 | Time out |
| `alpha-prod-01` | NPM 443 (V2), Wazuh 1514 | Open |
| `edge-01` | `192.168.40.35:22`, `192.168.85.2:443`, the admin target | Time out |
| `edge-01` | Wazuh 1514 | Opens |
| `security-01` | NPM 443 (S2) | Opens |
| `splunk-siem` | `monitor-01` 8080 (S1) | Opens |
| `grey-server` | `ansible-01` 8080 (M2), Wazuh 1514 | Open |
| Wazuh | Agent list | All active except `app-01` and `e2b-01`, stopped VMs |

The admin target was Jedi PC's TCP 3773. Andor-ParrotOS-PC was on and on Secure for these runs.

- `monitor-01` to HQ-DC01 9182 timed out. Nothing listens there and there is no `windows_exporter` service on HQ-DC01, so Windows Firewall drops it. Prometheus has no Windows targets, and the flow log holds no traffic to 9182 in its whole history.
- IPS logged two "Scanning Activity" blocks at 11:29 UTC, both from my port tests: `docker-main` to `alpha-prod-01:22`, and another Proxmox-MAC host.

Not run, by decision: the Trusted phone, `Kadi-IoT`, household PC and Fire TV rows; Off-LAN VPN; a PXE fetch from Server-Provision.

### Correction to pass 1

The T3 preview browser does not run on Jedi PC. Its user agent is Linux, and Jedi PC's own `:3773` times out from it, so its traffic leaves from `ubuntu-dev`. The pass 1 tests recorded "from Jedi PC" ran from `ubuntu-dev`. The Andor-ParrotOS-PC run above is the admin-zone evidence for both passes, including the `pve_admins` change: 22 and 8006 open on all five nodes from `192.168.50.102`. The flow log shows Jedi PC, the MacBook and Andor-ParrotOS-PC reaching DNS, RustDesk and T3 through the Admin policies after each move.

## What changed for the household

Direct connections from Trusted, Secure Client, Server-Provision and Management to Personal-A, Access-A, MONITOR-A, SERVERS-A and Security-A stop; `edge-01` too. Apps by name through NPM, RustDesk on `docker-blue`, PXE from Server-Provision, and the printer keep working. Household devices can open connections to anything on IoT.

## Rollback

- Move Personal-A, Access-A and MONITOR-A back to `Internal`, `AlphaSec-Access` and `AlphaSec-Security` (renamed back to `AlphaSec-Observability`). Recreate `Block Trusted to Personal-A` first, or Trusted reaches Personal-A on every port.
- Re-enable the 53 policies disabled at 11:35 UTC; disable the 40 Core policies and N7.
- Put `192.168.73.2` back in `AG-Observability-Hosts`, the three Vpn policies back to the whole zone, `Allow VPN to Identity RDP` back to 3389, and `Allow Internal to Untrusted` back to `192.168.20.212` with `PG-Printing`.
- The `Temp` server and the four deleted policies come back only from the pass 2 backup.
- Splunk: `cp -p /root/savedsearches.conf.bak-2026-11-17 /opt/splunk/etc/apps/unifi_insights/default/savedsearches.conf` and restart `Splunkd`.
