# UniFi Policy Features and Network Lists

**Created:** 2026-07-09  
**Last updated:** 2026-11-17

This file holds the reusable policy objects: 22 Network Lists (ten IPv4 address groups and 12 port groups), two OON policies and 15 client groups. No traffic route remains. It also records the family controls (content filters and blocked clients) and intrusion prevention coverage.

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, for the 22 Network Lists and their members, after pass 2 of the trust zone redesign took `192.168.73.2` out of `AG-Observability-Hosts` ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)). 2026-11-16 for everything else in this file: Network Lists and their members, OON policies, the traffic route, client groups, content filters, blocked clients and threat management settings. The Network Lists had not changed since 2026-09-16 ([Policy and DNS Readback](../Documentation/Change%20Records/Policy%20and%20DNS%20Readback%20-%202026-09-16.md)), apart from `AG-PAW` gaining Andor-ParrotOS-PC on 2026-10-11. Later on 2026-11-16 I deleted three OON policies, the traffic route and the empty `blue server` client group ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

## How I Build UniFi Policies

I use Network Lists for reusable address and port selectors in firewall policies. I track OON Policies, traffic routes, and Client Groups separately below.

A firewall policy that references a Network List follows its membership. When an address changes, I update the Network List and check every policy that references it.

Three separate features carry the word "object" in this interface and they are not interchangeable. The Objects entry in the Policy Engine navigation opens the OON policy list, not the address and port groups. The `AG-` and `PG-` groups appear as Network Lists, which define IP addresses, subnets, domains, and ports for use in policies, and I reach them from inside the firewall policy editor when a rule selects IP or List rather than from that navigation entry. Client groups are a third feature again, keyed on MAC. I use Network List, OON Policy, and Client Group to distinguish these features.

`AG-Proxmox-Nodes` was the source of `Allow Proxmox Nodes to Galaxy PXE`, which pass 2 disabled on 2026-11-17. Its replacement, `Allow Proxmox Nodes to Galaxy PXE (Core)`, names the five node addresses directly, so a new Galaxy node gains the TCP 8080 callback path only when I add its management address to that policy. The VLAN 5 phase is covered by the `Server-Provision` network.

The 41 policies pass 2 created name addresses directly, not address groups, and reuse port groups where the policy they replace did. Since then the address groups `AG-Monitor-Collector`, `AG-Reverse-Proxy`, `AG-Security-Stack`, `AG-Proxmox-Nodes`, `AG-Galaxy-PXE-Service`, `AG-Identity-Servers`, `AG-PAW` and `AG-Automation-Hosts`, and the port groups `Proxmox-Admin-Ports` and `PG-Windows-Admin`, are referenced only by disabled policies. `AG-Observability-Hosts` and `AG-Domain-Controllers` are the address groups still in enabled policies.

## OON Policies

| Policy | Enabled | Target Type | Applies To | Action |
|---|---|---|---|---|
| QoS for D | Enabled | Group | D_devices (5 clients) | QoS: prioritize all traffic (always) |
| `IK-user Family` | Disabled | Clients | 2 MACs, `IK-user`'s devices | Internet off 22:00 to 08:00 every day, from 2026-10-11 to 2026-11-29 |

Two policies exist, and only `QoS for D` is enabled. On 2026-11-16 I deleted the three disabled ones: `Proton OON` and `isolate`, which routed through ProtonVPN, and `PC 1`, a QoS policy for one client ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). The second policy is a bedtime schedule for one family member. I keep its name anonymised here, as with the client groups below; the controller name carries the person's first name. It was not on the 2026-09-06 readback, and its date range ends on 2026-11-29. Its two MACs were also two of the three in `Allow Device --> media-01`, which was disabled and then deleted on 2026-11-17.

## Traffic Routes

Traffic routes are separate from the OON policies above. None remain. On 2026-11-16 I disabled and then deleted `VPN - Proton`, along with the Proton-WiFi network and the `ProtonVPN` client ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). It had sent Proton-WiFi (VLAN 45) through the `ProtonVPN` client, kill switch on, since 2026-08-10 ([Proton-WiFi VLAN 45](../Documentation/Change%20Records/Proton-WiFi%20VLAN%2045%20-%202026-08-10.md)). The retired `Non-tracking` and `KASM Lab Proton Egress` routes were deleted on 2026-07-27 and 2026-08-19.

