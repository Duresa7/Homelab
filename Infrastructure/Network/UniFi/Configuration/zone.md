# UniFi Firewall Zones

**Created:** 2026-07-09  
**Last updated:** 2026-11-16

The controller has 13 firewall zones: seven built-in and six custom (`AlphaSec-Servers`, `AlphaSec-Mgmt`, `AlphaSec-Observability`, `AlphaSec-Access`, `AlphaSec-Identity`, `AlphaSec-Admin`).

**Last verified against the controller:** 2026-11-16, on UniFi Network 11.0.102, for the zone names, count and membership. `unifi_list_firewall_zones` now returns each zone's networks, and they matched each network's `firewall_zone_id`. Up to 2026-09-24 that call returned `"networks": []` for every zone and I read membership from the networks instead ([zone membership is absent from the zone-matrix endpoint](../Documentation/Troubleshooting/Zone%20Membership%20Absent%20From%20Zone-Matrix%20Endpoint%20-%202026-07-27.md)). The defaults below come from the 143 zone-pair default policies in the same day's full policy list, taken before the trust zone work later that day deleted Proton-WiFi and the `ProtonVPN` client from `Internal` and `External` and created `AlphaSec-Admin` ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

## Zone Membership

| Zone | Type | Networks (interfaces) in zone |
|---|---|---|
| Internal | Built-in | Management, Server-Provision (VLAN 5), Trusted (VLAN 10), Personal-A (VLAN 40), Secure (VLAN 50), Secure Client (VLAN 60) |
| Untrusted | Built-in | IoT (VLAN 20) |
| Dmz | Built-in | DMZ (VLAN 30) |
| External | Built-in | Internet 1 (WAN), Internet 2 (WAN) |
| Vpn | Built-in | FamilyVPN, Management Access, Game-Access, Temp; One-Click VPN was not returned as a network on 2026-09-06, 2026-09-24 or 2026-11-16 |
| Gateway | Built-in | *(none)* |
| Hotspot | Built-in | *(none)* |
| `AlphaSec-Servers` | Custom | SERVERS-A (VLAN 80) |
| `AlphaSec-Mgmt` | Custom | MGMT-A (VLAN 70), Cluster-Net (VLAN 71) |
| `AlphaSec-Observability` | Custom | Security-A (VLAN 72), MONITOR-A (VLAN 73) |
| `AlphaSec-Access` | Custom | Access-A (VLAN 85) |
| `AlphaSec-Identity` | Custom | IDENTITY-A (VLAN 65) |
| `AlphaSec-Admin` | Custom | *(none)* |

`AlphaSec-Admin` is empty. I created it on 2026-11-16 (`90a74c1d-9468-4958-9985-765a37b977b2`) for pass 1 of the trust zone redesign; Secure (VLAN 50) moves into it once the admin devices have joined the `Alphasecunited` WLAN. Its admin policies are already in place, and until the move only `Allow Trusted to docker-blue RustDesk (interim)` of that set matches traffic. [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md).

## Zone Defaults

Every zone pair has a generated default policy at the bottom of the order, index 2147483647. My own policies sit above it and override it. This is what applies when no policy of mine matches, read on 2026-11-16:

| From | Allowed by default | Blocked by default |
|---|---|---|
| Internal | Internal, Gateway, External, Dmz, Vpn, Hotspot | Untrusted and the five older custom zones |
| Untrusted | Gateway, External | Everything else, Untrusted itself included |
| Each custom zone | Gateway, External | Every other zone, and itself |
| Vpn | Internal, Dmz, Gateway, External, Vpn, Hotspot | Untrusted and the five older custom zones |
| Dmz | External | Everything else, Gateway and Dmz itself included |
| External | Nothing | Every zone |
| Gateway | Every other zone | Nothing |
| Hotspot | External | Everything else, Gateway included |

- `AlphaSec-Admin` came after this readback. The controller generated its defaults like any custom zone's: allowed to Gateway and External, blocked to every other zone and to itself. I have not read back the defaults from the other zones into it.
- The built-in `Untrusted` zone behaves like a custom zone, not like Internal: Internal to Untrusted is blocked by default, and Untrusted reaches only the gateway and the Internet. `Allow Internal to Printer` is the one opening into it. Untrusted holds IoT (VLAN 20), and since IoT's network isolation went off on 2026-11-16 these defaults are what keep it out of the LAN. I read them back after the change: Access, Dmz, Hotspot, Identity, Internal, Mgmt, Observability, Servers, Untrusted and Vpn were all `Block All Traffic`.
- A zone blocked to itself stops routed traffic between two VLANs in the same zone, such as MGMT-A and Cluster-Net, or Security-A and MONITOR-A. Traffic inside one VLAN never reaches the gateway, so the self-block does not touch it.
- Dmz is blocked to the gateway by default, but predefined policies above the default allow mDNS, DNS, ICMP, DHCP, ICMPv6 and DHCPv6 from Dmz to the gateway.
- Every LAN zone has a predefined mDNS allow to the gateway, and a predefined `Block Invalid Traffic` to External. Predefined allows let External reach the gateway for return traffic, the WireGuard servers, IPv6 neighbour discovery and DHCPv6; my own `Allow Identity Sync Service Connection` adds TCP 9543.
- AlphaSec-Mgmt carries a predefined `Block 192.168.71.0/24 Internet Access` to External, generated because Cluster-Net has Internet access turned off.
- No network has isolation on as of 2026-11-16, so no `Isolated Networks` policies exist. The toggle generates them from the network's zone to every zone but Gateway and External; the 10 that remained came from Proton-WiFi in `Internal` and went with the network.

## History

The 2026-07-27 consolidation moved Cluster-Net into `AlphaSec-Mgmt`, merged Security-A into the former monitor zone as `AlphaSec-Observability`, and left 14 zones ([Zone and Object Consolidation](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md)). Two Kasm zones raised that to 16 on 2026-07-28, and deleting the five Kasm zones on 2026-08-19 left 11 ([Kasm Workspaces Decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md)). `AlphaSec-Identity` made 12 on 2026-09-07, and `AlphaSec-Admin` made 13 on 2026-11-16 ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

`Allow Monitor to Security monitoring` limits the collector to `AG-Security-Stack` on `PG-Node-Exporter` inside the shared observability zone.
