# UniFi Policy Features and Network Lists

**Created:** 2026-07-09  
**Last updated:** 2026-12-15

This file holds the reusable policy objects: 11 Network Lists (four IPv4 address groups and seven port groups), no OON policies and 15 client groups. No traffic route remains. It also records the family controls (content filters and blocked clients) and intrusion prevention coverage.

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, for the 11 Network Lists, their members and the policies that use them, after the [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md) deleted eleven lists and renamed four. 2026-11-16 for everything else in this file: OON policies, the traffic route, client groups, content filters, blocked clients and threat management settings. The Network Lists had not changed since 2026-09-16 ([Policy and DNS Readback](../Documentation/Change%20Records/Policy%20and%20DNS%20Readback%20-%202026-09-16.md)), apart from `AG-PAW` gaining Andor-ParrotOS-PC on 2026-10-11. Later on 2026-11-16 I deleted three OON policies, the traffic route and the empty `blue server` client group ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

## How I Build UniFi Policies

I use Network Lists for reusable address and port selectors in firewall policies. I track OON Policies, traffic routes, and Client Groups separately below.

A firewall policy that references a Network List follows its membership. When an address changes, I update the Network List and check every policy that references it.

Three separate features carry the word "object" in this interface and they are not interchangeable. The Objects entry in the Policy Engine navigation opens the OON policy list, not the address and port groups. The `AG-` and `PG-` groups appear as Network Lists, which define IP addresses, subnets, domains, and ports for use in policies, and I reach them from inside the firewall policy editor when a rule selects IP or List rather than from that navigation entry. Client groups are a third feature again, keyed on MAC. I use Network List, OON Policy, and Client Group to distinguish these features.

A firewall policy side takes one zone, at most one address list and at most one port list, so lists keep an address in one place but never merge two policies. I keep a list only for a set of two or more hosts that several policies name. A single host stays typed into each policy that names it, and a port set stays inline unless a list already holds it. The [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md) on 2026-11-17 applied this: it deleted ten lists that nothing used, put the four address sets onto every policy that typed them in, and merged seven policy pairs.

## OON Policies

None remain. The Objects page under Policy Engine opens the Object Manager, UniFi's name for OON policies. On 2026-11-17 I deleted the last two there myself: `QoS for D`, which prioritized all traffic for the `D_devices` group, and `IK-user Family`, a disabled bedtime schedule that cut Internet for two of `IK-user`'s devices from 22:00 to 08:00. `unifi_list_oon_policies` then returned none. The three disabled ones before them, `Proton OON`, `isolate` and `PC 1`, went on 2026-11-16 ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

An OON policy applies to a client group or to listed clients. It can block or allow their Internet by app, domain, IP or region on a schedule; block, allow or quarantine their local access by device, network, MAC or IP; route their traffic out a chosen WAN or VPN; and limit or prioritize their bandwidth. It writes its own firewall and routing policies. It cannot match ports, so the zone policies in [Firewall policies](firewall.md) stay where port-level access is set.

## Traffic Routes

Traffic routes are separate from the OON policies above. None remain. On 2026-11-16 I disabled and then deleted `VPN - Proton`, along with the Proton-WiFi network and the `ProtonVPN` client ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). It had sent Proton-WiFi (VLAN 45) through the `ProtonVPN` client, kill switch on, since 2026-08-10 ([Proton-WiFi VLAN 45](../Documentation/Change%20Records/Proton-WiFi%20VLAN%2045%20-%202026-08-10.md)). The retired `Non-tracking` and `KASM Lab Proton Egress` routes were deleted on 2026-07-27 and 2026-08-19.

## Network Lists

These are the Network Lists in the interface. The API calls them `address-group` and `port-group`, and a policy references one through `ip_group_id` or `port_group_id`. The table covers all 11 the controller returned on 2026-11-17, with the number of enabled policies that use each.

| Group | Type | Members | Policies |
|---|---|---|---:|
| AG-Automation-Hosts | IPv4 | 192.168.40.39 (`docker-blue`), 192.168.40.36 (`ansible-01`) | 5 |
| AG-Proxmox-Nodes | IPv4 | 192.168.70.10 through 192.168.70.14 | 6 (5 on 2026-11-17; `Allow Proxmox Nodes to Jedi PC SMB` added 2026-12-15) |
| AG-Security-Hosts | IPv4 | 192.168.72.2 (`security-01`), 192.168.72.3 (`splunk-siem`) | 4 |
| AG-Domain-Controllers | IPv4 | 192.168.65.10 since 2026-12-15, when `192.168.65.11` (`HQ-DC02`, destroyed) came out | 2 |
| PG-Wazuh | Port | 1514, 1515 | 5 |
| PG-Egress | Port | 80, 443, 123 | 2 |
| PG-Node-Exporter | Port | 9100, 9101 | 1 |
| PG-AD-Client | Port | 53, 88, 123, 135, 389, 445, 464, 636, 3268, 3269, 49152-65535 | 1 |
| PG-Galaxy-PXE-Callback | Port | 8080 | 1 |
| PG-App-Web | Port | 80, 8000 | 1 |
| Allow Identity Sync Service Connection-9543 | Port | 9543 | 1 |

