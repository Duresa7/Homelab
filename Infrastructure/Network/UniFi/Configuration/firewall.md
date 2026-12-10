# UniFi Firewall Policies

**Created:** 2026-07-09  
**Last updated:** 2026-12-09

Ahsoka Gateway runs UniFi's zone-based firewall. The controller holds 67 user-defined policies, all enabled: 61 allows and six blocks. On 2026-11-19 I created `Allow monitor-01 to docker-admin exporters` for the new `docker-admin` VM ([docker-admin Provisioning](../../../Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md)). Before that, on 2026-11-17, I deleted `Allow monitor-01 to Windows Exporter`, which opened TCP 9182 that nothing served or scraped. Before that, the same day, I merged seven pairs of policies into one each, gave the Management Access VPN the rest of the Admin zone's reach, and put the shared address sets onto Network Lists ([Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md)). Earlier that day, after checking every zone from both sides, I deleted the 64 disabled ones left by the trust zone redesign, the `ubuntu-dev` move and the E2B retirement, and renamed the ten `… (Core)` policies to their plain names, which the deleted originals had held ([Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md)). On 2026-11-16 a full list returned exactly 90 user-defined names, and with generated policies included it returned 383: my 90, 143 zone-pair defaults, 70 response companions and 80 other predefined policies. I have not recounted the generated policies since. Generated policies are not listed here; the zone defaults are summarised in [zone defaults](zone.md#zone-defaults).

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, after the Network List cleanup: every policy's name, action, enabled state, index, protocol, IP version, zones, selectors and ports, as the inventory below shows them. Before that, after pass 2: the policy count, every policy's name, action, enabled state, index, zones and MAC count, and the full selectors and ports of the 41 policies pass 2 created and the five it edited. Ports and address selectors were last read policy by policy on 2026-09-24 for the 13 policies that name Nginx Proxy Manager (`Allow NPM to media-01 web UIs` carries 5055, 7878, 8080, 8096, 8989 and 9696, with no 18080), and on each policy's own change date since. Network 11 re-keyed policies created before the upgrade to UUIDs, so the 24-character IDs in older records no longer match; `Allow hermes-01 to NPM HTTPS` is now `36ed70d1-571d-4f8c-baa1-626c409cd3de`.

- 2026-09-27: I removed WUD TCP 9102 from the exporter port group and both inline NPM/monitoring policies after retiring all six instances. [Retirement](../../../../Platforms/Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

## Recent changes

- 2026-12-09: I deleted `Allow docker-blue to security-01 3000` through the Network API, after retiring the Wazuh MCP Server it served. The API then listed 67 user-defined policies. [Retired MCP Leftovers Cleanup](../../../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).
- 2026-11-26: New `Allow Tailscale routers to Management`, ALLOW all from `AlphaSec-Core` 192.168.85.3 and 192.168.85.4 to `Internal` 192.168.1.0/24, index 10001, so the two Tailscale subnet routers reach the switches and the AP. [Full Rollout and Subnet Routers](../../../../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md).
- 2026-11-19: Created `Allow monitor-01 to docker-admin exporters` (`ebe8b0a0-c75d-4a94-9738-017884eb54fa`), TCP IPv4 from `192.168.73.2` in `AlphaSec-Core` to `192.168.50.180` ports 9100 and 9101 in `AlphaSec-Admin`, logging and return traffic on, index 10002. Prometheus reads both docker-admin targets as `up` through it. 66 policies became 67. [docker-admin Provisioning](../../../Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).
- 2026-11-17: Deleted `Allow monitor-01 to Windows Exporter` (`b9a77a31-6e87-461e-a169-79cf2aeddbcd`) and its port list `PG-Windows-Exporter`. Prometheus had no target on TCP 9182 and the port timed out on HQ-DC01 even from `AlphaSec-Admin`. 67 policies became 66. [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md).
- 2026-11-17: Network List cleanup. Seven merges, each an edit of one policy and a delete of the other: the web and NTP egress allows in `AlphaSec-Security`, `AlphaSec-Core` and `AlphaSec-Identity` became `Allow Security Hosts Egress`, `Allow NPM and monitor-01 Egress` and `Allow Identity Egress`, TCP and UDP 80, 443 and 123; `Allow monitor-01 to Proxmox NUT` went into `Allow monitor-01 to Proxmox monitoring`; `Allow docker-blue to Identity SSH` into `Allow docker-blue to Identity SSH and RDP`; `Allow NPM to splunk-siem web UI` into `Allow NPM to Security web UIs`; and `Allow Server-Provision to Galaxy TFTP` into `Allow Server-Provision to Galaxy PXE`. `Allow VPN to Identity RDP` became `Allow VPN to AlphaSec-Identity`, all traffic, and `Allow VPN to Untrusted` is new, so the Management Access VPN reaches what `AlphaSec-Admin` reaches. UniFi keeps VPN networks in the built-in Vpn zone, so it could not join `AlphaSec-Admin`. `AG-Automation-Hosts`, `AG-Proxmox-Nodes`, `AG-Domain-Controllers` and `AG-Security-Hosts` replaced the typed-in addresses in eleven policies. Three `AlphSec` names are now spelled `AlphaSec`, and `Allow docker-blue and ansible-01 SSH to Admin` is `Allow Automation SSH to Admin`. 73 policies became 67. [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md).
- 2026-11-17: Cleanup. I deleted the 64 disabled policies, among them `Allow VPN Management Access to DMZ`, and renamed the ten `(Core)` policies, for example `Allow splunk-siem to alert bot (Core)` to `Allow splunk-siem to alert bot`. [Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md).
- 2026-11-17: `ubuntu-dev` moved to Secure (`AlphaSec-Admin`) at `192.168.50.179`. I took `192.168.40.179` out of the four Automation SSH policies and out of `AG-Automation-Hosts`, renamed the two Identity policies that had named it after `docker-blue` alone, disabled `Allow ubuntu-dev to Proxmox GUI and SPICE` and `Allow ubuntu-dev to Printer`, which the Admin allow-alls now cover, and created `Allow monitor-01 to ubuntu-dev node exporter` (`592aa2d0-e75e-4622-bd77-00d7ec40b549`), TCP 9100 from `192.168.73.2` in `AlphaSec-Core` to `192.168.50.179` in `AlphaSec-Admin`, logging on. [ubuntu-dev Move to Secure](../Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 2. I created 41 policies, each with flow logging on: the 40 that name the new `AlphaSec-Core` zone as source or destination, and `Block Internal to Dmz`. Inside Core to `AlphaSec-Servers` the order reads `Allow Automation SSH to AlphaSec-Servers` 10000, `Block Core SSH to AlphaSec-Servers` 10001, `Allow Core to AlphaSec-Servers` 10002, and Core to Dmz the same with the Dmz three; the Core egress trio reads 10000, 10001, 10002. I deleted five: `VPN: Temp Ban` and `VPN: Temp #2` with the disabled `Temp` VPN server, `Allow Devices to Personal-A` and `Allow Device --> media-01`, and `Block Trusted to Personal-A`. Personal-A (40), Access-A (85) and MONITOR-A (73) moved into `AlphaSec-Core`, and `AlphaSec-Observability` was renamed `AlphaSec-Security`. `Allow VPN to AlphSec-Mgmt`, `Allow VPN to AlphSec-Servers` and `Allow VPN to AlphaSec-Security` now take the `Management Access` network as source instead of the whole Vpn zone, and `Allow VPN to Identity RDP` carries TCP and UDP 22 and 3389. `Allow Internal to Printer` became `Allow Internal to Untrusted`: destination all of Untrusted, all ports, flow logging on. I disabled 53 policies that pass 2 replaces, including the three pass 1 interim policies and `Allow Admin to AlphaSec-Access (temporary)`. The controller holds 136 policies: 127 allow and nine block; 74 enabled (68 allow, six block) and 62 disabled. [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 1. Secure (VLAN 50) moved from `Internal` to `AlphaSec-Admin`, so the twelve pass 1 policies from 2026-11-16 now match traffic. The controller took Secure out of every policy that named it: `Allow Workstations to AD` now has Secure Client alone as its source, and `VPN: Temp Ban` no longer names Secure as a destination. I renamed `Allow Secure and Secure Client to WAC HTTPS` to `Allow Secure Client to WAC HTTPS` and `Allow Admin Networks to Identity RDP` to `Allow Trusted to Identity RDP`, to match their new sources. I deleted `Allow Secure to HQ-WS001 SSH` and `Docker -> Jedi PC`, which the controller had emptied and disabled. I disabled ten policies that pass 1 replaces: `Allow Devices to Personal-A`, `Device Access --> Proxmox`, `DMZ Allow List`, `Jedi PC --> Unifi Console SSH`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow Trusted SSH replies to Admin Hosts`, `Allow PAW to Windows Admin` and `Allow Device --> media-01`. They stay disabled until 2026-11-24, then get deleted. The controller holds 100 policies, 89 of them enabled. [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).
- 2026-11-16: Trust zone redesign, pass 0 and pass 1 preparation. `Allow edge-01 to app-01 Web` and `Allow DMZ to Wazuh - Security-A` now select `edge-01` by `192.168.30.10` instead of its MAC; flow logs showed both still matching `edge-01` traffic after the edit. I created twelve allows, each with return traffic and flow logging on: eight from the new `AlphaSec-Admin` zone, two into it, and two other interim paths. `Allow Admin to AlphaSec-Security` already carries the name the observability zone takes in pass 2. That day only `Allow Trusted to docker-blue RustDesk (interim)` matched traffic; the rest waited for Secure to move into `AlphaSec-Admin`, which it did on 2026-11-17. The RustDesk policy is one TCP-and-UDP policy, so it also opens UDP 21115, 21117 to 21119 and 443 to `docker-blue`, which listens on none of them. I moved it to index 10002 in Internal to Internal, above `Block Trusted to Personal-A`, which moved the five policies from there down to 10003 through 10007. The 10 `Isolated Networks` blocks went with Proton-WiFi. [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md).
- 2026-11-16: Readback after the Network 11.0.102 upgrade. No policy changed. `Allow Device --> media-01` holds three MACs, not the two this table had. The zone endpoint now returns zone membership.
- 2026-11-11: I created `Allow NPM to e2b-01 E2B` (`c194c04e-12f3-41b5-98fe-723ab776d682`), TCP IPv4 from NPM at `192.168.85.2` in `AlphaSec-Access` to `192.168.80.30` ports 3000 to 3002 in `AlphaSec-Servers`, logging on, modelled on `Allow NPM to alpha-prod-01 TS3 Manager`. Through it NPM serves the E2B API, dashboard and sandbox proxy; `https://api.e2b.alphasecunited.com/health` returned `200`. The same evening UniFi's intrusion prevention dropped SSH from `ansible-01`, and later `ubuntu-dev`, to `192.168.80.30` as `Scanning Activity` (`EMERGING_SCAN`) after several connections within minutes; no policy was involved. [Embed Trial Deployment](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).
- 2026-11-04: I created `Allow hermes-01 to NPM HTTPS` (`6aebf996e2482aecb9697567`), TCP 443 from `192.168.80.22` in `AlphaSec-Servers` to NPM at `192.168.85.2` in `AlphaSec-Access`, logging on, modelled on the Hawser rule. Before it, HTTPS from `hermes-01` to `executor.alphasecunited.com` timed out; after it, `/mcp` returned `401` with valid TLS. [Install and Discord Gateway](../../../../Platforms/Hermes%20Agent/Documentation/Change%20Records/Install%20and%20Discord%20Gateway%20-%202026-11-04.md#6-executor-mcp).

- 2026-11-01: I deleted `Allow Homarr to Grey Proxmox API` (`6ab919b425574794b932ace9`) and removed TCP 7575 from `Allow NPM to docker-main web UIs` when I retired Homarr. Readback of the shared policy showed `2283,3000,3002,3003,3004,3005,6060` with its source object, destination, zones and index 10002 unchanged. [Retirement](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md).

- 2026-10-31: I moved `Allow NPM to docker-blue Executor` from TCP 4788 to 4400 for Executor 2. It carried both ports while the two ran side by side, and `https://executor.alphasecunited.com/health` returned `200` through NPM after 4788 came off. I could not change its description through the UniFi MCP, so it still reads `Permit Nginx Proxy Manager to reach the Executor HTTPS upstream only.` `Allow docker-blue SSH Manager to Proxmox` keeps its name and now carries ssh-mcp, which runs on the same host and reached all five nodes that day. [Executor 2 Migration](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md), [ssh-mcp deployment](../../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Deployment%20and%20SSH%20Manager%20Replacement%20-%202026-10-31.md).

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

Every custom policy uses the `Always` schedule. The Source and Destination columns read zone / selector / ports. Custom zones and Network Lists both appear in backticks; every list name starts `AG-` or `PG-` apart from UniFi's own `Allow Identity Sync Service Connection-9543` ([Network Lists](objects.md#network-lists)). The `Observability` egress policies took `Security Hosts` names on 2026-11-17; the `Wazuh - Security-A` policies keep their older names.

| Policy | Enabled | Action | Index | Protocol | Source | Destination |
|---|---|---|---:|---|---|---|
| `Allow Tailscale routers to Management` | Yes | ALLOW | 10001 | All | `AlphaSec-Core` / 192.168.85.3, 192.168.85.4 | Internal / 192.168.1.0/24 |
| `Allow VPN to AlphaSec-Mgmt` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Mgmt` / Any |
| `Allow VPN to AlphaSec-Servers` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Servers` / Any |
| `Allow edge-01 to app-01 Web` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Servers` / 192.168.80.10 / `PG-App-Web` |
| `Allow VPN to AlphaSec-Security` | Yes | ALLOW | 10001 | All | Vpn / Management Access network | `AlphaSec-Security` / Any |
| `Block Security Hosts Other External Egress` | Yes | BLOCK | 10002 | All (IPv4) | `AlphaSec-Security` / `AG-Security-Hosts` | External / Any |
| `Allow AlphaSec-Servers to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Servers` / Any | `AlphaSec-Security` / 192.168.72.2 / `PG-Wazuh` |
| `Allow DMZ to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | Dmz / 192.168.30.10 | `AlphaSec-Security` / 192.168.72.2 / `PG-Wazuh` |
| `Allow Security Hosts Egress` | Yes | ALLOW | 10000 | TCP+UDP (IPv4) | `AlphaSec-Security` / `AG-Security-Hosts` | External / Any / `PG-Egress` |
| `Allow Galaxy nodes to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` | `AlphaSec-Security` / 192.168.72.2 / `PG-Wazuh` |
| `Allow Internal to Untrusted` | Yes | ALLOW | 10000 | All | Internal / Any | Untrusted / Any |
| `Allow Workstations to AD` | Yes | ALLOW | 10000 | TCP+UDP | Internal / Secure Client network | `AlphaSec-Identity` / `AG-Domain-Controllers` / `PG-AD-Client` |
| `Allow Identity DNS to Gateway` | Yes | ALLOW | 10000 | TCP+UDP | `AlphaSec-Identity` / Any | Gateway / Any / 53 |
| `Allow Identity NTP to Gateway` | Yes | ALLOW | 10001 | UDP | `AlphaSec-Identity` / Any | Gateway / Any / 123 |
| `Allow Identity to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / Any | `AlphaSec-Security` / 192.168.72.2 / `PG-Wazuh` |
| `Allow Identity Egress` | Yes | ALLOW | 10000 | TCP+UDP | `AlphaSec-Identity` / Any | External / Any / 80, 443, 123 |
| `Block Identity Other External Egress` | Yes | BLOCK | 10002 | All | `AlphaSec-Identity` / Any | External / Any |
| `Allow Identity to Splunk - Security-A` | Yes | ALLOW | 10001 | TCP+UDP | `AlphaSec-Identity` / Any | `AlphaSec-Security` / 192.168.72.3 / 514 |
| `Allow Secure Client to WAC HTTPS` | Yes | ALLOW | 10003 | TCP (IPv4) | Internal / Secure Client network | `AlphaSec-Identity` / 192.168.65.12 / 443 |
| `Allow WAC to Secure Client WinRM` | Yes | ALLOW | 10000 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 5985, 5986 |
| `Allow Action1 Deployer to Secure Client` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Identity` / 192.168.65.12 | Internal / Secure Client network / 135, 139, 445, 49152-65535 |
| `Allow Trusted to Identity RDP` | Yes | ALLOW | 10005 | TCP+UDP (IPv4) | Internal / Trusted network | `AlphaSec-Identity` / 192.168.65.10, 192.168.65.11, 192.168.65.12, 192.168.65.20 / 3389 |
| `Allow VPN to AlphaSec-Identity` | Yes | ALLOW | 10000 | All (IPv4) | Vpn / Management Access network | `AlphaSec-Identity` / Any |
| `Allow Identity Sync Service Connection` | Yes | ALLOW | 10000 | All | External / Any | Gateway / Any / `Allow Identity Sync Service Connection-9543` |
| `Allow Admin to Internal` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Internal / Any |
| `Allow Admin to AlphaSec-Security` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Security` / Any |
| `Allow Admin to AlphaSec-Servers` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Servers` / Any |
| `Allow Admin to Dmz` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Dmz / Any |
| `Allow Admin to AlphaSec-Mgmt` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Mgmt` / Any |
| `Allow Admin to AlphaSec-Identity` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Identity` / Any |
| `Allow Admin to Untrusted` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | Untrusted / Any |
| `Allow Management Access to Admin` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Admin` / Any |
| `Allow Admin to AlphaSec-Core` | Yes | ALLOW | 10000 | All | `AlphaSec-Admin` / Any | `AlphaSec-Core` / Any |
| `Allow Core to Core` | Yes | ALLOW | 10000 | All | `AlphaSec-Core` / Any | `AlphaSec-Core` / Any |
| `Allow Automation SSH to AlphaSec-Servers` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / `AG-Automation-Hosts` | `AlphaSec-Servers` / Any / 22 |
| `Block Core SSH to AlphaSec-Servers` | Yes | BLOCK | 10001 | TCP | `AlphaSec-Core` / Any | `AlphaSec-Servers` / Any / 22 |
| `Allow Core to AlphaSec-Servers` | Yes | ALLOW | 10002 | All | `AlphaSec-Core` / Any | `AlphaSec-Servers` / Any |
| `Allow Automation SSH to Dmz` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / `AG-Automation-Hosts` | Dmz / Any / 22 |
| `Block Core SSH to Dmz` | Yes | BLOCK | 10001 | TCP | `AlphaSec-Core` / Any | Dmz / Any / 22 |
| `Allow Core to Dmz` | Yes | ALLOW | 10002 | All | `AlphaSec-Core` / Any | Dmz / Any |
| `Allow Core to Wazuh - Security-A` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / Any | `AlphaSec-Security` / 192.168.72.2 / `PG-Wazuh` |
| `Allow NPM to Security web UIs` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Core` / 192.168.85.2 | `AlphaSec-Security` / `AG-Security-Hosts` / 443, 8000 |
| `Allow monitor-01 to Security exporters` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Security` / `AG-Security-Hosts` / `PG-Node-Exporter` |
| `Allow Automation to Security SSH` | Yes | ALLOW | 10004 | TCP | `AlphaSec-Core` / `AG-Automation-Hosts` | `AlphaSec-Security` / Any / 22 |
| `Allow monitor-01 to Proxmox monitoring` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` / 9100, 8006, 3493 |
| `Allow Automation to Proxmox SSH` | Yes | ALLOW | 10002 | TCP | `AlphaSec-Core` / `AG-Automation-Hosts` | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` / 22 |
| `Allow ansible-01 to Proxmox GUI` | Yes | ALLOW | 10003 | TCP | `AlphaSec-Core` / 192.168.40.36 | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` / 8006 |
| `Allow docker-main to Identity LDAPS` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.35 | `AlphaSec-Identity` / `AG-Domain-Controllers` / 636 |
| `Allow docker-blue to Identity SSH and RDP` | Yes | ALLOW | 10002 | TCP+UDP | `AlphaSec-Core` / 192.168.40.39 | `AlphaSec-Identity` / 192.168.65.10, 192.168.65.11, 192.168.65.12, 192.168.65.20 / 22, 3389 |
| `Allow Automation SSH to Admin` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / `AG-Automation-Hosts` | `AlphaSec-Admin` / Any / 22 |
| `Allow docker-blue SSH to Secure Client` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Core` / 192.168.40.39 | Internal / Secure Client network / 22 |
| `Allow NPM and monitor-01 Egress` | Yes | ALLOW | 10000 | TCP+UDP (IPv4) | `AlphaSec-Core` / 192.168.85.2, 192.168.73.2 | External / Any / `PG-Egress` |
| `Block NPM and monitor-01 Other External Egress` | Yes | BLOCK | 10002 | All (IPv4) | `AlphaSec-Core` / 192.168.85.2, 192.168.73.2 | External / Any |
| `Allow splunk-siem to alert bot` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Security` / 192.168.72.3 | `AlphaSec-Core` / 192.168.73.2 / 8080 |
| `Allow security-01 Hawser to NPM HTTPS` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Security` / 192.168.72.2 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Allow alpha-prod-01 and hermes-01 to NPM HTTPS` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Servers` / 192.168.80.118, 192.168.80.22 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Allow Proxmox Nodes to Galaxy PXE` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` | `AlphaSec-Core` / 192.168.40.36 / `PG-Galaxy-PXE-Callback` |
| `Allow Internal to NPM` | Yes | ALLOW | 10000 | TCP | Internal / Any | `AlphaSec-Core` / 192.168.85.2 / 80, 443 |
| `Allow Server-Provision to Galaxy PXE` | Yes | ALLOW | 10001 | TCP+UDP | Internal / Server-Provision network | `AlphaSec-Core` / 192.168.40.36 / 8080, 69 |
| `Allow Internal to docker-blue RustDesk` | Yes | ALLOW | 10003 | TCP+UDP | Internal / Any | `AlphaSec-Core` / 192.168.40.39 / 21115-21119, 443 |
| `Allow Management Access to Core` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | `AlphaSec-Core` / Any |
| `Allow Identity to MeshCentral` | Yes | ALLOW | 10000 | TCP | `AlphaSec-Identity` / 192.168.65.12, 192.168.65.20 | `AlphaSec-Core` / 192.168.40.39 / 443 |
| `Allow HQ-WS001 to NPM HTTPS` | Yes | ALLOW | 10001 | TCP | `AlphaSec-Identity` / 192.168.65.20 | `AlphaSec-Core` / 192.168.85.2 / 443 |
| `Block Internal to Dmz` | Yes | BLOCK | 10002 | All | Internal / Any | Dmz / Any |
| `Allow monitor-01 to ubuntu-dev node exporter` | Yes | ALLOW | 10001 | TCP (IPv4) | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Admin` / 192.168.50.179 / 9100 |
| `Allow monitor-01 to docker-admin exporters` | Yes | ALLOW | 10002 | TCP (IPv4) | `AlphaSec-Core` / 192.168.73.2 | `AlphaSec-Admin` / 192.168.50.180 / 9100, 9101 |
| `Allow VPN to Untrusted` | Yes | ALLOW | 10000 | All | Vpn / Management Access network | Untrusted / Any |

## Order-Sensitive Policy Sets

The Core-to-External pair (`… NPM and monitor-01 …`), the Security-to-External pair (`… Security Hosts …`) and the Identity-to-External pair each allow TCP and UDP 80, 443 and 123 at index 10000 and block every other destination at 10002. Since 2026-11-17 one allow carries web and NTP together; until then a separate NTP allow sat at 10001.

Automatic respond-policy generation is off for all six. The Core pair selects `192.168.85.2` and `192.168.73.2` by address, never `AlphaSec-Core` / Any, which would cut the Internet for all of Personal-A. The Security pair uses `AG-Security-Hosts` and `PG-Egress`; the Identity pair types the ports inline.

The Core-to-Servers and Core-to-Dmz sets are ordered the same way: the automation SSH allow at 10000, the Core SSH block at 10001, the Core allow-all at 10002. `docker-blue` and `ansible-01` (`AG-Automation-Hosts`) keep SSH into SERVERS-A and DMZ, and every other Core host loses SSH there but keeps every other port.

`Block Internal to Dmz` sits at 10002 and is the only policy from Internal to Dmz.

The monitoring, NPM, break-glass, Wazuh and automation paths keep response companions where they need them.

## Enforcement Boundaries

A UniFi policy is not sufficient for traffic landing on a Proxmox node. The [Galaxy Datacenter firewall](../../../Compute/Galaxy/Configuration/Datacenter-Firewall.md) enforces independently. I test from the source host after changing a path.

Since the Network 11 upgrade the UniFi zone endpoint returns each zone's networks; on 2026-11-16 they matched each network's `firewall_zone_id`. Before that I read membership from the networks, as recorded in [UniFi zone membership is absent from the zone-matrix endpoint](../Documentation/Troubleshooting/Zone%20Membership%20Absent%20From%20Zone-Matrix%20Endpoint%20-%202026-07-27.md).

Internal (Management, Server-Provision, Trusted and Secure Client) has no policy into SERVERS-A, Security-A or MGMT-A, and reaches Core only through `Allow Internal to NPM` (TCP 80, 443 to `192.168.85.2`), `Allow Internal to docker-blue RustDesk` and `Allow Server-Provision to Galaxy PXE`.

The zone default blocks Dmz to Internal. `docker-blue` and `ansible-01` reach MGMT-A from `AlphaSec-Core` through `Allow Automation to Proxmox SSH`, and `ansible-01` also through `Allow ansible-01 to Proxmox GUI`. The admin devices on Secure, `ubuntu-dev` among them, reach it from `AlphaSec-Admin` through `Allow Admin to AlphaSec-Mgmt`.

## Operating notes

- An interrupted create still creates. On 2026-09-19 a cancelled creation call left two identical policies one millisecond apart; I read the live list and deleted the second.
- A deleted policy is not enforced at once. On 2026-09-19 a probe still connected right after a delete and was refused about a minute later, so I repeat a refusal test before recording it.
- A policy update can drop its description without failing. I verify selectors, action, enabled state, index, protocol and response behavior, not the description.

## Records

Every policy change has a dated record with its before-and-after tests:

| Date | Change | Record |
| --- | --- | --- |
| 2026-11-19 | `Allow monitor-01 to docker-admin exporters` created; 66 policies to 67 | [docker-admin Provisioning](../../../Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md) |
| 2026-11-17 | Seven policy pairs merged, VPN given the Admin zone's reach, ten Network Lists deleted, four address lists put to use; 73 policies to 67, then 66 with the unused Windows exporter policy deleted | [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md) |
| 2026-11-17 | 64 disabled policies deleted, ten `(Core)` names restored, `AlphaSec-Access` deleted | [Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md) |
| 2026-11-17 | Personal-A, Access-A and MONITOR-A moved to `AlphaSec-Core`; 41 policies created, five deleted, 53 disabled, five edited | [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md) |
| 2026-11-17 | Secure moved to `AlphaSec-Admin`; two policies deleted, two renamed, ten disabled | [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md) |
| 2026-11-16 | Twelve `AlphaSec-Admin` and interim allows; `edge-01` selected by address in two DMZ policies | [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md) |
| 2026-10-31 | `Allow NPM to docker-blue Executor` moved from TCP 4788 to 4400 | [Executor 2 Migration](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md) |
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
| 2026-08-31 | `Allow docker-blue SSH Manager to Proxmox` | [SSH Manager Fleet Reach Completion](../../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/SSH%20Manager%20Fleet%20Reach%20Completion%20-%202026-08-31.md) |
| 2026-08-30 | `Allow NPM to docker-blue Executor` | [Executor Initial Deployment](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Initial%20Deployment%20-%202026-08-30.md) |
| 2026-08-19 | 68 Kasm and LAB-MGMT policies deleted; CLI Proxy API policy moved to `docker-main` | [Kasm Workspaces Decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md), [CLI Proxy API Relocation](../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Relocation%20to%20docker-main%20-%202026-08-19.md) |
| 2026-08-13 | Workstation access moved to `ubuntu-dev` | [ubuntu-dev Workstation Access](../Documentation/Change%20Records/ubuntu-dev%20Workstation%20Access%20-%202026-08-13.md) |
| 2026-08-10 | CLI Proxy API policy created | [CLI Proxy API Internal HTTPS](../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Internal%20HTTPS%20-%202026-08-10.md) |
| 2026-08-08 | `Allow VPN Management Access to DMZ` | [VPN Management Access to DMZ](../Documentation/Change%20Records/VPN%20Management%20Access%20to%20DMZ%20-%202026-08-08.md) |
| 2026-07-27 | Zone and object consolidation: 431 policies to 361, 16 zones to 14 | [Zone and Object Consolidation](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md), [evidence](../Evidence/Zone%20and%20Object%20Consolidation%20-%202026-07-27/Evidence-Index.md), [pre-consolidation inventory](../../../../Archive/Infrastructure/Network/UniFi/Configuration/Firewall/Firewall%20Policies%20-%20Pre-Consolidation%20-%202026-07-27.md) |
| 2026-07-27 | MGMT-A lockdown | [MGMT-A Final Lockdown](../Documentation/Change%20Records/MGMT-A%20Final%20Lockdown%20-%202026-07-27.md) |
