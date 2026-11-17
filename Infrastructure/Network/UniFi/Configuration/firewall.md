# UniFi Firewall Policies

**Created:** 2026-07-09  
**Last updated:** 2026-11-17

Ahsoka Gateway runs UniFi's zone-based firewall. The controller holds 137 user-defined policies, 128 allows and nine blocks. 73 are enabled: 67 allows and six blocks. The 64 disabled ones are `Allow Internal to AlphSec-Mgmt`, the eight that pass 1 of the trust zone redesign disabled on 2026-11-17 and did not delete, the 53 that pass 2 disabled the same day, and the two that the `ubuntu-dev` move disabled that afternoon. All 64 stay until 2026-11-24, then get deleted with the empty `AlphaSec-Access` zone. On 2026-11-16 a full list returned exactly 90 user-defined names, and with generated policies included it returned 383: my 90, 143 zone-pair defaults, 70 response companions and 80 other predefined policies. The twelve policies I created that night for the trust zone redesign made 102, and the two I deleted on 2026-11-17 left 100. Pass 2 the same day deleted five and created 41, which left 136; the `ubuntu-dev` move added one, which left 137, all in the table below. I have not recounted the generated policies since: the 10 `Isolated Networks` blocks went with Proton-WiFi, `AlphaSec-Admin` and `AlphaSec-Core` brought their own zone-pair defaults, and the `Temp` VPN server went in pass 2. Generated policies are not listed here; the zone defaults are summarised in [zone defaults](zone.md#zone-defaults).

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, after pass 2: the policy count, every policy's name, action, enabled state, index, zones and MAC count, and the full selectors and ports of the 41 policies pass 2 created and the five it edited. Ports and address selectors were last read policy by policy on 2026-09-24 for the 13 policies that name Nginx Proxy Manager (`Allow NPM to media-01 web UIs` carries 5055, 7878, 8080, 8096, 8989 and 9696, with no 18080), and on each policy's own change date since. Network 11 re-keyed policies created before the upgrade to UUIDs, so the 24-character IDs in older records no longer match; `Allow hermes-01 to NPM HTTPS` is now `36ed70d1-571d-4f8c-baa1-626c409cd3de`.