## Network Lists

These are the Network Lists in the interface. The API calls them `address-group` and `port-group`, and a policy references one through `ip_group_id` or `port_group_id`.

The table covers all 22 Network Lists the controller returned on 2026-11-17. The six identity groups and their IDs are in the 2026-09-07 [group readback](../Evidence/Identity%20Plane%20Network%20Preparation%20-%202026-09-07/Exports/Initial%20Controller%20Readback.json).

| Group | Type | Members |
|---|---|---|
| AG-Monitor-Collector | IPv4 | 192.168.73.2 |
| AG-Reverse-Proxy | IPv4 | 192.168.85.2 |
| AG-Security-Stack | IPv4 | 192.168.72.2, 192.168.72.3 |
| AG-Proxmox-Nodes | IPv4 | 192.168.70.10 through 192.168.70.14 |
| AG-Observability-Hosts | IPv4 | 192.168.72.2, 192.168.72.3; 192.168.73.2 (`monitor-01`) removed on 2026-11-17 |
| AG-Galaxy-PXE-Service | IPv4 | 192.168.40.36 |
| Wazuh Ports | Port | 1514, 1515 |
| App Access | Port | 80, 8000 |
| Proxmox-Admin-Ports | Port | 22, 8006, 3128 |
| Allow Identity Sync Service Connection-9543 | Port | 9543 |
| PG-Node-Exporter | Port | 9100, 9101 |
| PG-Egress-Web | Port | 80, 443 |
| PG-NTP | Port | 123 |
| PG-Galaxy-PXE-Callback | Port | 8080 |
| PG-Printing | Port | 631, 9100 |
| AG-Domain-Controllers | IPv4 | 192.168.65.10, 192.168.65.11 |
| AG-Identity-Servers | IPv4 | 192.168.65.10, 192.168.65.11, 192.168.65.12 |
| AG-PAW | IPv4 | 192.168.50.241 (Jedi PC), 192.168.50.102 (Andor-ParrotOS-PC, added 2026-10-11) |
| PG-AD-Client | Port | 53, 88, 123, 135, 389, 445, 464, 636, 3268, 3269, 49152-65535 |
| PG-Windows-Admin | Port | 22, 3389, 5985, 5986 |
| PG-Windows-Exporter | Port | 9182 |
| AG-Automation-Hosts | IPv4 | 192.168.40.39 (`192.168.40.179` `ubuntu-dev` removed 2026-11-17, when it moved to Secure) |

`Wazuh Ports` holds exactly 1514 and 1515. Port groups hold port numbers only; `Allow Workstations to AD` applies `PG-AD-Client` over TCP and UDP. `Allow Identity Web Egress` names TCP 80 and 443 inline, because the controller rejected a port group with an any-in-zone destination.

I removed TCP 9102 from `PG-Node-Exporter` on 2026-09-27 after retiring WUD. The 9100 and 9101 members remain.

`PG-Printing` carries IPP on 631 and raw printing on 9100 for `Allow ubuntu-dev to Printer`. `Allow Internal to Printer` used it until pass 2 turned it into `Allow Internal to Untrusted`, which opens all of Untrusted on every port.

The 2026-07-27 consolidation moved 35 exact selectors across 24 policies onto these lists and kept 11 partial or mixed selectors inline, because a broader group would have changed behavior.

`AG-Galaxy-PXE-Service` and `PG-Galaxy-PXE-Callback` are single-member groups, which I normally avoid. The two original Galaxy PXE policies, disabled in pass 2, used both as their destination, so a move of the PXE service meant editing one list instead of two rules. Their pass 2 replacements, `Allow Proxmox Nodes to Galaxy PXE (Core)` and `Allow Server-Provision to Galaxy PXE callback`, keep `PG-Galaxy-PXE-Callback` but name `192.168.40.36` directly, as does `Allow Server-Provision to Galaxy TFTP` on UDP 69; if the service moves off `ansible-01`, all three policies change.

## Client Groups

