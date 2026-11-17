# Trust Zone and SSH Access Redesign

**Created:** 2026-11-13  
**Last updated:** 2026-11-17

**Target:** Regroup the UniFi firewall zones by trust level, give admin devices one network instead of per-device lists, and line SSH access up with the same levels  
**Execution status:** Pass 0 applied on 2026-11-16; mDNS was left on all networks by decision, not narrowed. Pass 1 applied on 2026-11-17; step 12 (ssh-mcp profiles), step 13 (Fire TVs) and the device rows of the test matrix were dropped by decision. See [Pass 0 and Pass 1 Preparation](../Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md) and [Pass 1 Completion](../Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md). Pass 2 applied on 2026-11-17; M3 was disabled because the flow read showed no use, the household rows of the test matrix were not run by decision, and the 62 disabled policies and the empty `AlphaSec-Access` zone get deleted on 2026-11-24. See [Pass 2](../Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md). Pass 3 applied on 2026-11-17 to every running host; `ubuntu-dev`'s `dkadi` account was kept because it is in use, the forwarding lines went into a new `10-no-forwarding.conf` so they win over distribution drop-ins, and the hosts that were off are open items. See [Pass 3](../Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md). The cleanup planned for 2026-11-24 ran on 2026-11-17 instead, after a full recheck: the 64 disabled policies and the empty `AlphaSec-Access` zone are deleted. See [Trust Zone Cleanup](../Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md). Fourth draft, after five review rounds.
**Execution owner:** David Kadi

