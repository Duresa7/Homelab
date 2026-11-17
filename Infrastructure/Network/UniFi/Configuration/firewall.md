# UniFi Firewall Policies

**Created:** 2026-07-09  
**Last updated:** 2026-11-17

Ahsoka Gateway runs UniFi's zone-based firewall. The controller holds 100 user-defined policies, 92 allows and eight blocks. 89 are enabled. The 11 disabled ones are `Allow Internal to AlphSec-Mgmt` and the ten that pass 1 of the trust zone redesign disabled on 2026-11-17; those ten stay until 2026-11-24 and then get deleted. On 2026-11-16 a full list returned exactly 90 user-defined names, and with generated policies included it returned 383: my 90, 143 zone-pair defaults, 70 response companions and 80 other predefined policies. The twelve policies I created that night for the trust zone redesign made 102, and the two I deleted on 2026-11-17 left 100, all in the table below. I have not recounted the generated policies since: the 10 `Isolated Networks` blocks went with Proton-WiFi, and `AlphaSec-Admin` brought its own zone-pair defaults. Generated policies are not listed here; the zone defaults are summarised in [zone defaults](zone.md#zone-defaults).

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, for the policy count, the enabled state and the policies pass 1 changed. The policy names, actions and the MAC counts of every MAC-selector policy were last read on 2026-11-16. Ports and address selectors were last read policy by policy on 2026-09-24 for the 13 policies that name Nginx Proxy Manager (`Allow NPM to media-01 web UIs` carries 5055, 7878, 8080, 8096, 8989 and 9696, with no 18080), and on each policy's own change date since. Network 11 re-keyed policies created before the upgrade to UUIDs, so the 24-character IDs in older records no longer match; `Allow hermes-01 to NPM HTTPS` is now `36ed70d1-571d-4f8c-baa1-626c409cd3de`.