Fifteen client groups remain after I deleted the empty `blue server` group on 2026-11-16 ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). Sixteen existed on the 2026-11-16 readback before that, the same set as on 2026-09-06, the day I deleted an empty duplicate `IOT` group ([Empty IOT Client Group Removal](../Documentation/Change%20Records/Empty%20IOT%20Client%20Group%20Removal%20-%202026-09-06.md)). Only `D_devices` is used by anything, as the target of `QoS for D`; no firewall policy can reference a client group. `IK-user Devices` and `AH-user Devices` are anonymised here on purpose, and the controller holds them under the family members' names.

| Group | Members | Current use or decision |
|---|---:|---|
| grey-node-and-guests | 5 | Physical `grey-node`, `docker-main`, and three retired guest MACs |
| family_devices | 15 | Household group |
| D_devices | 5 | Target of enabled OON policy `QoS for D` |
| IK-user Devices | 2 | Household group |
| AH-user Devices | 4 | Household group |
| ifitu devices | 2 | Household group |
| sedia_devices | 2 | Household group |
| iot_device | 6 | Populated IoT group |
| guest_device | 1 | Guest group |
| Admin_Device | 4 | My administrative devices |
| docker-blue | 1 | LXC 108 |
| VM | 1 | `security-01`; I removed the retired Kasm VM member on 2026-08-19 |
| green-server | 1 | Physical Green node |
| LXC | 1 | LXC member group |
| IoT | 1 | The Brother printer on IoT/VLAN 20, created 2026-08-26 with the printing policy |

`Device Access --> Proxmox` carries seven client MACs inline: Jedi PC, the Pixel, the MacBook Air M3, Parrot OS-Mac, Andor-ParrotOS-PC, `ansible-01` and `ubuntu-dev`. The V2 policy selector schema has no client-group target, so `Admin_Device` cannot replace them. Since 2026-11-17 the policy is disabled, and it gets deleted on 2026-11-24: the admin devices now sit on Secure (VLAN 50), in the `AlphaSec-Admin` zone, and are selected by network instead of MAC. The MacBook Air M3 and the Pixel joined `Alphasecunited` with private Wi-Fi addresses, so the MACs this policy holds for them no longer match them on Secure. Their Secure clients have fixed addresses: `dkadi-mb-air3-secure`, `XX:XX:XX:XX:XX:XX`, at `192.168.50.22`, and `dkadi-pixel-secure`, `XX:XX:XX:XX:XX:XX`, at `192.168.50.69`. [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).

`Proxmox-Admin-Ports` gained 3128 for the SPICE proxy on 2026-08-07; the Proxmox Datacenter firewall needed the same port separately. [SPICE Console Firewall Access](../../../Compute/Galaxy/Documentation/Change%20Records/SPICE%20Console%20Firewall%20Access%20-%202026-08-07.md).

The exact before-and-after membership and the reference checks are retained with [Zone and Object Consolidation - 2026-07-27](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md).

## Content Filters

Both profiles are disabled. They block the `FAMILY` and `ADVERTISEMENT` categories on an always-on schedule when enabled.

| Profile | Enabled | Applies to | Safe search |
|---|---|---|---|
| Ad-block | Disabled | 1 MAC: `<REDACTED_MEDIA_HOST_MAC>` | None |
| Porn-Block | Disabled | 3 MACs, two of them the blocked Chromebooks below | Google and YouTube |

## Blocked Clients

Three clients are blocked outright on the controller:

| Client | Last seen |
|---|---|
| Chromebook belonging to `IK-user` | 2026-02-18 |
| Second Chromebook belonging to `IK-user` | 2026-04-19 |
| Amazon Alexa | 2026-10-06 |

These are household controls, separate from the firewall.

## Intrusion Prevention

Threat management is on in IPS mode, which is Notify and Block ([Detection Mode to Notify and Block](../Documentation/Change%20Records/Detection%20Mode%20to%20Notify%20and%20Block%20-%202026-08-31.md)), with 33 signature categories, traffic identification and device fingerprinting. It covers eight networks:

- Trusted (10), IoT (20), DMZ (30), Personal-A (40), Secure (50), Secure Client (60), IDENTITY-A (65) and MGMT-A (70).

Management, Server-Provision, Cluster-Net, Security-A, MONITOR-A, SERVERS-A and Access-A are not covered. The 2026-11-11 `Scanning Activity` drops of SSH to SERVERS-A came from `ansible-01` and `ubuntu-dev` on Personal-A, which is covered ([firewall recent changes](firewall.md#recent-changes)).