- 2026-09-27: I removed WUD TCP 9102 from the exporter port group and both inline NPM/monitoring policies after retiring all six instances. [Retirement](../../../../Platforms/Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Recent changes

- 2026-11-17: `ubuntu-dev` moved to Secure (`AlphaSec-Admin`) at `192.168.50.179`. I took `192.168.40.179` out of the four Automation SSH policies and out of `AG-Automation-Hosts`, renamed the two Identity policies that had named it after `docker-blue` alone, disabled `Allow ubuntu-dev to Proxmox GUI and SPICE` and `Allow ubuntu-dev to Printer`, which the Admin allow-alls now cover, and created `Allow monitor-01 to ubuntu-dev node exporter` (`592aa2d0-e75e-4622-bd77-00d7ec40b549`), TCP 9100 from `192.168.73.2` in `AlphaSec-Core` to `192.168.50.179` in `AlphaSec-Admin`, logging on. [ubuntu-dev Move to Secure](../Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 2. I created 41 policies, each with flow logging on: the 40 that name the new `AlphaSec-Core` zone as source or destination, and `Block Internal to Dmz`. Inside Core to `AlphaSec-Servers` the order reads `Allow Automation SSH to AlphaSec-Servers` 10000, `Block Core SSH to AlphaSec-Servers` 10001, `Allow Core to AlphaSec-Servers` 10002, and Core to Dmz the same with the Dmz three; the Core egress trio reads 10000, 10001, 10002. I deleted five: `VPN: Temp Ban` and `VPN: Temp #2` with the disabled `Temp` VPN server, `Allow Devices to Personal-A` and `Allow Device --> media-01`, and `Block Trusted to Personal-A`. Personal-A (40), Access-A (85) and MONITOR-A (73) moved into `AlphaSec-Core`, and `AlphaSec-Observability` was renamed `AlphaSec-Security`. `Allow VPN to AlphSec-Mgmt`, `Allow VPN to AlphSec-Servers` and `Allow VPN to AlphaSec-Security` now take the `Management Access` network as source instead of the whole Vpn zone, and `Allow VPN to Identity RDP` carries TCP and UDP 22 and 3389. `Allow Internal to Printer` became `Allow Internal to Untrusted`: destination all of Untrusted, all ports, flow logging on. I disabled 53 policies that pass 2 replaces, including the three pass 1 interim policies and `Allow Admin to AlphaSec-Access (temporary)`. The controller holds 136 policies: 127 allow and nine block; 74 enabled (68 allow, six block) and 62 disabled. [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 1. Secure (VLAN 50) moved from `Internal` to `AlphaSec-Admin`, so the twelve pass 1 policies from 2026-11-16 now match traffic. The controller took Secure out of every policy that named it: `Allow Workstations to AD` now has Secure Client alone as its source, and `VPN: Temp Ban` no longer names Secure as a destination. I renamed `Allow Secure and Secure Client to WAC HTTPS` to `Allow Secure Client to WAC HTTPS` and `Allow Admin Networks to Identity RDP` to `Allow Trusted to Identity RDP`, to match their new sources. I deleted `Allow Secure to HQ-WS001 SSH` and `Docker -> Jedi PC`, which the controller had emptied and disabled. I disabled ten policies that pass 1 replaces: `Allow Devices to Personal-A`, `Device Access --> Proxmox`, `DMZ Allow List`, `Jedi PC --> Unifi Console SSH`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow Trusted SSH replies to Admin Hosts`, `Allow PAW to Windows Admin` and `Allow Device --> media-01`. They stay disabled until 2026-11-24, then get deleted. The controller holds 100 policies, 89 of them enabled. [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).
- 2026-11-16: Trust zone redesign, pass 0 and pass 1 preparation. `Allow edge-01 to app-01 Web` and `Allow DMZ to Wazuh - Security-A` now select `edge-01` by `192.168.30.10` instead of its MAC; flow logs showed both still matching `edge-01` traffic after the edit. I created twelve allows, each with return traffic and flow logging on: eight from the new `AlphaSec-Admin` zone, two into it, and two other interim paths. `Allow Admin to AlphaSec-Security` already carries the name the observability zone takes in pass 2. That day only `Allow Trusted to docker-blue RustDesk (interim)` matched traffic; the rest waited for Secure to move into `AlphaSec-Admin`, which it did on 2026-11-17. The RustDesk policy is one TCP-and-UDP policy, so it also opens UDP 21115, 21117 to 21119 and 443 to `docker-blue`, which listens on none of them. I moved it to index 10002 in Internal to Internal, above `Block Trusted to Personal-A`, which moved the five policies from there down to 10003 through 10007. The 10 `Isolated Networks` blocks went with Proton-WiFi. [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md).
- 2026-11-16: Readback after the Network 11.0.102 upgrade. No policy changed. `Allow Device --> media-01` holds three MACs, not the two this table had. The zone endpoint now returns zone membership.
- 2026-11-11: I created `Allow NPM to e2b-01 E2B` (`c194c04e-12f3-41b5-98fe-723ab776d682`), TCP IPv4 from NPM at `192.168.85.2` in `AlphaSec-Access` to `192.168.80.30` ports 3000 to 3002 in `AlphaSec-Servers`, logging on, modelled on `Allow NPM to alpha-prod-01 TS3 Manager`. Through it NPM serves the E2B API, dashboard and sandbox proxy; `https://api.e2b.alphasecunited.com/health` returned `200`. The same evening UniFi's intrusion prevention dropped SSH from `ansible-01`, and later `ubuntu-dev`, to `192.168.80.30` as `Scanning Activity` (`EMERGING_SCAN`) after several connections within minutes; no policy was involved. [Embed Trial Deployment](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).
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

Every custom policy uses the `Always` schedule. The Source and Destination columns name the live zone and selector. Policy names keep their original wording after a zone rename, so seven still read `AlphSec` or `A-Servers` while the zones they point at read `AlphaSec`, and the three `Observability` egress policies point at `AlphaSec-Security`. Names ending `(Core)` repeat the name of a disabled policy they replace; they lose the suffix when the old one is deleted. Disabled policies keep the zones and addresses they had: those that name a Personal-A, Access-A or MONITOR-A address still show the zone that network was in before pass 2.

| Policy | Enabled | Action | Index | Protocol | Source | Destination |
|---|---|---|---:|---|---|---|
| `Block DMZ to Internal` | No | BLOCK | 40000 | All | Dmz / Any | Internal / Any |
| `DMZ Allow List` | No | ALLOW | 10001 | All | Internal / 5 MACs | Dmz / Any |
| `Block DMZ to LAN` | No | BLOCK | 40001 | All | Dmz / Any | Internal / Any |
| `Allow VPN to AlphSec-Mgmt` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Mgmt` / Any |
| `Allow VPN to AlphSec-Servers` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Servers` / Any |
| `Allow AlphSec-Mgmt to AlphSec-Servers` | No | ALLOW | 10000 | All | `AlphaSec-Mgmt` / Any | `AlphaSec-Servers` / Any |
| `Allow Proxmox Nodes to Galaxy PXE` | No | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` | Internal / `AG-Galaxy-PXE-Service` / `PG-Galaxy-PXE-Callback` |
| `Allow Server-Provision callbacks to Galaxy PXE` | No | ALLOW | 10006 | TCP | Internal / `Server-Provision` | Internal / `AG-Galaxy-PXE-Service` / `PG-Galaxy-PXE-Callback` |
| `Allow Internal to AlphSec-Mgmt` | No | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Mgmt` / Any |
| `Allow Internal to AlphSec-Servers` | No | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Servers` / Any |
| `Allow edge-01 to app-01 Web` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Servers` / 192.168.80.10 / `App Access` |
| `Device Access --> Proxmox` | No | ALLOW | 10001 | All | Internal / 7 MACs | `AlphaSec-Mgmt` / `Proxmox-Admin-Ports` |
| `Jedi PC --> Unifi Console SSH` | No | ALLOW | 10007 | All | Internal / Jedi PC, Parrot OS-Mac and Andor-ParrotOS-PC MACs | Internal / Management |
| `Allow Secure Client to WAC HTTPS` | Yes | ALLOW | 10003 | TCP | Internal / Secure Client network | `AlphaSec-Identity` / 192.168.65.12 / 443 |
| `Allow MacBook Air and Pixel to WAC HTTPS` | No | ALLOW | 10004 | TCP | Internal / MacBook Air M3, Pixel and Parrot OS-Mac device selectors | `AlphaSec-Identity` / 192.168.65.12 / 443 |
| `Allow WAC to Secure Client WinRM` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 5985,5986 |
| `Allow Action1 Deployer to Secure Client` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 135,139,445,49152-65535 |
| `Allow Trusted to Identity RDP` | Yes | ALLOW | 10005 | TCP+UDP (IPv4) | Internal / Trusted network | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow Personal-A Hosts to Identity RDP` | No | ALLOW | 10006 | TCP+UDP (IPv4) | Internal / 192.168.40.179, 192.168.40.39 | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow VPN to Identity RDP` | Yes | ALLOW | 10000 | TCP+UDP (IPv4) | Vpn / Management Access network | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 22, 3389 |
| `Allow Identity to MeshCentral` | No | ALLOW | 10002 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12, 192.168.65.20 | Internal / 192.168.40.39 / 443 |
| `Allow HQ-WS001 to NPM HTTPS` | No | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.20 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow App Portal to Identity LDAPS` | No | ALLOW | 10008 | TCP (IPv4) | Internal / 192.168.40.35 | `AlphaSec-Identity` / 192.168.65.10, .11 / 636 |
| `Allow NPM to docker-blue MeshCentral` | No | ALLOW | 10006 | TCP (IPv4) | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.39 / 443 |
| `Allow Identity Sync Service Connection` | Yes | ALLOW | 10000 | All | External / Any | Gateway / TCP 9543 group |
| `Allow Internal to AlphaSec-Access` | No | ALLOW | 10000 | All | Internal / Any | `AlphaSec-Access` / Any |
| `Allow Internal to Untrusted` | Yes | ALLOW | 10000 | All | Internal / Any | Untrusted / Any |
| `Allow VPN to AlphaSec-Access` | No | ALLOW | 10000 | All | Vpn / Any | `AlphaSec-Access` / Any |
| `Allow Internal to AlphaSec-Security` | No | ALLOW | 10003 | All | Internal / Any | `AlphaSec-Security` / Any |
| `Allow VPN to AlphaSec-Security` | Yes | ALLOW | 10001 | All | Vpn / Management Access network | `AlphaSec-Security` / Any |
| `Allow VPN Management Access to DMZ` | No | ALLOW | 10000 | All | Vpn / Management Access | Dmz / Any |
| `Allow Access Services Web Egress` | No | ALLOW | 10000 | TCP | `AlphaSec-Access` / .2, .3, .6 | External / `PG-Egress-Web` |
| `Allow Access Services NTP Egress` | No | ALLOW | 10001 | UDP | `AlphaSec-Access` / .2, .3, .6 | External / `PG-NTP` |
| `Block AlphaSec-Access Other External Egress` | No | BLOCK | 10002 | All | `AlphaSec-Access` / Any | External / Any |
| `Block Observability Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Security` / `AG-Observability-Hosts` | External / Any |
| `Allow AlphSec-Servers to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Servers` / Any | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow DMZ to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow monitor-01 to Wazuh - Security-A` | No | ALLOW | 10001 | TCP | `AlphaSec-Security` / 192.168.73.2 | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow docker-network to Wazuh - Security-A` | No | ALLOW | 10003 | TCP | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow Galaxy nodes to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow VPN --> Internal Zone` | No | ALLOW | 10001 | All | Vpn / Management Access | Internal / Any |
| `Allow NPM to media-01 web UIs` | No | ALLOW | 10000 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.42 / 5055, 7878, 8080, 8096, 8989, 9696 |
| `Allow NPM to ansible-01 Semaphore` | No | ALLOW | 10001 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.36 / 3000 |
| `Allow NPM to docker-main web UIs` | No | ALLOW | 10002 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | Internal / 192.168.40.35 / 2283, 3000, 3002, 3003, 3004, 3005, 6060 |
| `Allow alpha-prod-01 Hawser to NPM HTTPS` | No | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Servers` / 192.168.80.118 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow security-01 Hawser to NPM HTTPS` | No | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Security` / 192.168.72.2 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow hermes-01 to NPM HTTPS` | No | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Servers` / 192.168.80.22 | `AlphaSec-Access` / 192.168.85.2 / 443 |
| `Allow NPM to e2b-01 E2B` | No | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Servers` / 192.168.80.30 / 3000-3002 |
| `Allow NPM to docker-main CLI Proxy API` | No | ALLOW | 10004 | TCP | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.35 / 8317 |
| `Allow NPM to docker-blue Executor` | No | ALLOW | 10005 | TCP | `AlphaSec-Access` / 192.168.85.2 | Internal / 192.168.40.39 / 4400 |
| `Allow docker-blue SSH Manager to Proxmox` | No | ALLOW | 10004 | TCP | Internal / 192.168.40.39 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 22 |
| `Allow ubuntu-dev to Proxmox` | No | ALLOW | 10003 | All | Internal / 192.168.40.179 | `AlphaSec-Mgmt` / Any / `Proxmox GUI+SSH` port group |
| `Allow Trusted SSH replies to Admin Hosts` | No | ALLOW | 10000 | TCP (IPv4), established and related only | Internal / 192.168.10.211, 192.168.10.176 / source port 22 | Internal / 192.168.40.179, 192.168.40.39, 192.168.40.36 |
| `Allow NPM to alpha-prod-01 TS3 Manager` | No | ALLOW | 10000 | TCP | `AlphaSec-Access` / 192.168.85.2 | `AlphaSec-Servers` / 192.168.80.118 / 9000 |
| `Allow NPM to security-01 Wazuh` | No | ALLOW | 10001 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Security` / 192.168.72.2 / 443 |
| `Allow NPM to splunk-siem web UI` | No | ALLOW | 10002 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Security` / 192.168.72.3 / 8000 |
| `Allow Monitor to Personal-A monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | Internal / .35, .36, .39, .42, .179 / `PG-Node-Exporter` |
| `Allow Monitor to A-Servers monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Servers` / .10, .118 / `PG-Node-Exporter` |
| `Allow Monitor to A-Access monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Access` / `AG-Reverse-Proxy` / 9100, 9101, 443 |
| `Allow Monitor to DMZ monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | Dmz / 192.168.30.10 / 9100 |
| `Allow Monitor to Proxmox monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` / 9100, 8006 |
| `Allow Monitor to Proxmox NUT` | No | ALLOW | 10001 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Mgmt` / .10, .13 / 3493 |
| `Allow Observability Web Egress` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Observability-Hosts` | External / `PG-Egress-Web` |
| `Allow Observability NTP Egress` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Security` / `AG-Observability-Hosts` | External / `PG-NTP` |
| `Allow NPM to monitor-01 web UIs` | No | ALLOW | 10000 | TCP | `AlphaSec-Access` / `AG-Reverse-Proxy` | `AlphaSec-Security` / `AG-Monitor-Collector` / 3000, 8090, 9090 |
| `Allow Secure to monitor-01 break-glass` | No | ALLOW | 10000 | TCP | Internal / 192.168.50.241, 192.168.50.102 | `AlphaSec-Security` / `AG-Monitor-Collector` / 3000, 8090, 9090 |
| `Allow Automation to monitor-01 SSH` | No | ALLOW | 10001 | TCP | Internal / 192.168.40.36 | `AlphaSec-Security` / `AG-Monitor-Collector` / 22 |
| `Allow Monitor DNS to Gateway` | No | ALLOW | 10000 | All | `AlphaSec-Security` / `AG-Monitor-Collector` | Gateway / 53 |
| `Allow VPN Management Access to PeaNUT` | No | ALLOW | 10000 | TCP | Vpn / Management Access | `AlphaSec-Security` / `AG-Monitor-Collector` / 8090 |
| `Allow dkadi MacBook Air M3 to PeaNUT` | No | ALLOW | 10002 | TCP | Internal / 192.168.10.27, 192.168.10.176 | `AlphaSec-Security` / `AG-Monitor-Collector` / 8090 |
| `Allow Monitor to Security monitoring` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Security` / `AG-Security-Stack` / `PG-Node-Exporter` |
| `Allow splunk-siem to alert bot` | No | ALLOW | 10002 | TCP | `AlphaSec-Security` / 192.168.72.3 | `AlphaSec-Security` / 192.168.73.2 / 8080 |
| `Allow Workstations to AD` | Yes | ALLOW | 10000 | TCP+UDP | Internal / Secure Client | `AlphaSec-Identity` / `AG-Domain-Controllers` / `PG-AD-Client` |
| `Allow PAW to Windows Admin` | No | ALLOW | 10001 | TCP | Internal / `AG-PAW` | `AlphaSec-Identity` / `AG-Identity-Servers` / `PG-Windows-Admin` |
| `Allow Identity DNS to Gateway` | Yes | ALLOW | 10000 | TCP+UDP | `AlphaSec-Identity` / Any | Gateway / Any / 53 |
| `Allow Identity NTP to Gateway` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Identity` / Any | Gateway / Any / 123 |
| `Allow Identity to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / Any | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow Identity Web Egress` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / Any | External / Any / 80, 443 |
| `Allow Monitor to Windows Exporter` | No | ALLOW | 10000 | TCP | `AlphaSec-Security` / `AG-Monitor-Collector` | `AlphaSec-Identity` / `AG-Identity-Servers` / `PG-Windows-Exporter` |
| `Allow Identity NTP Egress` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Identity` / Any | External / Any / 123 |
| `Block Identity Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Identity` / Any | External / Any |
| `Allow Identity to Splunk - Security-A` | Yes | ALLOW | 10001 | TCP+UDP | `AlphaSec-Identity` / Any | `AlphaSec-Security` / 192.168.72.3 / 514 |
| `Allow Automation to Identity SSH` | No | ALLOW | 10002 | TCP | Internal / `AG-Automation-Hosts` | `AlphaSec-Identity` / `AG-Identity-Servers` / 22 |
| `Allow Admin to Internal` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Internal / Any |
| `Allow Admin to AlphaSec-Security` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Security` / Any |
| `Allow Admin to AlphaSec-Servers` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Servers` / Any |
| `Allow Admin to Dmz` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Dmz / Any |
| `Allow Admin to AlphaSec-Mgmt` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Mgmt` / Any |
| `Allow Admin to AlphaSec-Identity` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Identity` / Any |
| `Allow Admin to Untrusted` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Untrusted / Any |
| `Allow Admin to AlphaSec-Access (temporary)` | No | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Access` / Any |
| `Allow Management Access to Admin` | Yes | ALLOW | 10000 | All | Vpn / Management Access | `AlphaSec-Admin` / Any |
| `Allow docker-blue and ansible-01 SSH to Admin (interim)` | No | ALLOW | 10000 | TCP | Internal / 192.168.40.39, 192.168.40.36 | `AlphaSec-Admin` / Any / 22 |
| `Allow ansible-01 to Proxmox (interim)` | No | ALLOW | 10005 | TCP | Internal / 192.168.40.36 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 22, 8006 |
| `Allow Trusted to docker-blue RustDesk (interim)` | No | ALLOW | 10002 | TCP+UDP | Internal / Trusted | Internal / 192.168.40.39 / 21115-21119, 443 |
| `Allow Admin to AlphaSec-Core` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Core` / Any |
| `Allow Core to Core` | Yes | ALLOW | 10000 | All | `AlphaSec-Core` / Any | `AlphaSec-Core` / Any |
| `Allow Automation SSH to AlphaSec-Servers` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.39, .36 | `AlphaSec-Servers` / Any / 22 |
| `Block Core SSH to AlphaSec-Servers` | Yes | BLOCK | 10001 | TCP | `AlphaSec-Core` / Any | `AlphaSec-Servers` / Any / 22 |
| `Allow Core to AlphaSec-Servers` | Yes | ALLOW | 10002 | All | `AlphaSec-Core` / Any | `AlphaSec-Servers` / Any |
| `Allow Automation SSH to Dmz` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.39, .36 | Dmz / Any / 22 |
| `Block Core SSH to Dmz` | Yes | BLOCK | 10001 | TCP | `AlphaSec-Core` / Any | Dmz / Any / 22 |
| `Allow Core to Dmz` | Yes | ALLOW | 10002 | All | `AlphaSec-Core` / Any | Dmz / Any |
| `Allow Core to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / Any | `AlphaSec-Security` / 192.168.72.2 / `Wazuh Ports` |
| `Allow NPM to security-01 Wazuh web` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Core` / 192.168.85.2 | `AlphaSec-Security` / 192.168.72.2 / 443 |
| `Allow NPM to splunk-siem web UI (Core)` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Core` / 192.168.85.2 | `AlphaSec-Security` / 192.168.72.3 / 8000 |
| `Allow monitor-01 to Security exporters` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Security` / 192.168.72.2, .3 / `PG-Node-Exporter` |
| `Allow Automation to Security SSH` | Yes | ALLOW | 10004 | TCP | `AlphaSec-Core` / 192.168.40.39, .36 | `AlphaSec-Security` / Any / 22 |
| `Allow docker-blue to security-01 3000` | Yes | ALLOW | 10005 | TCP | `AlphaSec-Core` / 192.168.40.39 | `AlphaSec-Security` / 192.168.72.2 / 3000 |
| `Allow monitor-01 to Proxmox monitoring (Core)` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 9100, 8006 |
| `Allow monitor-01 to Proxmox NUT (Core)` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Mgmt` / .10, .13 / 3493 |
| `Allow Automation to Proxmox SSH` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Core` / 192.168.40.39, .36 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 22 |
| `Allow ansible-01 to Proxmox GUI` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Core` / 192.168.40.36 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 8006 |
| `Allow ubuntu-dev to Proxmox GUI and SPICE` | No | ALLOW | 10004 | TCP | `AlphaSec-Core` / 192.168.40.179 | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 / 8006, 3128 |
| `Allow docker-main to Identity LDAPS` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.35 | `AlphaSec-Identity` / 192.168.65.10, .11 / 636 |
| `Allow docker-blue to Identity SSH (Core)` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Core` / 192.168.40.39 | `AlphaSec-Identity` / 192.168.65.10, .11, .12 / 22 |
| `Allow docker-blue to Identity RDP` | Yes | ALLOW | 10002 | TCP+UDP | `AlphaSec-Core` / 192.168.40.39 | `AlphaSec-Identity` / 192.168.65.10, .11, .12, .20 / 3389 |
| `Allow monitor-01 to Windows Exporter (Core)` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Identity` / 192.168.65.10, .11, .12 / `PG-Windows-Exporter` |
| `Allow docker-blue and ansible-01 SSH to Admin` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.39, 192.168.40.36 | `AlphaSec-Admin` / Any / 22 |
| `Allow docker-blue SSH to Secure Client` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.39 | Internal / Secure Client network / 22 |
| `Allow monitor-01 to ubuntu-dev node exporter` | Yes | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Admin` / 192.168.50.179 / 9100 |
| `Allow NPM and monitor-01 Web Egress` | Yes | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Core` / 192.168.85.2, 192.168.73.2 | External / `PG-Egress-Web` |
| `Allow NPM and monitor-01 NTP Egress` | Yes | ALLOW | 10001 | UDP (IPv4) | `AlphaSec-Core` / 192.168.85.2, 192.168.73.2 | External / `PG-NTP` |
| `Block NPM and monitor-01 Other External Egress` | Yes | BLOCK | 10002 | All (IPv4) | `AlphaSec-Core` / 192.168.85.2, 192.168.73.2 | External / Any |
| `Allow ubuntu-dev to Printer` | No | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.179 | Untrusted / 192.168.20.212 / `PG-Printing` |
| `Allow splunk-siem to alert bot (Core)` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Security` / 192.168.72.3 | `AlphaSec-Core` / 192.168.73.2 / 8080 |
| `Allow security-01 Hawser to NPM HTTPS (Core)` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Security` / 192.168.72.2 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Allow alpha-prod-01 and hermes-01 to NPM HTTPS` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Servers` / 192.168.80.118, 192.168.80.22 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Allow Proxmox Nodes to Galaxy PXE (Core)` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / .10, .11, .12, .13, .14 | `AlphaSec-Core` / 192.168.40.36 / `PG-Galaxy-PXE-Callback` |
| `Allow Internal to NPM` | Yes | ALLOW | 10000 | TCP | Internal / Any | `AlphaSec-Core` / 192.168.85.2 / 80, 443 |
| `Allow Server-Provision to Galaxy PXE callback` | Yes | ALLOW | 10001 | TCP | Internal / `Server-Provision` | `AlphaSec-Core` / 192.168.40.36 / `PG-Galaxy-PXE-Callback` |
| `Allow Server-Provision to Galaxy TFTP` | Yes | ALLOW | 10002 | UDP | Internal / `Server-Provision` | `AlphaSec-Core` / 192.168.40.36 / 69 |
| `Allow Internal to docker-blue RustDesk` | Yes | ALLOW | 10003 | TCP+UDP | Internal / Any | `AlphaSec-Core` / 192.168.40.39 / 21115-21119, 443 |
| `Allow Management Access to Core` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Core` / Any |
| `Allow Identity to MeshCentral (Core)` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / 192.168.65.12, 192.168.65.20 | `AlphaSec-Core` / 192.168.40.39 / 443 |
| `Allow HQ-WS001 to NPM HTTPS (Core)` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Identity` / 192.168.65.20 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Block Internal to Dmz` | Yes | BLOCK | 10002 | All | Internal / Any | Dmz / Any |

## Order-Sensitive Policy Sets

The Core-to-External trio (`Allow NPM and monitor-01 …`), the Security-to-External trio (`… Observability …`) and the disabled Access-to-External trio use indexes 10000, 10001, and 10002:

1. Allow web egress to `PG-Egress-Web`.
2. Allow NTP.
3. Block every other IPv4 destination.

Automatic respond-policy generation is disabled for all nine. The Core trio selects `192.168.85.2` and `192.168.73.2` by address, never `AlphaSec-Core` / Any, which would cut the Internet for all of Personal-A. The Security trio uses `AG-Observability-Hosts`, `PG-Egress-Web`, and `PG-NTP`. The 2026-11-17 readback matched those indexes.

The Core-to-Servers and Core-to-Dmz sets are ordered the same way: the automation SSH allow at 10000, the Core SSH block at 10001, the Core allow-all at 10002. `ubuntu-dev`, `docker-blue` and `ansible-01` keep SSH into SERVERS-A and DMZ, and every other Core host loses SSH there but keeps every other port.

`Block Internal to Dmz` sits at 10002 in Internal to Dmz, below the disabled `DMZ Allow List` at 10001.

The monitoring, NPM, break-glass, Wazuh and automation paths keep response companions where they need them.

## Enforcement Boundaries

A UniFi policy is not sufficient for traffic landing on a Proxmox node. The [Galaxy Datacenter firewall](../../../Compute/Galaxy/Configuration/Datacenter-Firewall.md) enforces independently. I test from the source host after changing a path.

Since the Network 11 upgrade the UniFi zone endpoint returns each zone's networks; on 2026-11-16 they matched each network's `firewall_zone_id`. Before that I read membership from the networks, as recorded in [UniFi zone membership is absent from the zone-matrix endpoint](../Documentation/Troubleshooting/Zone%20Membership%20Absent%20From%20Zone-Matrix%20Endpoint%20-%202026-07-27.md).

`Allow Internal to AlphSec-Servers` is disabled. Internal (Management, Server-Provision, Trusted and Secure Client) has no policy into SERVERS-A, Security-A or MGMT-A, and reaches Core only through `Allow Internal to NPM` (TCP 80, 443 to `192.168.85.2`), `Allow Internal to docker-blue RustDesk` and the two Server-Provision PXE allows.

`Block DMZ to LAN` (40001) duplicates `Block DMZ to Internal` (40000): both block Dmz to Internal on every protocol, and the zone default already blocks Dmz to Internal. Neither adds anything while the other exists.

62 policies are disabled, all to be deleted on 2026-11-24. The automation hosts reach MGMT-A from `AlphaSec-Core` through `Allow Automation to Proxmox SSH`, `Allow ansible-01 to Proxmox GUI` and `Allow ubuntu-dev to Proxmox GUI and SPICE`. The admin devices on Secure reach it from `AlphaSec-Admin` through `Allow Admin to AlphaSec-Mgmt`.

## Operating notes

- An interrupted create still creates. On 2026-09-19 a cancelled creation call left two identical policies one millisecond apart; I read the live list and deleted the second.
- A deleted policy is not enforced at once. On 2026-09-19 a probe still connected right after a delete and was refused about a minute later, so I repeat a refusal test before recording it.
- A policy update can drop its description without failing. I verify selectors, action, enabled state, index, protocol and response behavior, not the description.

## Records

Every policy change has a dated record with its before-and-after tests:

| Date | Change | Record |
| --- | --- | --- |
| 2026-11-17 | Personal-A, Access-A and MONITOR-A moved to `AlphaSec-Core`; 41 policies created, five deleted, 53 disabled, five edited | [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md) |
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
