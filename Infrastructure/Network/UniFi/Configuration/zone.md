# UniFi Firewall Zones

**Created:** 2026-07-09  
**Last updated:** 2026-11-17

The controller has 13 firewall zones: seven built-in and six custom (`AlphaSec-Servers`, `AlphaSec-Mgmt`, `AlphaSec-Security`, `AlphaSec-Identity`, `AlphaSec-Admin`, `AlphaSec-Core`). I deleted the empty `AlphaSec-Access` (`7a278763-0a96-472e-9411-7302243fa002`) on 2026-11-17, once no enabled policy named it ([Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md)).

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, for the zone names, count and membership after pass 2 of the trust zone redesign ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)). `unifi_list_firewall_zones` now returns each zone's networks, and they matched each network's `firewall_zone_id`. Up to 2026-09-24 that call returned `"networks": []` for every zone and I read membership from the networks instead ([zone membership is absent from the zone-matrix endpoint](../Documentation/Troubleshooting/Zone%20Membership%20Absent%20From%20Zone-Matrix%20Endpoint%20-%202026-07-27.md)). The defaults below come from the 143 zone-pair default policies in the 2026-11-16 full policy list, taken before the trust zone work later that day deleted Proton-WiFi and the `ProtonVPN` client from `Internal` and `External` and created `AlphaSec-Admin` ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)).

## Zone Membership

| Zone | Type | Networks (interfaces) in zone |
|---|---|---|
| Internal | Built-in | Management, Server-Provision (VLAN 5), Trusted (VLAN 10), Secure Client (VLAN 60) |
| Untrusted | Built-in | IoT (VLAN 20) |
| Dmz | Built-in | DMZ (VLAN 30) |
| External | Built-in | Internet 1 (WAN), Internet 2 (WAN) |
| Vpn | Built-in | Management Access (FamilyVPN and Game-Access deleted 2026-11-17); One-Click VPN was not returned as a network on 2026-09-06, 2026-09-24, 2026-11-16 or 2026-11-17 |
| Gateway | Built-in | *(none)* |
| Hotspot | Built-in | *(none)* |
| `AlphaSec-Servers` | Custom | SERVERS-A (VLAN 80) |
| `AlphaSec-Mgmt` | Custom | MGMT-A (VLAN 70), Cluster-Net (VLAN 71) |
| `AlphaSec-Security` | Custom | Security-A (VLAN 72) |
| `AlphaSec-Identity` | Custom | IDENTITY-A (VLAN 65) |
| `AlphaSec-Admin` | Custom | Secure (VLAN 50) |
| `AlphaSec-Core` | Custom | Personal-A (VLAN 40), MONITOR-A (VLAN 73), Access-A (VLAN 85) |

`AlphaSec-Admin` holds Secure (VLAN 50), the admin devices' network; the wireless ones join it through the `Alphasecunited` WLAN. I created the zone on 2026-11-16 (`90a74c1d-9468-4958-9985-765a37b977b2`) for pass 1 of the trust zone redesign ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)), and Secure moved into it from `Internal` at 10:44:05 UTC on 2026-11-17, after the MacBook Air M3 and the Pixel had joined `Alphasecunited` ([Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md)). Its allow-all policies reach Internal, `AlphaSec-Core`, `AlphaSec-Security`, `AlphaSec-Servers`, Dmz, `AlphaSec-Mgmt`, `AlphaSec-Identity` and Untrusted. Into it, `Allow Management Access to Admin` admits the Management Access VPN, `Allow Automation SSH to Admin` admits TCP 22 from `AG-Automation-Hosts` (`docker-blue` and `ansible-01`) in `AlphaSec-Core`, and `Allow monitor-01 to ubuntu-dev node exporter` admits TCP 9100 to `192.168.50.179`. The Management Access VPN cannot join the zone, because UniFi keeps VPN networks in the built-in Vpn zone; since 2026-11-17 its own policies reach every zone `AlphaSec-Admin` reaches ([Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md)).