- 2026-09-27: I removed WUD TCP 9102 from the exporter port group and both inline NPM/monitoring policies after retiring all six instances. [Retirement](../../../../Platforms/Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Recent changes

- 2026-11-17: Trust zone redesign, pass 1. Secure (VLAN 50) moved from `Internal` to `AlphaSec-Admin`, so the twelve pass 1 policies from 2026-11-16 now match traffic. The controller took Secure out of every policy that named it: `Allow Workstations to AD` now has Secure Client alone as its source, and `VPN: Temp Ban` no longer names Secure as a destination. I renamed `Allow Secure and Secure Client to WAC HTTPS` to `Allow Secure Client to WAC HTTPS` and `Allow Admin Networks to Identity RDP` to `Allow Trusted to Identity RDP`, to match their new sources. I deleted `Allow Secure to HQ-WS001 SSH` and `Docker -> Jedi PC`, which the controller had emptied and disabled. I disabled ten policies that pass 1 replaces: `Allow Devices to Personal-A`, `Device Access --> Proxmox`, `DMZ Allow List`, `Jedi PC --> Unifi Console SSH`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow Trusted SSH replies to Admin Hosts`, `Allow PAW to Windows Admin` and `Allow Device --> media-01`. They stay disabled until 2026-11-24, then get deleted. The controller holds 100 policies, 89 of them enabled. [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).
- 2026-11-16: Trust zone redesign, pass 0 and pass 1 preparation. `Allow edge-01 to app-01 Web` and `Allow DMZ to Wazuh - Security-A` now select `edge-01` by `192.168.30.10` instead of its MAC; flow logs showed both still matching `edge-01` traffic after the edit. I created twelve allows, each with return traffic and flow logging on: eight from the new `AlphaSec-Admin` zone, two into it, and two other interim paths. `Allow Admin to AlphaSec-Security` already carries the name the observability zone takes in pass 2. That day only `Allow Trusted to docker-blue RustDesk (interim)` matched traffic; the rest waited for Secure to move into `AlphaSec-Admin`, which it did on 2026-11-17. The RustDesk policy is one TCP-and-UDP policy, so it also opens UDP 21115, 21117 to 21119 and 443 to `docker-blue`, which listens on none of them. I moved it to index 10002 in Internal to Internal, above `Block Trusted to Personal-A`, which moved the five policies from there down to 10003 through 10007. The 10 `Isolated Networks` blocks went with Proton-WiFi. [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md).
- 2026-11-16: Readback after the Network 11.0.102 upgrade. No policy changed. `Allow Device --> media-01` holds three MACs, not the two this table had. The zone endpoint now returns zone membership.
- 2026-11-11: I created `Allow NPM to e2b-01 E2B` (`c194c04e-12f3-41b5-98fe-723ab776d682`), TCP IPv4 from NPM at `192.168.85.2` in `AlphaSec-Access` to `192.168.80.30` ports 3000 to 3002 in `AlphaSec-Servers`, logging on, modelled on `Allow NPM to alpha-prod-01 TS3 Manager`. Through it NPM serves the E2B API, dashboard and sandbox proxy; `https://api.e2b.alphasecunited.com/health` returned `200`. The same evening UniFi's intrusion prevention dropped SSH from `ansible-01`, and later `ubuntu-dev`, to `192.168.80.30` as `Scanning Activity` (`EMERGING_SCAN`) after several connections within minutes; no policy was involved. [Embed Trial Deployment](../../../../Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).
- 2026-11-04: I created `Allow hermes-01 to NPM HTTPS` (`6aebf996e2482aecb9697567`), TCP 443 from `192.168.80.22` in `AlphaSec-Servers` to NPM at `192.168.85.2` in `AlphaSec-Access`, logging on, modelled on the Hawser rule. Before it, HTTPS from `hermes-01` to `executor.alphasecunited.com` timed out; after it, `/mcp` returned `401` with valid TLS. [Install and Discord Gateway](../../../../Platforms/Hermes%20Agent/Documentation/Change%20Records/Install%20and%20Discord%20Gateway%20-%202026-11-04.md#6-executor-mcp).

- 2026-11-01: I deleted `Allow Homarr to Grey Proxmox API` (`6ab919b425574794b932ace9`) and removed TCP 7575 from `Allow NPM to docker-main web UIs` when I retired Homarr. Readback of the shared policy showed `2283,3000,3002,3003,3004,3005,6060` with its source object, destination, zones and index 10002 unchanged. [Retirement](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md).

- 2026-10-31: I moved `Allow NPM to docker-blue Executor` from TCP 4788 to 4400 for Executor 2. It carried both ports while the two ran side by side, and `https://executor.alphasecunited.com/health` returned `200` through NPM after 4788 came off. I could not change its description through the UniFi MCP, so it still reads `Permit Nginx Proxy Manager to reach the Executor HTTPS upstream only.` `Allow docker-blue SSH Manager to Proxmox` keeps its name and now carries ssh-mcp, which runs on the same host and reached all five nodes that day. [Executor 2 Migration](../../../../Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md), [ssh-mcp deployment](../../../../Platforms/SSH%20MCP/Documentation/Change%20Records/Deployment%20and%20SSH%20Manager%20Replacement%20-%202026-10-31.md).

- 2026-10-11: I added Andor-ParrotOS-PC (MAC withheld, `192.168.50.102`) to every policy that names Jedi PC: the four MAC lists below and the break-glass source. `AG-PAW` gained the same address. A full list that day returned 89 user-defined policies, one more than this table holds. I have not identified the 89th. [Andor-ParrotOS-PC Admin Access](../Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md).

- 2026-10-05: I added TCP 3005 to `Allow NPM to docker-main web UIs` for Sure and verified the preserved source, destination and existing ports. [Sure deployment](../../../../Platforms/Sure/Documentation/Change%20Records/Deployment%20-%202026-10-05.md).

- 2026-09-27: I added Parrot OS-Mac (MAC withheld, `192.168.10.176`) to the six policies that name the MacBook Air M3 or give Jedi PC the UniFi console. I also corrected the row for `Allow Trusted SSH replies to Admin Hosts` to match the controller. [Parrot OS-Mac Admin Access](../Documentation/Change%20Records/Parrot%20OS-Mac%20Admin%20Access%20-%202026-09-27.md).

- 2026-09-27: I allowed Homarr `192.168.40.35` to Grey `192.168.70.10` on TCP 8006 and added TCP 9102 to the existing NPM-to-docker-main policy for authenticated WUD HTTPS. [Integration record](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Media%20and%20Infrastructure%20Integrations%20-%202026-09-27.md).

- 2026-09-27: I added TCP 7575 to `Allow NPM to docker-main web UIs` for Homarr and verified the preserved source, destination and existing ports. [Homarr deployment](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Deployment%20-%202026-09-27.md).

- 2026-09-26: I removed `Docker-main Allowed -> Server` and TCP 3001 from `Allow NPM to docker-main web UIs` when I retired Homelab Dashboard. [Retirement](../../../../Archive/Platforms/Homelab%20Dashboard/Documentation/Change%20Records/Retirement%20-%202026-09-26.md).

- 2026-09-24: TCP 18080 was no longer in `Allow NPM to media-01 web UIs`; I added it for Weebarr on 2026-09-21 and have no record of its removal. [Weebarr Retirement](../../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Retirement%20-%202026-09-25.md).
- 2026-09-20: `Allow App Portal to Identity LDAPS`, TCP 636 from `docker-main` to both domain controllers. [Directory Sign-In for the Portal](../../../../Platforms/App%20Portal/Documentation/Change%20Records/Directory%20Sign-In%20for%20the%20Portal%20-%202026-09-20.md).
- 2026-09-19: `Allow HQ-WS001 to NPM HTTPS` replaced `Allow Identity to App Portal`, and TCP 3004 joined `Allow NPM to docker-main web UIs`. [Internal HTTPS record](../../../../Platforms/App%20Portal/Documentation/Change%20Records/Internal%20HTTPS%2C%20ObiPC%20Enrollment%20and%20the%20First%20Self-Update%20-%202026-09-19.md).

## Policy Inventory

Every custom policy uses the `Always` schedule. The Source and Destination columns name the live zone and selector. Policy names keep their original wording after a zone rename, so seven still read `AlphSec` or `A-Servers` while the zones they point at read `AlphaSec`.

| Policy | Enabled | Action | Index | Protocol | Source | Destination |
|---|---|---|---:|---|---|---|
| `Block DMZ to Internal` | Yes | BLOCK | 40000 | All | Dmz / Any | Internal / Any |
| `DMZ Allow List` | No | ALLOW | 10001 | All | Internal / 5 MACs | Dmz / Any |
| `Block DMZ to LAN` | Yes | BLOCK | 40001 | All | Dmz / Any | Internal / Any |
| `Allow VPN to AlphSec-Mgmt` | Yes | ALLOW | 10000 | All | Vpn / Any | `AlphaSec-Mgmt` / Any |
| `Allow VPN to AlphSec-Servers` | Yes | ALLOW | 10000 | All | Vpn / Any | `AlphaSec-Servers` / Any |
| `Allow AlphSec-Mgmt to AlphSec-Servers` | Yes | ALLOW | 10000 | All | `AlphaSec-Mgmt` / Any | `AlphaSec-Servers` / Any |
| `Allow Proxmox Nodes to Galaxy PXE` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` | Internal / `AG-Galaxy-PXE-Service` / `PG-Galaxy-PXE-Callback` |
| `Allow Server-Provision callbacks to Galaxy PXE` | Yes | ALLOW | 10006 | TCP | Internal / `Server-Provision` | Internal / `AG-Galaxy-PXE-Service` / `PG-Galaxy-PXE-Callback` |
| `Allow Internal to AlphSec-Mgmt` | No | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Mgmt` / Any |
| `Allow Internal to AlphSec-Servers` | Yes | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Servers` / Any |
| `Allow edge-01 to app-01 Web` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Servers` / 192.168.80.10 / `App Access` |
| `Allow Devices to Personal-A` | No | ALLOW | 10001 | All | Internal / 11 MACs | Internal / Personal-A |
| `Block Trusted to Personal-A` | Yes | BLOCK | 10003 | All | Internal / Trusted | Internal / Personal-A |
| `Device Access --> Proxmox` | No | ALLOW | 10001 | All | Internal / 7 MACs | `AlphaSec-Mgmt` / `Proxmox-Admin-Ports` |
| `Jedi PC --> Unifi Console SSH` | No | ALLOW | 10007 | All | Internal / Jedi PC, Parrot OS-Mac and Andor-ParrotOS-PC MACs | Internal / Management |
| `Allow Secure Client to WAC HTTPS` | Yes | ALLOW | 10003 | TCP | Internal / Secure Client network | `AlphaSec-Identity` / 192.168.65.12 / 443 |
| `Allow MacBook Air and Pixel to WAC HTTPS` | No | ALLOW | 10004 | TCP | Internal / MacBook Air M3, Pixel and Parrot OS-Mac device selectors | `AlphaSec-Identity` / 192.168.65.12 / 443 |
| `Allow WAC to Secure Client WinRM` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 5985,5986 |
| `Allow Action1 Deployer to Secure Client` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 135,139,445,49152-65535 |
| `Allow Trusted to Identity RDP` | Yes | ALLOW | 10005 | TCP+UDP (IPv4) | Internal / Trusted network | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow Personal-A Hosts to Identity RDP` | Yes | ALLOW | 10006 | TCP+UDP (IPv4) | Internal / 192.168.40.179, 192.168.40.39 | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow VPN to Identity RDP` | Yes | ALLOW | 10000 | TCP+UDP (IPv4) | Vpn / Management Access network | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow Identity to MeshCentral` | Yes | ALLOW | 10002 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12, 192.168.65.20 | Internal / 192.168.40.39 / 443 |
| `Allow HQ-WS001 to NPM HTTPS` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.20 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow App Portal to Identity LDAPS` | Yes | ALLOW | 10008 | TCP (IPv4) | Internal / 192.168.40.35 | `AlphaSec-Identity` / 192.168.65.10, .11 / 636 |
| `Allow NPM to docker-blue MeshCentral` | Yes | ALLOW | 10006 | TCP (IPv4) | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.39 / 443 |
| `Allow Identity Sync Service Connection` | Yes | ALLOW | 10000 | All | External / Any | Gateway / TCP 9543 group |
| `VPN: Temp Ban` | Yes | BLOCK | 10000 | All | Vpn / Temp | Internal / Personal-A, Secure Client, Management |
| `VPN: Temp #2` | Yes | BLOCK | 10001 | All | Vpn / Temp | `AlphaSec-Servers` / Any |
| `Allow Internal to AlphaSec-Access` | Yes | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Access` / Any |
| `Allow Internal to Printer` | Yes | ALLOW | 10000 | All | Internal / Any | Untrusted / 192.168.20.212 / `PG-Printing` |
| `Allow VPN to AlphaSec-Access` | Yes | ALLOW | 10000 | All | Vpn / Any | `AlphaSec-Access` / Any |
| `Allow Internal to AlphaSec-Security` | Yes | ALLOW | 10003 | All | Internal / Any | `AlphaSec-Observability` / Any |
| `Allow VPN to AlphaSec-Security` | Yes | ALLOW | 10001 | All | Vpn / Any | `AlphaSec-Observability` / Any |
| `Allow VPN Management Access to DMZ` | Yes | ALLOW | 10000 | All | Vpn / Management Access | Dmz / Any |
| `Allow Access Services Web Egress` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Access` / .2, .3, .6 | External / `PG-Egress-Web` |
| `Allow Access Services NTP Egress` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Access` / .2, .3, .6 | External / `PG-NTP` |
| `Block AlphaSec-Access Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Access` / Any | External / Any |
| `Block Observability Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Observability` / `AG-Observability-Hosts` | External / Any |
| `Allow AlphSec-Servers to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Servers` / Any | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow DMZ to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow monitor-01 to Wazuh - Security-A` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Observability` / 192.168.73.2 | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow docker-network to Wazuh - Security-A` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow Galaxy nodes to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow VPN --> Internal Zone` | Yes | ALLOW | 10001 | All | Vpn / Management Access | Internal / Any |
| `Allow Device --> media-01` | No | ALLOW | 10005 | All | Internal / 3 MACs | Internal / Personal-A |
| `Allow NPM to media-01 web UIs` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.42 / 5055, 7878, 8080, 8096, 8989, 9696 |
| `Allow NPM to ansible-01 Semaphore` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.36 / 3000 |
| `Allow NPM to docker-main web UIs` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.35 / 2283, 3000, 3002, 3003, 3004, 3005, 6060 |
| `Allow alpha-prod-01 Hawser to NPM HTTPS` | Yes | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Servers` / 192.168.80.118 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow security-01 Hawser to NPM HTTPS` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Observability` / 192.168.72.2 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow hermes-01 to NPM HTTPS` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Servers` / 192.168.80.22 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow NPM to e2b-01 E2B` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Servers` / 192.168.80.30 / 3000-3002 |
| `Allow NPM to docker-main CLI Proxy API` | Yes | ALLOW | 10004 | TCP | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.35 / 8317 |
| `Allow NPM to docker-blue Executor` | Yes | ALLOW | 10005 | TCP | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.39 / 4400 |
| `Allow docker-blue SSH Manager to Proxmox` | Yes | ALLOW | 10004 | TCP | Internal / 192.168.40.39 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 22 |
| `Allow ubuntu-dev to Proxmox` | Yes | ALLOW | 10003 | All | Internal / 192.168.40.179 | `AlphaSec-Mgmt` / Any / `Proxmox GUI+SSH` port group |
| `Allow Trusted SSH replies to Admin Hosts` | No | ALLOW | 10000 | TCP (IPv4), established and related only | Internal / 192.168.10.211, 192.168.10.176 / source port 22 | Internal / 192.168.40.179, 192.168.40.39, 192.168.40.36 |
| `Allow NPM to alpha-prod-01 TS3 Manager` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Servers` / 192.168.80.118 / 9000 |
| `Allow NPM to security-01 Wazuh` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Observability` / 192.168.72.2 / 443 |
| `Allow NPM to splunk-siem web UI` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Observability` / 192.168.72.3 / 8000 |
| `Allow Monitor to Personal-A monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | Internal / .35, .36, .39, .42, .179 / `PG-Node-Exporter` |
| `Allow Monitor to A-Servers monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Servers` / .10, .118 / `PG-Node-Exporter` |
| `Allow Monitor to A-Access monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Access` / `AG-Reverse-Proxy` / 9100, 9101, 443 |
| `Allow Monitor to DMZ monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | Dmz / 192.168.30.10 / 9100 |
| `Allow Monitor to Proxmox monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` / 9100, 8006 |
| `Allow Monitor to Proxmox NUT` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Mgmt` / .10, .13 / 3493 |
| `Allow Observability Web Egress` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Observability-Hosts` | External / `PG-Egress-Web` |
| `Allow Observability NTP Egress` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Observability` / `AG-Observability-Hosts` | External / `PG-NTP` |
| `Allow NPM to monitor-01 web UIs` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Observability` / `AG-Monitor-Collector` / 3000, 8090, 9090 |
| `Allow Secure to monitor-01 break-glass` | No | ALLOW | 10000 | TCP | Internal / 192.168.50.241, 192.168.50.102 | `AlphaSec-Observability` / `AG-Monitor-Collector` / 3000, 8090, 9090 |
| `Allow Automation to monitor-01 SSH` | Yes | ALLOW | 10001 | TCP | Internal / 192.168.40.36 | `AlphaSec-Observability` / `AG-Monitor-Collector` / 22 |
| `Allow Monitor DNS to Gateway` | Yes | ALLOW | 10000 | All | `AlphaSec-Observability` / `AG-Monitor-Collector` | Gateway / 53 |
| `Allow VPN Management Access to PeaNUT` | Yes | ALLOW | 10000 | TCP | Vpn / Management Access | `AlphaSec-Observability` / `AG-Monitor-Collector` / 8090 |
| `Allow dkadi MacBook Air M3 to PeaNUT` | No | ALLOW | 10002 | TCP | Internal / 192.168.10.27, 192.168.10.176 | `AlphaSec-Observability` / `AG-Monitor-Collector` / 8090 |
| `Allow Monitor to Security monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Observability` / `AG-Security-Stack` / `PG-Node-Exporter` |
| `Allow splunk-siem to alert bot` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Observability` / 192.168.72.3 | `AlphaSec-Observability` / 192.168.73.2 / 8080 |
| `Allow Workstations to AD` | Yes | ALLOW | 10000 | TCP+UDP | Internal / Secure Client | `AlphaSec-Identity` / `AG-Domain-Controllers` / `PG-AD-Client` |
| `Allow PAW to Windows Admin` | No | ALLOW | 10001 | TCP | Internal / `AG-PAW` | `AlphaSec-Identity` / `AG-Identity-Servers` / `PG-Windows-Admin` |
| `Allow Identity DNS to Gateway` | Yes | ALLOW | 10000 | TCP+UDP | `AlphaSec-Identity` / Any | Gateway / Any / 53 |
| `Allow Identity NTP to Gateway` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Identity` / Any | Gateway / Any / 123 |
| `Allow Identity to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / Any | `AlphaSec-Observability` / 192.168.72.2 / `Wazuh Ports` |
| `Allow Identity Web Egress` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / Any | External / Any / 80, 443 |
| `Allow Monitor to Windows Exporter` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Observability` / `AG-Monitor-Collector` | `AlphaSec-Identity` / `AG-Identity-Servers` / `PG-Windows-Exporter` |
| `Allow Identity NTP Egress` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Identity` / Any | External / Any / 123 |
| `Block Identity Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Identity` / Any | External / Any |
| `Allow Identity to Splunk - Security-A` | Yes | ALLOW | 10001 | TCP+UDP | `AlphaSec-Identity` / Any | `AlphaSec-Observability` / 192.168.72.3 / 514 |
| `Allow Automation to Identity SSH` | Yes | ALLOW | 10002 | TCP | Internal / `AG-Automation-Hosts` | `AlphaSec-Identity` / `AG-Identity-Servers` / 22 |
| `Allow Admin to Internal` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | Internal / Any |
| `Allow Admin to AlphaSec-Security` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | `AlphaSec-Observability` / Any |
| `Allow Admin to AlphaSec-Servers` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | `AlphaSec-Servers` / Any |
| `Allow Admin to Dmz` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | Dmz / Any |
| `Allow Admin to AlphaSec-Mgmt` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | `AlphaSec-Mgmt` / Any |
| `Allow Admin to AlphaSec-Identity` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | `AlphaSec-Identity` / Any |
| `Allow Admin to Untrusted` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | Untrusted / Any |
| `Allow Admin to AlphaSec-Access (temporary)` | Yes | ALLOW | - | All | `AlphaSec-Admin` / Any | `AlphaSec-Access` / Any |
| `Allow Management Access to Admin` | Yes | ALLOW | - | All | Vpn / Management Access | `AlphaSec-Admin` / Any |
| `Allow docker-blue and ansible-01 SSH to Admin (interim)` | Yes | ALLOW | - | TCP | Internal / 192.168.40.39, 192.168.40.36 | `AlphaSec-Admin` / Any / 22 |
| `Allow ansible-01 to Proxmox (interim)` | Yes | ALLOW | - | TCP | Internal / 192.168.40.36 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 22, 8006 |
| `Allow Trusted to docker-blue RustDesk (interim)` | Yes | ALLOW | 10002 | TCP+UDP | Internal / Trusted | Internal / 192.168.40.39 / 21115-21119, 443 |

I recorded the index only for the RustDesk policy. The other eleven pass 1 policies show `-` until I read their indexes back.

## Order-Sensitive Policy Sets

The Access-to-External trio and Observability-to-External trio use indexes 10000, 10001, and 10002:

1. Allow web egress to `PG-Egress-Web`.
2. Allow NTP.
3. Block every other IPv4 destination.

Automatic respond-policy generation is disabled for all six. The observability trio uses `AG-Observability-Hosts`, `PG-Egress-Web`, and `PG-NTP`. The final controller ordering readback matched those indexes.

The monitoring, NPM, break-glass, Wazuh and automation paths keep response companions where they need them.

## Enforcement Boundaries

A UniFi policy is not sufficient for traffic landing on a Proxmox node. The [Galaxy Datacenter firewall](../../../Compute/Galaxy/Configuration/Datacenter-Firewall.md) enforces independently. I test from the source host after changing a path.

Since the Network 11 upgrade the UniFi zone endpoint returns each zone's networks; on 2026-11-16 they matched each network's `firewall_zone_id`. Before that I read membership from the networks, as recorded in [UniFi zone membership is absent from the zone-matrix endpoint](../Documentation/Troubleshooting/Zone%20Membership%20Absent%20From%20Zone-Matrix%20Endpoint%20-%202026-07-27.md).

`Allow Internal to AlphSec-Servers` admits every Internal network to SERVERS-A on every port. That includes Management, Server-Provision and Personal-A.

`Block DMZ to LAN` (40001) duplicates `Block DMZ to Internal` (40000): both block Dmz to Internal on every protocol, and the zone default already blocks Dmz to Internal. Neither adds anything while the other exists.

Eleven policies are disabled: `Allow Internal to AlphSec-Mgmt`, and the ten pass 1 disabled on 2026-11-17, which I delete on 2026-11-24. With `Device Access --> Proxmox` among them, Internal reaches MGMT-A only through the host allows: `Allow ubuntu-dev to Proxmox`, `Allow docker-blue SSH Manager to Proxmox` and `Allow ansible-01 to Proxmox (interim)`. The admin devices on Secure reach it from `AlphaSec-Admin` through `Allow Admin to AlphaSec-Mgmt`.

## Operating notes

- An interrupted create still creates. On 2026-09-19 a cancelled creation call left two identical policies one millisecond apart; I read the live list and deleted the second.
- A deleted policy is not enforced at once. On 2026-09-19 a probe still connected right after a delete and was refused about a minute later, so I repeat a refusal test before recording it.
- A policy update can drop its description without failing. I verify selectors, action, enabled state, index, protocol and response behavior, not the description.

## Records

Every policy change has a dated record with its before-and-after tests:

| Date | Change | Record |
| --- | --- | --- |
| 2026-11-17 | Secure moved to `AlphaSec-Admin`; two policies deleted, two renamed, ten disabled | [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md) |
| 2026-11-16 | Twelve `AlphaSec-Admin` and interim allows; `edge-01` selected by address in two DMZ policies | [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md) |
| 2026-10-31 | `Allow NPM to docker-blue Executor` moved from TCP 4788 to 4400 | [Executor 2 Migration](../../../../Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md) |
| 2026-09-27 | Parrot OS-Mac added to six admin policies; `Allow Trusted SSH replies to Admin Hosts` row corrected | [Parrot OS-Mac Admin Access](../Documentation/Change%20Records/Parrot%20OS-Mac%20Admin%20Access%20-%202026-09-27.md) |
| 2026-09-21 | TCP 18080 added to `Allow NPM to media-01 web UIs` for Weebarr; absent by 2026-09-24 | [Weebarr Deployment](../../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Deployment%20-%202026-09-21.md), [Weebarr Retirement](../../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Retirement%20-%202026-09-25.md) |
| 2026-09-20 | `Allow App Portal to Identity LDAPS` | [Directory Sign-In for the Portal](../../../../Platforms/App%20Portal/Documentation/Change%20Records/Directory%20Sign-In%20for%20the%20Portal%20-%202026-09-20.md) |
| 2026-09-19 | `Allow HQ-WS001 to NPM HTTPS` replaced `Allow Identity to App Portal`; TCP 3004 added to `Allow NPM to docker-main web UIs` | [Internal HTTPS record](../../../../Platforms/App%20Portal/Documentation/Change%20Records/Internal%20HTTPS%2C%20ObiPC%20Enrollment%20and%20the%20First%20Self-Update%20-%202026-09-19.md), [App Portal test path](../../../../Platforms/App%20Portal/Documentation/Change%20Records/Credential%2C%20Catalog%20Verification%20and%20Self-Update%20-%202026-09-19.md) |
| 2026-09-19 | `Allow Secure to HQ-WS001 SSH` | [HQ-WS001 SSH Enablement](../../../../Platforms/Active%20Directory/Documentation/Change%20Records/HQ-WS001%20SSH%20Enablement%20-%202026-09-19.md) |
| 2026-09-16 | Portainer policies removed; two unrecorded policies added to this table | [Policy and DNS Readback](../Documentation/Change%20Records/Policy%20and%20DNS%20Readback%20-%202026-09-16.md), [Portainer Retirement](../../../../Archive/Platforms/Portainer/Documentation/Change%20Records/Retirement%20-%202026-09-16.md) |
| 2026-09-15 | Dockhand port 3003 and the two Hawser-to-NPM allows | [Dockge Replacement](../../../../Platforms/Dockhand/Documentation/Change%20Records/Dockge%20Replacement%20-%202026-09-15.md) |
| 2026-09-13 | `Allow NPM to docker-blue MeshCentral` | [MeshCentral Internal HTTPS](../../../../Platforms/MeshCentral/Documentation/Change%20Records/Internal%20HTTPS%20Through%20Nginx%20Proxy%20Manager%20-%202026-09-13.md) |
| 2026-09-12 | `Allow Identity to MeshCentral` | [MeshCentral Deployment](../../../../Platforms/MeshCentral/Documentation/Change%20Records/Deployment%20-%202026-09-12.md) |
| 2026-09-12 | Three identity RDP allows | [Domain Machine RDP Enablement](../../../../Platforms/Active%20Directory/Documentation/Change%20Records/Domain%20Machine%20RDP%20Enablement%20-%202026-09-12.md) |
| 2026-09-12 | Game 01 policies removed | [Game 01 Retirement](../../../../Archive/Platforms/Game%20Servers/Documentation/Change%20Records/Game%2001%20Retirement%20-%202026-09-12.md) |
| 2026-09-12 | `Allow Action1 Deployer to Secure Client` | [AD Deployer Preparation](../../../../Platforms/Action1/Documentation/Change%20Records/AD%20Deployer%20Preparation%20-%202026-09-12.md), [alert investigation](../../../../Security/Incidents/UniFi/Action1%20Remote%20Service%20Control%20Alert%20-%202026-09-12.md) |
| 2026-09-12 | Three Windows Admin Center allows | [WAC Deployment](../../../../Platforms/Windows%20Admin%20Center/Documentation/Change%20Records/Deployment%20-%202026-09-12.md) |
| 2026-09-09 | Identity NTP egress and its order | [Identity NTP and Client DNS](../Documentation/Change%20Records/Identity%20NTP%20and%20Client%20DNS%20-%202026-09-09.md) |
| 2026-09-07 | Identity policies verified; `Allow Identity to Splunk - Security-A` | [Identity Plane Network Preparation](../Documentation/Change%20Records/Identity%20Plane%20Network%20Preparation%20-%202026-09-07.md) |
| 2026-09-06 | Seven policy names matched to the controller spelling | [Documentation Staleness Audit](../../../../Operations/Maintenance/Documentation%20Staleness%20Audit%20-%202026-09-06.md) |
| 2026-09-02 | `Allow splunk-siem to alert bot`; port 9102 for What's Up Docker | [Monitoring Ports](../Documentation/Change%20Records/Monitoring%20Ports%20for%20What's%20Up%20Docker%20and%20the%20Alert%20Bot%20-%202026-09-02.md) |
| 2026-08-31 | `Allow docker-blue SSH Manager to Proxmox` | [SSH Manager Fleet Reach Completion](../../../../Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/SSH%20Manager%20Fleet%20Reach%20Completion%20-%202026-08-31.md) |
| 2026-08-30 | `Allow NPM to docker-blue Executor` | [Executor Initial Deployment](../../../../Platforms/Executor/Documentation/Change%20Records/Initial%20Deployment%20-%202026-08-30.md) |
| 2026-08-19 | 68 Kasm and LAB-MGMT policies deleted; CLI Proxy API policy moved to `docker-main` | [Kasm Workspaces Decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md), [CLI Proxy API Relocation](../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Relocation%20to%20docker-main%20-%202026-08-19.md) |
| 2026-08-13 | Workstation access moved to `ubuntu-dev` | [ubuntu-dev Workstation Access](../Documentation/Change%20Records/ubuntu-dev%20Workstation%20Access%20-%202026-08-13.md) |
| 2026-08-10 | CLI Proxy API policy created | [CLI Proxy API Internal HTTPS](../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Internal%20HTTPS%20-%202026-08-10.md) |
| 2026-08-08 | `Allow VPN Management Access to DMZ` | [VPN Management Access to DMZ](../Documentation/Change%20Records/VPN%20Management%20Access%20to%20DMZ%20-%202026-08-08.md) |
| 2026-07-27 | Zone and object consolidation: 431 policies to 361, 16 zones to 14 | [Zone and Object Consolidation](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md), [evidence](../Evidence/Zone%20and%20Object%20Consolidation%20-%202026-07-27/Evidence-Index.md), [pre-consolidation inventory](../../../../Archive/Infrastructure/Network/UniFi/Configuration/Firewall/Firewall%20Policies%20-%20Pre-Consolidation%20-%202026-07-27.md) |
| 2026-07-27 | MGMT-A lockdown | [MGMT-A Final Lockdown](../Documentation/Change%20Records/MGMT-A%20Final%20Lockdown%20-%202026-07-27.md) |