- `AG-Automation-Hosts` is the source of the five automation SSH policies, into `AlphaSec-Servers`, Dmz, `AlphaSec-Security`, `AlphaSec-Mgmt` and `AlphaSec-Admin`. `ansible-01` joined it on 2026-11-17; `ubuntu-dev` left it the same day, when it moved to Secure.
- `AG-Security-Hosts` was `AG-Observability-Hosts` until 2026-11-17, same ID. `monitor-01` (`192.168.73.2`) left it that day in pass 2.
- `PG-Egress` was `PG-Egress-Web` until 2026-11-17, same ID, when it gained 123 and replaced `PG-NTP`. The two egress policies that use it apply it over TCP and UDP. `Allow Identity Egress` types the same three ports inline, because the controller once rejected a port group with an any-in-zone source and destination.
- `PG-Wazuh` and `PG-App-Web` were `Wazuh Ports` and `App Access`, renamed on 2026-11-17 with the same IDs.
- UniFi created `Allow Identity Sync Service Connection-9543` with its policy for UniFi Identity; I leave both alone.
- I removed TCP 9102 from `PG-Node-Exporter` on 2026-09-27 after retiring WUD.

### Deleted on 2026-11-17

`AG-Monitor-Collector` (`192.168.73.2`), `AG-Reverse-Proxy` (`192.168.85.2`) and `AG-Galaxy-PXE-Service` (`192.168.40.36`) held one host each; the policies name those hosts directly. `AG-Security-Stack` duplicated `AG-Observability-Hosts`. `AG-Identity-Servers` (`.10` to `.12`) and `AG-PAW` (Jedi PC and Andor-ParrotOS-PC) were used by no enabled policy; the `AlphaSec-Admin` allow-alls replaced what `AG-PAW` granted. The port groups `Proxmox-Admin-Ports` (22, 8006, 3128), `PG-Printing` (631, 9100) and `PG-Windows-Admin` (22, 3389, 5985, 5986) were used by nothing, and `PG-NTP` (123) went once `PG-Egress` held 123. `PG-Windows-Exporter` (9182) went with `Allow monitor-01 to Windows Exporter`, the only policy that used it, because nothing served or scraped that port. The controller backup taken before the change holds them all ([Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md)).

## Client Groups

Fifteen client groups remain after I deleted the empty `blue server` group on 2026-11-16 ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). Sixteen existed on the 2026-11-16 readback before that, the same set as on 2026-09-06, the day I deleted an empty duplicate `IOT` group ([Empty IOT Client Group Removal](../Documentation/Change%20Records/Empty%20IOT%20Client%20Group%20Removal%20-%202026-09-06.md)). No client group is used by anything since `QoS for D` was deleted on 2026-11-17; no firewall policy can reference a client group. `IK-user Devices` and `AH-user Devices` are anonymised here on purpose, and the controller holds them under the family members' names.

| Group | Members | Current use or decision |
|---|---:|---|
| grey-node-and-guests | 5 | Physical `grey-node`, `docker-main`, and three retired guest MACs |
| family_devices | 15 | Household group |
| D_devices | 5 | Household group; was the target of `QoS for D` until 2026-11-17 |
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

The V2 policy selector schema has no client-group target, so `Admin_Device` cannot stand in for client MACs in a firewall policy. `Device Access --> Proxmox`, which carried seven admin-device MACs inline, was disabled once the admin devices moved to Secure (VLAN 50) and deleted with the other disabled policies on 2026-11-17 ([Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md)); the `AlphaSec-Admin` zone now selects them by network. The MacBook Air M3 and the Pixel joined `Alphasecunited` with private Wi-Fi addresses and have fixed addresses there: `dkadi-mb-air3-secure`, `XX:XX:XX:XX:XX:XX`, at `192.168.50.22`, and `dkadi-pixel-secure`, `XX:XX:XX:XX:XX:XX`, at `192.168.50.69` ([Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md)).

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

Management, Server-Provision, Cluster-Net, Security-A, MONITOR-A, SERVERS-A and Access-A are not covered. The 2026-11-11 `Scanning Activity` drops of SSH to SERVERS-A came from `ansible-01` and `ubuntu-dev` on Personal-A, which is covered ([firewall recent changes](firewall.md#recent-changes)). On 2026-11-17 my own fast SSH checks from `docker-blue` tripped the same signature ([Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md)). That evening the playbook runs from `ansible-01` tripped it again, mostly by retrying the powered-off `app-01` and `hermes-01`, so I added a signature suppression in the UniFi app: `Scanning Activity` (Emerging Scan), tracked by source, for `192.168.40.36` (`ansible-01`), `192.168.40.39` (`docker-blue`) and `192.168.50.179` (`ubuntu-dev`). Every other signature still applies to those three hosts, and the scan signature still applies to everyone else. Network 11.0.102 does not return suppressions in the legacy `setting/ips` object, so the UniFi MCP cannot read or change them; check them in the app. After the change, three bursts of 15 SSH logins from `ansible-01` and 45 port-22 opens from `ubuntu-dev` drew no IPS event and no blocked flow ([SSH Key Source Locks Removed](../Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md#ips-suppression)).