`AlphaSec-Core` holds the hosts that run the services: Personal-A (VLAN 40), MONITOR-A (VLAN 73) and Access-A (VLAN 85), where NPM (`docker-network`, `192.168.85.2`) is the only client. I created the zone on 2026-11-17 (`64a8311c-528f-41ca-ba36-9b947e9dddde`) for pass 2 of the trust zone redesign, and the three networks moved into it at 11:28:46 UTC that day: Personal-A from `Internal`, Access-A from `AlphaSec-Access` and MONITOR-A from `AlphaSec-Observability` ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)). `Allow Core to Core` lets its three networks reach each other. Out of it, the Core policies reach `AlphaSec-Servers` and Dmz on every port but SSH, which only `docker-blue` and `ansible-01` keep, plus named host and port paths to `AlphaSec-Security`, `AlphaSec-Mgmt`, `AlphaSec-Identity`, `AlphaSec-Admin` and Secure Client. NPM and `monitor-01` reach the Internet only on web and NTP; the rest of Core reaches it through the custom-zone default. Into it, `Allow Admin to AlphaSec-Core` and `Allow Management Access to Core` allow everything, and Internal reaches only NPM on TCP 80 and 443, RustDesk on `docker-blue`, and the Galaxy PXE service from Server-Provision. The [firewall policy table](firewall.md#policy-inventory) lists each one.

`AlphaSec-Security` is the former `AlphaSec-Observability`, renamed on 2026-11-17 with the same ID (`edf22645-1735-41a8-9195-b2b70b9b228a`); it holds Security-A (VLAN 72), with `security-01` and `splunk-siem`.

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

- `AlphaSec-Admin` and `AlphaSec-Core` came after this readback. The controller generated their defaults like any custom zone's: allowed to Gateway and External, blocked to every other zone and to itself. I have not read back the defaults from the other zones into either. On 2026-11-17 TCP from `ubuntu-dev` (Internal) and `edge-01` (Dmz) to Jedi PC on Secure timed out.
- The built-in `Untrusted` zone behaves like a custom zone, not like Internal: Internal to Untrusted is blocked by default, and Untrusted reaches only the gateway and the Internet. `Allow Internal to Untrusted` opens all of it to Internal on every port since pass 2; before that, as `Allow Internal to Printer`, it opened only the printer. Untrusted holds IoT (VLAN 20), and since IoT's network isolation went off on 2026-11-16 these defaults are what keep it out of the LAN. I read them back after the change: Access, Dmz, Hotspot, Identity, Internal, Mgmt, Observability, Servers, Untrusted and Vpn were all `Block All Traffic`.
- A zone blocked to itself stops routed traffic between two VLANs in the same zone, such as MGMT-A and Cluster-Net; `Allow Core to Core` overrides it for `AlphaSec-Core`. Traffic inside one VLAN never reaches the gateway, so the self-block does not touch it.
- Dmz is blocked to the gateway by default, but predefined policies above the default allow mDNS, DNS, ICMP, DHCP, ICMPv6 and DHCPv6 from Dmz to the gateway.
- Every LAN zone has a predefined mDNS allow to the gateway, and a predefined `Block Invalid Traffic` to External. Predefined allows let External reach the gateway for return traffic, the WireGuard servers, IPv6 neighbour discovery and DHCPv6; my own `Allow Identity Sync Service Connection` adds TCP 9543.
- AlphaSec-Mgmt carries a predefined `Block 192.168.71.0/24 Internet Access` to External, generated because Cluster-Net has Internet access turned off.
- No network has isolation on as of 2026-11-16, so no `Isolated Networks` policies exist. The toggle generates them from the network's zone to every zone but Gateway and External; the 10 that remained came from Proton-WiFi in `Internal` and went with the network.

## History

The 2026-07-27 consolidation moved Cluster-Net into `AlphaSec-Mgmt`, merged Security-A into the former monitor zone as `AlphaSec-Observability`, and left 14 zones ([Zone and Object Consolidation](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md)). Two Kasm zones raised that to 16 on 2026-07-28, and deleting the five Kasm zones on 2026-08-19 left 11 ([Kasm Workspaces Decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md)). `AlphaSec-Identity` made 12 on 2026-09-07, and `AlphaSec-Admin` made 13 on 2026-11-16 ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). Secure moved from `Internal` into `AlphaSec-Admin` on 2026-11-17 ([Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md)). Later that day `AlphaSec-Core` made 14: Personal-A, Access-A and MONITOR-A moved into it, `AlphaSec-Access` was left empty, and `AlphaSec-Observability` was renamed `AlphaSec-Security` ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)).

`Allow monitor-01 to Security exporters` limits the collector to `AG-Security-Hosts` (`192.168.72.2` and `192.168.72.3`) on `PG-Node-Exporter`, from `AlphaSec-Core` into `AlphaSec-Security`. It replaced `Allow Monitor to Security monitoring`, which did the same inside the shared observability zone and was deleted on 2026-11-17.