This is a change plan for work I have not run. Writing it changed no live system. Every "today" statement below was read from the controller, the Proxmox firewall file or a host on 2026-11-13, and the section [What I read](#what-i-read) says how. On 2026-11-16 I read the controller again after its upgrade to Network 11.0.102: the zone defaults, and every feature that is not a firewall policy.

## Why

The controller holds 90 user-defined policies. Most of them exist for one of three reasons:

1. **Admin access is granted per device.** Five policies carry MAC lists (11, 7, 5, 3 and 3 devices) and six more name single admin addresses. A new laptop means editing all of them, plus the Proxmox `pve_admins` set.
2. **Services are reached across zones host by host.** Eleven policies exist only so Nginx Proxy Manager can reach one backend each. A new app means a new policy.
3. **Zones follow function, not trust.** Personal-A, MONITOR-A and Access-A are one trust level split over three zones, so monitoring, the reverse proxy and automation each need a policy per hop.

The goal is that these need no firewall edit: a new admin device, a new app behind NPM, a new server, a new family device.

## The trust ladder

| Level | Networks | Zone after the change | May start connections to |
|---|---|---|---|
| Admin | Secure (50) | `AlphaSec-Admin`, new | Everything |
| Core servers | Personal-A (40), MONITOR-A (73), Access-A (85) | `AlphaSec-Core`, new | Each other, SERVERS-A, DMZ, and named ports upward |
| Security | Security-A (72) | `AlphaSec-Security`, renamed from `AlphaSec-Observability` | Two named ports only; receives logs from every zone |
| Isolated servers | SERVERS-A (80) | `AlphaSec-Servers`, unchanged | Wazuh on `security-01`, NPM on 443, the Internet |
| Internet gateway | DMZ (30) | `Dmz`, unchanged | `app-01` on TCP 80 and 8000, Wazuh on `security-01`, the Internet |
| Household | Trusted (10), Secure Client (60), Management, Server-Provision (5) | `Internal`, unchanged | Each other, IoT, NPM on 80 and 443, RustDesk on `docker-blue`, the Internet |
| IoT | IoT (20) | `Untrusted`, unchanged | The Internet. It answers Admin and the household but opens nothing toward them. |
| Identity | IDENTITY-A (65) | `AlphaSec-Identity`, unchanged | As today |
| Hypervisors | MGMT-A (70), Cluster-Net (71) | `AlphaSec-Mgmt`, unchanged | As today |

One rule sits behind the table: **a higher level may open a connection to a lower one, and a lower level may not open one upward.** The firewall tracks who opened each connection, so replies return on their own. Every allow in this plan is created with return traffic on. Every block, and every new allow that crosses zones, is created with flow logging on, so the tests and the week before old policies are deleted have evidence to read.

The upward exceptions are few and named:

| From | To | Port | Why |
|---|---|---|---|
| Every zone that runs Wazuh agents | `security-01` 192.168.72.2 | TCP 1514, 1515 | Wazuh agents dial the manager |
| IDENTITY-A | `splunk-siem` 192.168.72.3 | 514 | Windows event forwarding |
| `alpha-prod-01`, `hermes-01` | NPM 192.168.85.2 | TCP 443 | Hawser, and Executor from `hermes-01` |
| `security-01` | NPM 192.168.85.2 | TCP 443 | Hawser |
| `splunk-siem` | `monitor-01` 192.168.73.2 | TCP 8080 | Alert bot |
| `edge-01` | `app-01` 192.168.80.10 | TCP 80, 8000 | The Cloudflare Tunnel delivers visitors |
| `docker-blue`, `ansible-01` | Admin | TCP 22 | ssh-mcp profiles and Ansible runs against my admin machines |
| `docker-blue` | `security-01` | TCP 3000 | Executor's Wazuh tools |
| Household | `docker-blue` | TCP 21115 to 21119, UDP 21116, TCP 443 | RustDesk, and the MeshCentral agent on ObiPC |

## Design rules

Settled on 2026-11-16, after checking what Ubiquiti has retired:

- **Zones and policies only.** Network 11 retired the old, non-zone firewall, and this controller has none left. Nothing else this plan touches is deprecated, but nothing new may rest on a feature Ubiquiti marks legacy.
- **Every "who can reach what" decision is a zone policy**, readable in one table. A per-network or per-Wi-Fi switch is used only for traffic that never crosses the firewall, such as Wi-Fi client isolation inside one network. The one settled exception is mDNS reflection between Trusted and IoT, which carries discovery only; the connections that follow still need a policy.
- **No policy selects a device by MAC address.** Admin devices are selected by their network, servers by their fixed address, and a machine with neither by its network.
- **Out of scope:** Tailscale, intrusion prevention coverage, and the family controls (the three blocked devices, the `<household> Family` schedule, the two content filters and `QoS for D`). Each stays as it is.

## Decisions already made

Settled on 2026-11-16:

- Proton is retired entirely: the `Proton-WiFi` WLAN, which is already disabled, the Proton-WiFi network (45), the `VPN - Proton` traffic route, the `ProtonVPN` WireGuard client, and the disabled OON policies `Proton OON` and `isolate`.
- The disabled OON policy `PC 1` and the empty client group `blue server` are deleted.
- mDNS is reflected between Trusted and IoT only. Today it is reflected across every network.
- Admin and the household may open connections to IoT on any port. IoT may only answer. IoT's network isolation switch goes off and the zone does the containing; `Kadi-IoT` keeps client isolation.
- Secure's DHCP hands out the two DCs and then the gateway, `192.168.50.1`, in place of `1.1.1.1` and `8.8.8.8`.
- Port 22 into SERVERS-A and DMZ is open to Admin and the automation hosts only, not to all of Core.
- Core hosts reach each other on all ports. The bearer tokens on ssh-mcp and the UniFi MCP are tested, since all of Core can reach them.
- A flow read uses whatever history the controller holds. The Network 11 upgrade cleared it, and a pass does not wait for a full seven days.

Settled on 2026-11-13:

- Admin devices reach everything. Being on VLAN 50 is what makes a device an admin device.
- The admin Wi-Fi is called `Alphasecunited`, lands on Secure (50), and is protected by its passphrase alone.
- `ubuntu-dev` stays on Personal-A (40). It runs agents and untested code, so it does not join the network that reaches everything. It keeps its two host paths, to Proxmox and to the identity machines.
- Security-A stays walled off. Every zone may send it logs; only Admin manages it.
- The household loses its direct path to SERVERS-A and reaches apps by name through NPM. RustDesk on `docker-blue` and the file share at `192.168.1.30` keep working for it.
- The two Fire TVs point at `https://jellyfin.alphasecunited.com` and their policy goes.
- The Proxmox `pve_admins` set becomes `192.168.50.0/24` and `192.168.40.179`.
- DMZ and SERVERS-A stay separate zones. DMZ is the gateway that faces the Internet; SERVERS-A is trusted but isolated.
- Trusted keeps RDP to the identity machines.
- Of the devices not seen in months, only the MacBook Air M1 stays an admin device. The Surface Pro, the older MacBook Air and the ThinkPad T480 lose their admin access and keys, and the `surface_pro` ssh-mcp profile is retired.
- Household devices keep reaching the network equipment on Management and the admin pages NPM publishes by name. Both stay as they are.
- `Kadi-Home` and `The-Box` both stay on Trusted.
- This plan is reviewed before anything runs, and it runs in passes with a test after each.

## What I read

| Source | Read | Result |
|---|---|---|
| UniFi networks, one detail read per network | 16 LANs and the enabled VPN network | Names, VLANs and zone IDs match [Networks and VLANs](../../Configuration/network-vlan.md) |
| UniFi zones | 12 zones | Match [Zones](../../Configuration/zone.md) |
| UniFi policies, full list | 90 user-defined, 293 predefined | The 90 names match [Firewall Policies](../../Configuration/firewall.md), with the two differences below |
| UniFi clients against the five MAC lists | 85 known clients | Every list resolved to named devices, except one MAC |
| UniFi WLANs | 4 | `Kadi-Home` and `The-Box` on Trusted, `Kadi-IoT` on IoT, `Proton-WiFi` disabled |
| UniFi traffic flows, 7 days, local direction, per source network | Up to 7,000 flows per network | Used in [Paths in use](#paths-in-use) |
| `/etc/pve/firewall/cluster.fw` on `grey-server` | Whole file | Matches [Datacenter Firewall](../../../../Compute/Galaxy/Configuration/Datacenter-Firewall.md) |
| Cloudflare Tunnel `edge-01` through the API | Status and ingress | Healthy, 4 connections, dashboard-managed; `coolify-a1.alphsec.com` to `192.168.80.10:8000`, `*.alphsec.com` to Caddy on `edge-01` |
| `cloudflared` on `edge-01` | Service state | Active, 2026.10.7 |
| `authorized_keys` on `media-01` | Three accounts | `dkadi` holds four human keys and `ai-agent@ubuntu-dev`, none restricted; `ansible` holds `ansible-control` with `from="192.168.40.36"` |
| ssh-mcp `list-connections` | 26 profiles | Includes `andor_parrot_os_pc`, `macbook_pro`, `surface_pro`, `obipc` and `ubuntu_dev` |
| [Network and SSH Access Audit](../../../../../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md) | Fleet SSH state, same day | Used for the SSH pass |
| UniFi system info, 2026-11-16 | Application and gateway versions | Network 11.0.102, gateway firmware 6.0.17; the records said 10.6.106 and 5.1.33 |
| UniFi predefined policies, 2026-11-16 | 143 zone-pair defaults and the generated policies | [What UniFi does by default](#what-unifi-does-by-default) |
| UniFi features outside the policy table, 2026-11-16 | Networks, WLANs, mDNS, OON policies, client groups, traffic routes, content filters, blocked clients, port forwards, routes | [Outside the policy table](#outside-the-policy-table) |

### Differences from the records

- `Allow Device --> media-01` holds three MACs, not two. Two are the Fire TVs, one on Trusted and one wired on Secure Client. The third matches no known client. Its destination is all of Personal-A on every port, not `media-01`.
- `Allow Monitor to Proxmox monitoring` names four nodes, `192.168.70.10` to `.13`. `green-server` at `.14` is missing.

### What UniFi does by default

Read again on 2026-11-16 on Network 11.0.102, from the 143 zone-pair defaults among the 293 predefined policies. Ubiquiti does not document the defaults between custom zones, so this table rests on the controller, not the help pages.

| Pair | Default | Consequence |
|---|---|---|
| Internal to Internal | Allow all | Today Trusted reaches Secure, Management and Secure Client freely, and Personal-A reaches all of them. Only `Block Trusted to Personal-A` narrows it. |
| Internal to Dmz | Allow all | Every household device can reach `edge-01` on any port. `DMZ Allow List` adds nothing. |
| Vpn to Internal, Vpn to Dmz | Allow all | `Allow VPN --> Internal Zone` adds nothing. |
| Custom zone to Gateway and to External | Allow all | A new zone needs no DNS, DHCP or Internet rule. `Allow Monitor DNS to Gateway` adds nothing. |
| Custom zone to every other zone | Block | Each path out of Admin and Core needs a policy. |
| Custom zone to itself | Block | Two networks in one custom zone do not reach each other without a policy. Core needs one `Core to Core` allow. Hosts on the same VLAN never cross the firewall at all. |
| Dmz to everything but External | Block | `Block DMZ to Internal` and `Block DMZ to LAN` are identical and both repeat the default. Generated policies still let DMZ reach the Gateway for DNS, DHCP and mDNS. |
| Internal to Untrusted, and Vpn to Untrusted | Block | The built-in `Untrusted` zone behaves like a custom zone. The household reaches IoT only through a policy, today the printer one. |
| Untrusted to everything but Gateway and External | Block | IoT is contained by the zone alone. Its isolation switch adds generated `Isolated Networks` blocks that repeat these defaults. |

### Device lists resolved

| Policy | Members |
|---|---|
| `Allow Devices to Personal-A` (11) | Jedi PC, MacBook Air M3, Pixel, MacBook Pro, Andor-ParrotOS-PC, two older MacBook Airs (last seen 2026-07-21 and 2026-08-09), a ThinkPad T480 (last seen 2026-05-12), `ansible-01`, a family member's laptop, one Fire TV |
| `Device Access --> Proxmox` (7) | Jedi PC, MacBook Air M3, Pixel, MacBook Pro, Andor-ParrotOS-PC, `ansible-01`, `ubuntu-dev` |
| `DMZ Allow List` (5) | Jedi PC, MacBook Air M3, MacBook Pro, Andor-ParrotOS-PC, `ansible-01` |
| `Jedi PC --> Unifi Console SSH` (3) | Jedi PC, MacBook Pro, Andor-ParrotOS-PC |
| `Allow MacBook Air and Pixel to WAC HTTPS` (3) | MacBook Air M3, Pixel, MacBook Pro |

### Paths in use

Seven days of local flows, sampled. These cross-network paths carried traffic.

| Source | Destination | After |
|---|---|---|
| MacBook Air M3 on Trusted | `docker-blue`, `ubuntu-dev`, Jedi PC, Andor-ParrotOS-PC, NPM | Admin to all, once it joins `Alphasecunited` |
| `docker-blue` | SSH to every profile: nodes, guests, DCs, Andor-ParrotOS-PC, MacBook Pro, Surface Pro, ObiPC | C1, C24a, C24b, C8, C11, C14, C17, C19 |
| `ubuntu-dev` | NPM 443 (345 flows), `monitor-01` SSH, the printer, Jedi PC | C1; C23 for the printer; the Jedi PC path ends |
| NPM | `media-01`, `docker-main`, `docker-blue`, `ansible-01`, `monitor-01`, `security-01`, `splunk-siem`, `alpha-prod-01` | C1, C2, C5, C6 |
| `monitor-01` | `app-01`, Proxmox nodes, NPM | C1, C2, C9, C10 |
| `edge-01` | `app-01` | D1 |
| `alpha-prod-01`, `security-01` | NPM 443 | V2, S2 |
| `splunk-siem` | `monitor-01` | S1 |
| Jedi PC, Andor-ParrotOS-PC | DCs for DNS, Proxmox, NPM, `ubuntu-dev`, a household laptop on Secure Client | Admin to all |
| A household laptop on Secure Client | DCs for DNS, a file share at `192.168.1.30` on Management | Unchanged |

No household device opened a connection to SERVERS-A, Security-A, MONITOR-A or MGMT-A in the sample. The sample stops at 7,000 flows per network, so each pass still starts with a fresh read.

## Outside the policy table

What the 2026-11-16 read found beyond the 90 policies, and what happens to each:

| Feature | Today | Afterwards |
|---|---|---|
| Network isolation, IoT (20) | On | Off in pass 0. `Untrusted` already blocks every path the switch blocks. |
| Network isolation, Proton-WiFi (45) | On | Gone with the network in pass 0 |
| `Proton-WiFi` WLAN | Disabled, client isolation on | Deleted in pass 0 |
| `VPN - Proton` traffic route | Enabled, kill switch on, Proton-WiFi to `ProtonVPN` | Deleted in pass 0 |
| `ProtonVPN` WireGuard client | Enabled, in `External` | Deleted in pass 0 |
| OON `Proton OON`, `isolate`, `PC 1` | Disabled | Deleted in pass 0 |
| Client group `blue server` | Empty | Deleted in pass 0 |
| mDNS reflection | All networks | Trusted and IoT only, in pass 0 |
| Secure's DHCP DNS | Two DCs, `1.1.1.1`, `8.8.8.8` | Two DCs, then `192.168.50.1`, in pass 1 |
| `Kadi-IoT` client isolation | On | Unchanged. It stops IoT devices reaching each other, which never crosses the firewall. |
| Blocked clients (3), OON `<household> Family` and `QoS for D`, content filters `Ad-block` and `Porn-Block` | Family controls | Unchanged, out of scope |
| The other 15 client groups | Not used by any policy | Unchanged |
| Intrusion prevention | 8 of 16 networks | Unchanged, out of scope |
| Port forwards, NAT rules, static routes, switch ACLs, UPnP | None | None |

## The policy set afterwards

Sources are whole zones unless a host is named. `AG-Automation-Hosts` keeps its two members, `ubuntu-dev` and `docker-blue`; `ansible-01` is named beside it only where it has a path today.

**Admin (8):** A1 to A8, `Allow Admin to <zone>` on all ports, for Internal, Core, Security, Servers, Dmz, Mgmt, Identity and Untrusted.

**Core (27)**

| # | Source | Destination | Ports |
|---|---|---|---|
| C1 | Core | Core | All |
| C2 | Core | Servers | All |
| C3 | Core | Dmz | All |
| C4 | Core | `security-01` | TCP 1514, 1515 |
| C5 | NPM | `security-01` | TCP 443 |
| C6 | NPM | `splunk-siem` | TCP 8000 |
| C7 | `monitor-01` | `security-01`, `splunk-siem` | TCP 9100, 9101 |
| C8 | `AG-Automation-Hosts`, `ansible-01` | Security | TCP 22 |
| C9 | `monitor-01` | Five Proxmox nodes | TCP 9100, 8006 |
| C10 | `monitor-01` | `192.168.70.10`, `.13` | TCP 3493 |
| C11 | `AG-Automation-Hosts`, `ansible-01` | Five Proxmox nodes | TCP 22 |
| C12 | `ansible-01`, `ubuntu-dev` | Five Proxmox nodes | TCP 8006; 3128 for `ubuntu-dev` only |
| C13 | `docker-main` | Both DCs | TCP 636 |
| C14 | `AG-Automation-Hosts` | Identity servers | TCP 22 |
| C15 | `docker-blue`, `ubuntu-dev` | Identity machines | 3389 |
| C16 | `monitor-01` | Identity servers | Windows exporter |
| C17 | `docker-blue`, `ansible-01` | Admin | TCP 22 |
| C18 | `docker-blue` | `security-01` | TCP 3000 |
| C19 | `docker-blue` | Secure Client | TCP 22. ObiPC has no fixed address and the same machine runs as Andor-ParrotOS-PC on Secure, so the selector is the network. |
| C20 to C22 | NPM, `monitor-01` | External | Allow web at index 10000, allow NTP at 10001, block the rest at 10002. All three are sourced from those two hosts, never from Core / Any, which would cut the Internet for all of Personal-A. Automatic respond policies off, as on today's trios. |
| C23 | `ubuntu-dev` | The printer | Printing ports |
| C24a, C24b | `AG-Automation-Hosts`, `ansible-01` | Servers (a), Dmz (b) | TCP 22 |
| C25a, C25b | Core | Servers (a), Dmz (b) | Block TCP 22 |

A policy has one destination zone, so C24 and C25 are two each. Order inside Core to Servers: C24a, then C25a, then C2. Inside Core to Dmz: C24b, then C25b, then C3. The rest of Core keeps every other port there.

`Docker -> Jedi PC` is not carried. I have no record of what it is for, and the default already allows it today, so the policy never mattered. Pass 1 starts with a flow read for `docker-main` to Secure; if something real shows up, it gets a policy naming its port.

**Security (5):** S1 `splunk-siem` to `monitor-01` 8080. S2 `security-01` to NPM 443. S3 to S5 the egress trio for `security-01` and `splunk-siem`.

**Servers (2):** V1 Servers to `security-01` Wazuh ports. V2 `alpha-prod-01` and `hermes-01` to NPM 443, the same two hosts as today, so `app-01` gains no path to NPM.

**Dmz (2):** D1 `edge-01` to `app-01` 80, 8000. D2 `edge-01` to `security-01` Wazuh ports. Both select `edge-01` by `192.168.30.10`; today they select its MAC.

**Mgmt (2 or 3):** M1 nodes to `security-01` Wazuh ports. M2 nodes to `ansible-01` 8080. M3 `Allow AlphSec-Mgmt to AlphSec-Servers` stays only if the pass 2 flow read shows a use.

**Identity (11):** the existing eleven. Two change destination zone only: Identity to MeshCentral on `docker-blue`, and HQ-WS001 to NPM.

**Internal (8):** N1 Internal to NPM 80, 443. N2 Internal to Untrusted, all ports. N3 Trusted to Identity RDP. N4 Secure Client to the DCs. N5 Secure Client to WAC 443. N6 Server-Provision to `ansible-01` UDP 69 and TCP 8080. N7 Block Internal to Dmz. N8 Internal to `docker-blue` on the RustDesk ports and TCP 443, which the MeshCentral agent on ObiPC dials directly.

**Vpn (6):** `Management Access` to Admin, Core, Security, Servers, Mgmt, and Identity on 3389 and 22, each sourced from that one network instead of the whole Vpn zone. The two `Temp` blocks go when the disabled `Temp` server is deleted.

**External (1):** `Allow Identity Sync Service Connection`.

That is about 73 policies against 90. The count matters less than which ones ever change again:

| Event | Firewall edits today | Afterwards |
|---|---|---|
| New admin laptop or phone | Up to 6 UniFi policies and `pve_admins` | None. It joins `Alphasecunited`. |
| New app on a Core host behind NPM | 1 policy or a port added to one | None. An NPM host and a DNS name. |
| New server on SERVERS-A | NPM, monitoring and Wazuh policies | None |
| New household device | None | None |
| New app published to the Internet | Tunnel route | Tunnel route |

## What happens to each of the 90

| Today | Fate |
|---|---|
| `Block DMZ to Internal`, `Block DMZ to LAN`, `Allow VPN --> Internal Zone`, `Allow Monitor DNS to Gateway`, `Allow VPN Management Access to DMZ` | Deleted; each repeats a default |
| `Allow Internal to AlphSec-Mgmt` (disabled) | Deleted |
| `DMZ Allow List` | Deleted; A5 and C3 |
| `Allow Devices to Personal-A`, `Jedi PC --> Unifi Console SSH`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to HQ-WS001 SSH`, `Allow PAW to Windows Admin` | Deleted; A1 to A8 |
| `Device Access --> Proxmox`, `Allow ubuntu-dev to Proxmox`, `Allow docker-blue SSH Manager to Proxmox` | Deleted; A6, C11, C12 |
| `Allow Device --> media-01` | Deleted; the Fire TVs use NPM |
| `Block Trusted to Personal-A` | Deleted; Personal-A leaves Internal |
| `Docker -> Jedi PC` | Deleted unless the flow read finds a use |
| `Allow Trusted SSH replies to Admin Hosts` | Deleted; C17 |
| `Allow Internal to AlphSec-Servers`, `Allow Internal to AlphaSec-Security` | Deleted; A3, A4, C2, C4, C8, C18 carry the real uses |
| `Allow Internal to AlphaSec-Access` | Replaced by N1 and C1 |
| The eleven `Allow NPM to …` backend policies | `media-01`, Semaphore, `docker-main` web UIs, CLI Proxy API, Executor, MeshCentral, `monitor-01` web UIs: C1. TS3 Manager, E2B: C2. Wazuh: C5. Splunk: C6. |
| `Allow Monitor to Personal-A monitoring`, `… A-Access monitoring` | C1 |
| `Allow Monitor to A-Servers monitoring` | C2 |
| `Allow Monitor to DMZ monitoring` | C3 |
| `Allow Monitor to Security monitoring` | C7 |
| `Allow Monitor to Proxmox monitoring`, `… Proxmox NUT` | C9 with `green-server` added, C10 |
| `Allow Monitor to Windows Exporter` | C16 |
| `Allow Automation to monitor-01 SSH` | C1 |
| `Allow monitor-01 to Wazuh`, `Allow docker-network to Wazuh` | C4 |
| `Allow splunk-siem to alert bot` | S1 |
| `Allow security-01 Hawser to NPM HTTPS` | S2 |
| `Allow alpha-prod-01 Hawser to NPM HTTPS`, `Allow hermes-01 to NPM HTTPS` | V2 |
| `Allow AlphSec-Servers to Wazuh` | Kept as V1 |
| `Allow edge-01 to app-01 Web`, `Allow DMZ to Wazuh` | Kept as D1 and D2, edited in place to select `edge-01` by `192.168.30.10` instead of its MAC |
| `Allow Galaxy nodes to Wazuh` | Kept as M1 |
| `Allow Proxmox Nodes to Galaxy PXE` | M2 |
| `Allow Server-Provision callbacks to Galaxy PXE` | N6, with UDP 69 added because TFTP rides the Internal default today |
| `Allow AlphSec-Mgmt to AlphSec-Servers` | Kept as M3 if the pass 2 flow read shows a use; otherwise deleted |
| `Allow App Portal to Identity LDAPS` | C13 |
| `Allow Automation to Identity SSH` | C14 |
| `Allow Personal-A Hosts to Identity RDP` | C15 |
| `Allow Admin Networks to Identity RDP` | Kept as N3, edited in place to Trusted only; A7 covers Secure |
| `Allow Workstations to AD` | Kept as N4, edited in place to Secure Client only; A7 covers Secure |
| `Allow Secure and Secure Client to WAC HTTPS` | Kept as N5, edited in place to Secure Client only; A7 covers Secure |
| `Allow Identity to MeshCentral`, `Allow HQ-WS001 to NPM HTTPS` | Replaced by Core-destined copies; the originals are deleted |
| The other nine Identity-sourced policies | Kept, unchanged |
| `Allow Internal to Printer` | Kept as N2, edited in place in pass 2, once Personal-A has left Internal: destination all of `Untrusted` on all ports, renamed `Allow Internal to Untrusted` |
| The Access egress trio | C20 to C22 |
| The Observability egress trio | Kept as S3 to S5; `monitor-01` leaves their address group |
| `Allow VPN to AlphSec-Mgmt`, `… AlphSec-Servers`, `… AlphaSec-Security` | Kept, re-sourced to `Management Access` |
| `Allow VPN to AlphaSec-Access`, `Allow VPN Management Access to PeaNUT` | Replaced by `Management Access` to Core |
| `Allow VPN to Identity RDP` | Kept, TCP 22 added |
| `VPN: Temp Ban`, `VPN: Temp #2` | Deleted with the disabled `Temp` server |
| `Allow Identity Sync Service Connection` | Kept, unchanged |

## Who runs what

Agents on `ubuntu-dev` reach UniFi and SSH through Executor, which sits behind NPM on `docker-blue`. A zone move can cut that path for as long as the move takes. So:

- **I make every zone move and every WLAN change myself, in the UniFi interface on Jedi PC.** Custom zones reach the Gateway by default, so the console stays reachable from Jedi PC throughout.
- Policy creation before a move, and tests and cleanup after it, can run through the UniFi MCP.
- Proxmox firewall and key changes run from Jedi PC or through Ansible, never from a session whose own path is being changed.

## Pass 0: retire the leftovers

No zone moves in this pass. It takes the pieces outside the policy table out of the way first, so pass 1 starts from a smaller Internal zone.

1. Download a controller backup and note the time.
2. Read the switch port profiles. `Proxmox-Trunk` and `Server-Provision` list VLAN 45 among their excluded VLANs; leave those entries, since taking 45 out of an exclusion list would make the profile carry it. Confirm no profile carries VLAN 45 tagged.
3. Delete the `Proton-WiFi` WLAN, then the `VPN - Proton` traffic route, then the OON policies `Proton OON`, `isolate` and `PC 1`, then the Proton-WiFi network (45), then the `ProtonVPN` WireGuard client. Delete the empty client group `blue server`. Re-read `Proxmox-Trunk` and `Server-Provision` and confirm their other exclusions are unchanged.
4. Set mDNS reflection to Trusted and IoT only.
5. Turn off network isolation on IoT. Leave `Kadi-IoT` client isolation on. `Untrusted` already blocks every path the switch blocked, and N2 still limits the household to the printer until pass 2.
6. Note `edge-01`'s MAC as D1 and D2 hold it, for rollback. Edit both to select `edge-01` by `192.168.30.10` instead, and turn flow logging on for both.
7. Test:
   - Print from a Trusted phone, Jedi PC, the household laptop on Secure Client and `ubuntu-dev`. Any print queue found by its `.local` name is re-pointed at `192.168.20.212`.
   - From a device on `Kadi-IoT`, open the Internet, then try TCP to the admin target (below the [test matrix](#test-matrix)) and `192.168.40.35:22`. Both must time out and show as blocked in the flow log.
   - On `edge-01`, restart `wazuh-agent` and confirm it reconnects, and run `nc -zv 192.168.72.2 1514` and `1515`. `curl` `192.168.80.10:8000` and confirm the flow log shows it allowed by D1; `app-01` has been stopped since 2026-10-09, so the `curl` itself may fail.
   - Confirm the controller lists no `Isolated Networks` policies.

## Pass 1: the admin network

Personal-A, Access-A and MONITOR-A stay where they are in this pass.

1. Download a controller backup and note the time. This is the rollback point; I delete it after pass 3 is verified.
2. Read the flows the controller holds, up to 7 days, for Secure and Trusted, and for `docker-main` to Secure.
3. Change Secure's DHCP DNS so the gateway, `192.168.50.1`, follows the two DCs, in place of `1.1.1.1` and `8.8.8.8`. Create the zone `AlphaSec-Admin`, empty.
4. Create, with the new zone as source: A1 (Internal), A3 (the Observability zone), A4, A5, A6, A7, A8, and a temporary `Allow Admin to AlphaSec-Access`. A2 waits for pass 2, when Core exists.
5. Create, with the new zone as destination: `Management Access` to Admin, and an interim `Internal [docker-blue, ansible-01] to Admin TCP 22`, which becomes C17 in pass 2.
6. Create two interim Internal-sourced policies. `ansible-01` to Mgmt on 22 and 8006, so it keeps Proxmox when the MAC list goes; `docker-blue` and `ubuntu-dev` already have theirs, and Internal to Dmz is allowed by default. Trusted to `docker-blue` on the RustDesk ports and 443, ordered above `Block Trusted to Personal-A`, so the family laptop keeps RustDesk when its MAC list goes; this becomes N8 in pass 2.
7. Move Secure (50) into `AlphaSec-Admin`. Six policies name Secure as an Internal network. If the controller refuses the move because of them, take Secure out of `Allow Workstations to AD`, `Allow Secure and Secure Client to WAC HTTPS`, `Allow Admin Networks to Identity RDP` and `VPN: Temp Ban`, delete `Allow Secure to HQ-WS001 SSH` and `Docker -> Jedi PC`, then move it at once. A7 already covers the DCs the moment the move lands, and custom zones reach the Gateway by default, so the gateway answers lookups through the gap. If the controller accepts the move, make the same six changes straight after.
8. From Jedi PC, test before going further: the UniFi console, one Proxmox node on 8006, SSH to `media-01`, `https://grafana.alphasecunited.com`, RDP to HQ-DC01, DNS through the DCs, and a lookup of `grafana.alphasecunited.com` against `192.168.50.1`.
9. Create the WLAN `Alphasecunited` on Secure, WPA2/WPA3 transitional. The passphrase goes into the password manager when it is generated.
10. Join the MacBook Air M3, MacBook Pro, Pixel and MacBook Air M1, give each a fixed address, and test from each.
11. Only after every admin device in use is confirmed on VLAN 50: change `pve_admins` to `192.168.50.0/24` and `192.168.40.179`. Test 22 and 8006 from Jedi PC, from one Wi-Fi admin device and from `ubuntu-dev`, and confirm a Trusted address is refused.
12. Update the ssh-mcp profile `macbook_pro` to its Secure address and remove the `surface_pro` profile, which leaves 25.
13. Point both Fire TVs' Jellyfin apps at `https://jellyfin.alphasecunited.com` and play something on each.
14. Disable, do not delete: `Allow Devices to Personal-A`, `Device Access --> Proxmox`, `DMZ Allow List`, `Jedi PC --> Unifi Console SSH`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to HQ-WS001 SSH`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow Trusted SSH replies to Admin Hosts`, `Allow PAW to Windows Admin`, `Allow Device --> media-01`.
15. Run the [test matrix](#test-matrix). Leave the disabled policies for a week, then delete them.

**What changes for the household in pass 1:** Trusted and Secure Client can no longer open connections to Jedi PC or any admin device. Disabling `Allow Devices to Personal-A` also puts the family laptop and the Fire TV on Trusted behind `Block Trusted to Personal-A`. The wired Fire TV on Secure Client still reaches Personal-A through the Internal default until pass 2.

**Andor-ParrotOS-PC and ObiPC are one machine.** Its switch port decides which level it is. While it runs Parrot it sits on Secure and is an admin device. Before Windows boots on it again, the port goes back to Secure Client.

## Pass 2: the server regroup

1. Read the flows the controller holds, up to 7 days, for Personal-A to every Internal network, for MONITOR-A, Access-A and Security-A, and for MGMT-A to SERVERS-A. Personal-A's paths to Management, Trusted, Secure Client and Server-Provision ride the Internal default today and stop at the move; any real one gets a policy in step 3.
2. Create the zone `AlphaSec-Core`, empty.
3. Create every policy that has Core as source or destination. Nothing matches them yet: A2, C1, C4 to C23, C24a, C25a, C2, C24b, C25b, C3, S1, S2, V2, M2, N1, N6, N8, `Management Access` to Core, and Core-destined copies of `Allow Identity to MeshCentral` and `Allow HQ-WS001 to NPM HTTPS`. Create C24a, C25a and C2 in that order, and C24b, C25b and C3 in that order, then read the indexes back and confirm each allow sits above its block and each block above C2 or C3.
4. Clear every policy that names Personal-A as an Internal network, so the controller has no reason to refuse its move: delete the disabled `Temp` VPN server with `VPN: Temp Ban` and `VPN: Temp #2`, delete `Allow Devices to Personal-A` and `Allow Device --> media-01` (disabled since pass 1), and delete `Block Trusted to Personal-A` last. Trusted can reach Personal-A from that deletion until the move lands, which is minutes.
5. Move Personal-A (40) first, then Access-A (85), then MONITOR-A (73), one after the other without stopping. A refusal on Personal-A then happens before anything is down. Between the first and the last move NPM cannot reach its backends, so every `*.alphasecunited.com` name fails for those minutes, Executor included.
6. Test the matrix once all three have moved. The casting, Trusted-to-`192.168.30.10:22` and VPN-to-HQ-DC01 SSH checks depend on steps 7 and 8, so they are checked in step 9's run.
7. Rename `AlphaSec-Observability` to `AlphaSec-Security`. Take `monitor-01` out of `AG-Observability-Hosts`. Re-source the three kept Vpn policies to `Management Access`. Add TCP 22 to `Allow VPN to Identity RDP`. Turn flow logging on for the two kept blocks, `Block Observability Other External Egress` and `Block Identity Other External Egress`.
8. Add N7, `Block Internal to Dmz`. Edit `Allow Internal to Printer` in place into N2: destination all of `Untrusted`, all ports, renamed `Allow Internal to Untrusted`, flow logging on. Personal-A has left Internal by now, so this reaches the household only.
9. Disable the policies the [fate table](#what-happens-to-each-of-the-90) does not keep. Every row there whose fate starts with "Kept" stays enabled: 25 policies, or 26 with M3. Every other row is disabled: the ones marked deleted or replaced, and the ones whose fate is only a new policy number from step 3. Disable the pass 1 interim policies and the temporary `Allow Admin to AlphaSec-Access` with them. Run the test matrix again. Delete all of them after a week, then delete the empty `AlphaSec-Access` zone.
10. Update the Splunk saved searches that name `AlphaSec-Access` or `AlphaSec-Observability` as a source zone, and add `192.168.50.0/24` to the internal-host search.

**What changes for the household in pass 2:** direct connections to Personal-A, SERVERS-A, Security-A, MONITOR-A and `edge-01` stop, including the local addresses of Minecraft and TeamSpeak on `alpha-prod-01`. Apps by name, RustDesk, the printer and the file share keep working, and household devices can now open connections to anything on IoT, so casting to a TV works.

## Pass 3: SSH

The firewall decides who can reach port 22. Keys decide who gets in. Today the second half is loose: every human key works from any address, and one agent key is root-equivalent on most hosts and is used from two machines.

### Who may SSH where

| Source | Reaches | Identity |
|---|---|---|
| Admin devices on VLAN 50 | Every host | My per-device keys, as `dkadi` or `root` on the nodes |
| `Management Access` VPN | Every host | The same per-device keys |
| `ansible-01` | Every host Ansible manages | `ansible-control` as `ansible`, restricted to `192.168.40.36` |
| `docker-blue` (ssh-mcp) | Its 25 profiles | A key of its own, restricted to `192.168.40.39` and its container bridge |
| `ubuntu-dev` agents | Core, SERVERS-A, DMZ, Security-A, Proxmox, Identity | `ai-agent@ubuntu-dev`, restricted to `192.168.40.179` |
| Proxmox nodes | Each other | Cluster keys |
| Household, IoT, SERVERS-A, DMZ, Security-A | Nothing | No keys, and no network path |

Core hosts other than the automation hosts cannot open port 22 on SERVERS-A or DMZ: C24 allows the automation hosts and C25 blocks the rest of Core. Inside Core they still can, since C1 opens every port; they hold no keys there, so the connection ends at authentication.

### Steps

1. Read every `authorized_keys` on the fleet again. Confirm that ssh-mcp presents `ai-agent@ubuntu-dev`, which its reach in the audit suggests.
2. Update the two Ansible projects first, or their next run undoes this pass. `host-access-baseline` installs `ai-agent`'s key exclusively and its validator rejects a `from=` option; `ssh-key-automation` expects the `ubuntu-dev` identity on `dkadi`. Both get the new key options and the ssh-mcp identity.
3. Give ssh-mcp a second key and keep the old one beside it in `/opt/docker/ssh-mcp/keys/`. Each profile's `keyRef` switches to the new key only after that host holds it and a login on it has passed. The new key's restriction is `from="192.168.40.39"`, plus the Compose bridge subnet on `docker-blue` itself, because the `docker_blue` profile connects from the container and arrives from the bridge address. The `ansible_01` profile keeps logging in as `ansible`, where passwordless sudo lives; the new key replaces the three unrestricted ones in that file.
4. Per host, once its ssh-mcp profile has passed on the new key: remove `ai-agent@ubuntu-dev` from the accounts only ssh-mcp used, and add `from="192.168.40.179"` to it where it stays. A host that is off keeps the old key and the old `keyRef` until it next runs.
5. Add `from="192.168.50.0/24,10.6.0.0/24"` to the four human keys on every host. A key copied off a laptop then works only from the admin network or the VPN. This runs from a written host list:
   - the 18 hosts in the `ssh-key-automation` inventory, through the role; that covers the five nodes, with `grey-server` as the one writer of their shared file;
   - `ubuntu-dev`, Andor-ParrotOS-PC and the Macs by hand;
   - `administrators_authorized_keys` on HQ-DC01 and HQ-WS001;
   - ObiPC, the MacBook Pro, `app-01`, `hermes-01`, HQ-DC02 and HQ-MGT01 when each next runs, tracked as open items.
6. Close the audit findings that stand: the three unrestricted keys in `ansible`'s file on `ansible-01`, `ansible-control` without `from=` on `ubuntu-dev`, the unused root keys on `docker-blue` and `edge-01`, `ubuntu-dev`'s `dkadi` account, and the leftover `99-hardening.conf.bak-2026-10-20`.
7. Add `AllowAgentForwarding no` and `X11Forwarding no` to the baseline drop-in. `ubuntu-dev` keeps X11 forwarding under its [2026-10-12 record](../../../../Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20X11%20Forwarding%20Enabled%20-%202026-10-12.md).
8. Proxmox: delete the `10.6.0.0/24` to `192.168.80.0/24` rule, which matches nothing, and take `docker-main` out of `pve_svc_clients` if nothing on it still calls the API.
9. Windows: scope the `sshd` firewall rule on the identity machines to `192.168.50.0/24`, `192.168.40.39`, `192.168.40.179`, `192.168.40.36` and `10.6.0.0/24`, through one Group Policy rule.

Tailscale is out of scope for this plan. Nothing here depends on it.

## Test matrix

Run after each pass, from the named source.

| From | Test | Expect |
|---|---|---|
| Jedi PC | UniFi console, Proxmox 8006 on each node, SSH to one host per zone, RDP to HQ-DC01, every NPM name | Works |
| Wi-Fi admin device | The same | Works |
| A Trusted phone | `https://jellyfin.alphasecunited.com`, one other NPM name, the printer, casting to a TV on IoT after pass 2, the Internet | Works |
| A device on `Kadi-IoT` | TCP to the admin target and `192.168.40.35:22` | Times out |
| A household PC | RustDesk through `docker-blue`, the file share at `192.168.1.30` | Works |
| A Trusted phone | the admin target after pass 1; `192.168.40.42:8096`, `192.168.80.118:25565`, `192.168.72.2:443`, `192.168.70.10:8006`, `192.168.30.10:22` after pass 2 | Times out |
| Both Fire TVs | Play from Jellyfin | Works |
| `monitor-01` | Every Prometheus target | Up |
| `docker-blue` | ssh-mcp to one profile per zone; the Wazuh tools | Works |
| `ansible-01` | `ansible -m ping` across the inventory | Works |
| A client on Server-Provision (VLAN 5) | A PXE fetch over TFTP from `192.168.40.36` | Works |
| `ubuntu-dev` | Executor, Proxmox 8006, SSH to a node, RDP to HQ-DC01, a print | Works |
| `ubuntu-dev` | TCP to the admin target | Times out |
| `edge-01` | `curl` to `192.168.80.10:8000` | Works when `app-01` runs |
| `edge-01` | TCP to `192.168.40.35:22`, `192.168.85.2:443`, the admin target | Times out |
| `docker-main` | TCP to `192.168.80.118:22` (`alpha-prod-01`) and `192.168.30.10:22`, after pass 2 | Times out |
| `ansible-01`, `docker-blue` | SSH to `alpha-prod-01` and `edge-01`, after pass 2 | Works |
| `monitor-01` | A request to ssh-mcp at `192.168.40.39:8813` and to the UniFi MCP at `192.168.40.39:8811` with no bearer token, after pass 2 | Connects through C1, then rejected as unauthorised |
| `alpha-prod-01` | TCP to `192.168.40.35:22`, the admin target | Times out |
| Wazuh | Agent list | Every agent active |
| Off the LAN, on the VPN | Proxmox, one NPM name, SSH to one host on each of 40, 72 and 80, SSH to HQ-DC01 from pass 2 step 7 | Works |

The admin target is `192.168.50.102:22`, Andor-ParrotOS-PC while it runs Parrot; it takes its address from DHCP, so confirm the address before each run. Every "Times out" row aims at a host known to listen, or names one.

A block drops packets without answering, so a refusal means the path is open: every "Times out" row fails on a refusal. Where the block is a policy with flow logging on, the attempt must also show as blocked in the flow log; where it is a zone default that the flow log does not show, the timeout against a listening host is the evidence. A deleted or disabled policy keeps passing traffic for about a minute, so each of these tests runs twice.

## Rollback

- A zone move is one field on one network. Moving the network back restores every policy that names it under the old zone, which is why the old policies are disabled and kept for a week.
- Custom zones reach the Gateway by default, so Jedi PC keeps the UniFi console at `192.168.1.1` through every step.
- Pass 0 deletes only things that are disabled or carry nothing (the `VPN - Proton` route and the `ProtonVPN` client are enabled but unused), so its rollback is the pass 0 backup. Its three live changes undo in one field each: IoT's isolation switch back on, mDNS reflection back to all networks, and D1 and D2 back to the MAC noted in step 6.
- N2, widened in pass 2, goes back to the printer address and `PG-Printing`.
- Pass 2 deletes `Block Trusted to Personal-A`. If Personal-A moves back to Internal, recreate that block first, or Trusted reaches Personal-A on every port.
- The controller backup from pass 1 step 1 restores the whole configuration.
- `cluster.fw` gets a copy before its edit, which goes to `Backups/` and off the host once the new file works.
- In pass 3 the old ssh-mcp key stays in place beside the new one, and comes off a host only after that host's profile has passed on the new key.

## Open questions

None. The three left by the third draft were settled on 2026-11-16: port 22 into SERVERS-A and DMZ is limited to the automation hosts (C24, C25); Core keeps all ports to itself, with a test that ssh-mcp and the UniFi MCP reject a request without their token; and Secure's DNS fallback becomes the gateway.

## Records to update when this runs

[Networks and VLANs](../../Configuration/network-vlan.md), [Zones](../../Configuration/zone.md), [Firewall Policies](../../Configuration/firewall.md), [Objects](../../Configuration/objects.md), [VPNs and port profiles](../../Configuration/vpn-networks-port-profiles.md), the [UniFi README](../../README.md) for the WLAN list and mDNS, [Datacenter Firewall](../../../../Compute/Galaxy/Configuration/Datacenter-Firewall.md), [Access Paths](../../../../../Architecture/Access-Paths.md), the Linux host baseline, the ssh-mcp profile list, the Splunk saved searches, and a change record per pass.
