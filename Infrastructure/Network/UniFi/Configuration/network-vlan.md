# UniFi Networks and VLANs

**Created:** 2026-07-09  
**Last updated:** 2026-12-29

The controller holds 20 networks: 15 routed corporate LANs (below), two WANs and three remote-user VPN servers. No VPN client remains. Ahsoka Gateway routes every LAN.

**Last verified against the controller:** 2026-11-17, on UniFi Network 11.0.102, for the network count and every LAN's zone after pass 2 of the trust zone redesign ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)), and for the mDNS setting and the WLAN list after pass 1 ([Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md)). The rest was last read on 2026-11-16: `unifi_list_networks` returned all 23 before the trust zone work that evening, and the 16 LANs matched this table on name, VLAN, subnet and DHCP range; Cluster-Net has DHCP off. Deleting Proton-WiFi and the `ProtonVPN` client later that day left 21, and deleting the `Temp` VPN server on 2026-11-17 left 20. Each network's settings were read individually for the [network settings](#network-settings) and the WLANs for [wireless networks](#wireless-networks). `Internet 1` is up. On 2026-09-24 `Internet 2` was a DHCP failover WAN (priority 2, `failover-only`) with no WAN2 address and no link; on 2026-11-16 the controller returned it as enabled, and I did not re-check its link. Of the remote-user VPNs only Management Access (`10.6.0.1/24`) is enabled; see [VPNs and port profiles](vpn-networks-port-profiles.md).

## Recent changes

- 2026-12-14: I destroyed `docker-admin` (Secure, `192.168.50.180`), `kali-pen` (Personal-A), `HQ-WS001` (IDENTITY-A, `192.168.65.20`) and `hermes-01` (SERVERS-A, `192.168.80.22`). Their UniFi client records and fixed-IP reservations are still there; forgetting them is a UI task. [Guest Retirements](../../../Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md).
- 2026-11-27: IoT (20) IPv6 went from Prefix Delegation to Static, `fdb5:a2ca:8389:20::1/64`, a ULA I generated at random, with SLAAC and router advertisements on. Prefix Delegation had nothing to hand out: `Internet 1` asks for a /56 over DHCPv6 but holds only a link-local address, so IoT had no IPv6 prefix and the new Nest Learning Thermostat (4th gen, `Nest-Thermostat-A4CF`, `192.168.20.135`) held only `fe80::`. Matter over Wi-Fi needs IPv6. The readback showed IoT's IPv4 unchanged: `192.168.20.1/24`, DHCP `.6` to `.254`. Before that, through the UniFi MCP, I tried the same address as an `ipv6_aliases` entry on the Prefix Delegation interface. The gateway took it, but clients got no address from it after five minutes, so I removed it. The MCP cannot set a static LAN IPv6 subnet, so I made the change in the UniFi UI. Settings → Matter (Network 11.1.58) still showed only "Thread border routers in Apple TV, HomePod, Google Nest Hub and Amazon Echo will appear here when detected", and no client on the network is any of those. The thermostat had not picked up a ULA address at the first readback after the change.
- 2026-11-19: VM 114 `docker-admin` joined Secure (50) at static `192.168.50.180`, with a fixed-IP reservation and client name `docker-admin`. [docker-admin Provisioning](../../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).
- 2026-11-17: `ubuntu-dev` moved from Personal-A (40) to Secure (50) at `192.168.50.179`, with a fixed-IP reservation for its new NIC. `Proxmox-Trunk` no longer excludes Secure, so VLAN 50 now reaches the Galaxy node ports. [ubuntu-dev Move to Secure](../Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 2. Personal-A (40), Access-A (85) and MONITOR-A (73) moved into the new `AlphaSec-Core` zone, from `Internal`, `AlphaSec-Access` and `AlphaSec-Observability`. That zone was renamed `AlphaSec-Security` and holds Security-A (72) alone. I deleted the disabled `Temp` WireGuard server (`10.6.10.1/24`, UDP 51824), which left 20 networks. [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md).
- 2026-11-17: Trust zone redesign, pass 1. Secure (VLAN 50) moved from the `Internal` zone to `AlphaSec-Admin`. The MacBook Air M3 and the Pixel joined `Alphasecunited` and got fixed addresses on Secure, `192.168.50.22` and `192.168.50.69`. I deleted the `The-Box` WLAN, and I kept mDNS reflection on all networks instead of narrowing it. [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).
- 2026-11-16: Trust zone redesign, pass 0 and pass 1 preparation. I deleted the `Proton-WiFi` network (VLAN 45), its disabled SSID and the `ProtonVPN` client, turned network isolation off on IoT, replaced `1.1.1.1` and `8.8.8.8` in Secure's DHCP DNS with the gateway, and created the `Alphasecunited` WLAN on Secure. [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md).
- 2026-11-16: Readback after the Network 11.0.102 upgrade. No network changed. The client list, offline clients included, no longer holds a `win11-dev` client or anything at `192.168.40.117`. The `Proton-WiFi` SSID is disabled and the `Alpha-Sec-IoT` WLAN is gone.
- 2026-11-11: I deleted the `win11-dev` VM. Two API forgets of its client returned success, but its Personal-A reservation at `192.168.40.117` was still on the controller that day. [win11-dev Removal](../../../Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Removal%20-%202026-11-11.md).
- 2026-09-21: DHCP reservation for `win11-dev` at `192.168.40.117`. [win11-dev Completion](../../../Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Completion%20-%202026-09-21.md).
- 2026-09-09: DHCP DNS on Secure and Secure Client moved to `192.168.65.10`, then `192.168.65.11`. [Identity NTP and Client DNS](../Documentation/Change%20Records/Identity%20NTP%20and%20Client%20DNS%20-%202026-09-09.md).
- 2026-09-07: IDENTITY-A verified and admitted on `Proxmox-Trunk`. [Identity Plane Network Preparation](../Documentation/Change%20Records/Identity%20Plane%20Network%20Preparation%20-%202026-09-07.md).

## Networks / VLANs

| Network | VLAN ID | Subnet | Gateway IP | DHCP Range | Router |
|---|---|---|---|---|---|
| Management | (untagged) | 192.168.1.0/24 | 192.168.1.1 | .6 – .254 | Ahsoka Gateway |
| Server-Provision | 5 | 192.168.5.0/24 | 192.168.5.1 | .6 – .254 | Ahsoka Gateway |
| Trusted | 10 | 192.168.10.0/24 | 192.168.10.1 | .6 – .254 | Ahsoka Gateway |
| IoT | 20 | 192.168.20.0/24 | 192.168.20.1 | .6 – .254 | Ahsoka Gateway |
| DMZ | 30 | 192.168.30.0/24 | 192.168.30.1 | .50 – .100 | Ahsoka Gateway |
| Personal-A | 40 | 192.168.40.0/24 | 192.168.40.1 | .100 – .254 | Ahsoka Gateway |
| Secure | 50 | 192.168.50.0/24 | 192.168.50.1 | .6 – .254 | Ahsoka Gateway |
| Secure Client | 60 | 192.168.60.0/24 | 192.168.60.1 | .6 – .254 | Ahsoka Gateway |
| IDENTITY-A | 65 | 192.168.65.0/24 | 192.168.65.1 | .100 – .120 | Ahsoka Gateway |
| MGMT-A | 70 | 192.168.70.0/24 | 192.168.70.1 | .50 – .200 | Ahsoka Gateway |
| Cluster-Net | 71 | 192.168.71.0/24 | 192.168.71.1 | none | Ahsoka Gateway |
| Security-A | 72 | 192.168.72.0/24 | 192.168.72.1 | .6 – .254 | Ahsoka Gateway |
| MONITOR-A | 73 | 192.168.73.0/24 | 192.168.73.1 | .6 – .254 | Ahsoka Gateway |
| SERVERS-A | 80 | 192.168.80.0/24 | 192.168.80.1 | .6 – .254 | Ahsoka Gateway |
| Access-A | 85 | 192.168.85.0/24 | 192.168.85.1 | .6 – .254 | Ahsoka Gateway |

## Purpose and Device Placement

I use this table when placing a new device or workload. The **Zone** column names the [firewall zone](zone.md) that controls its network paths. Names ending in **`-A`** belong to the segmented `AlphaSec` infrastructure tier, while unsuffixed VLANs serve household and general lab devices. The examples are the current guests, not every client.

| Network (VLAN) | Zone | Trust tier | What belongs here: device types and examples |
|---|---|---|---|
| Management (untagged) | Internal | Infrastructure mgmt plane | Network fabric and appliances only: the UniFi gateway, switches, access points, and UniFi Protect cameras. I don't park general clients or servers here. |
| Server-Provision (5) | Internal | Temporary deployment lane | Bare-metal Galaxy nodes use DHCP and UEFI PXE here before first boot moves them to tagged MGMT-A and Cluster-Net. DHCP network boot advertises `192.168.40.36` and `galaxy-ipxe.efi`. |
| Trusted (10) | Internal | Trusted personal | Personal devices I trust but that are not admin machines: household phones, tablets, laptops, watches, and personal streaming/voice devices (iPhones, Pixels, MacBooks, Galaxy Watch, personal Fire TV / Alexa). Joined through the `Kadi-Home` SSID. Reaches the `AlphaSec-Core` hosts only through NPM on TCP 80 and 443 and the RustDesk and MeshCentral ports on `docker-blue`. |
| IoT (20) | Untrusted | Untrusted appliance | Smart-home and appliance-class gear with no admin need and no reason to reach the LAN: smart cameras (Wyze, Ring), thermostats (Nest), smart TVs and streamers (Samsung TV, Roku), smart appliances (Samsung FamilyHub), plugs and sensors. Joined through the 2.4 GHz `Kadi-IoT` SSID. Isolated from Internal by the Untrusted zone; the network isolation toggle has been off since 2026-11-16. |
| DMZ (30) | Dmz | Internet-facing edge | Internet-exposed workloads: `edge-01` at static `192.168.30.10`, gateway `192.168.30.1`. Blocked from Internal. `Proxmox-Trunk` has carried VLAN 30 since 2026-08-07 ([edge-01 Move to DMZ](../Documentation/Change%20Records/edge-01%20Move%20to%20DMZ%20VLAN%2030%20-%202026-08-07.md)). |
| Personal-A (40) | `AlphaSec-Core` | My lab / utility | My general-purpose lab and utility VMs and containers, **not** household user devices: Docker hosts (`docker-main` = .35, `docker-blue` = .39, `media-01` = .42), and automation (`ansible-01` = .36). The pentest VM `kali-pen` was destroyed on 2026-12-14. `ubuntu-dev` lived here at .179 until 2026-11-17, when it moved to Secure. Reachable on every port from `AlphaSec-Admin` and the `Management Access` VPN; from Internal only through NPM, `docker-blue`'s RustDesk ports and, from Server-Provision, the Galaxy PXE service on `ansible-01`. |
| Secure (50) | `AlphaSec-Admin` | Admin devices | My admin devices: Jedi PC at 192.168.50.241, my privileged workstation, Andor (T3 OS since 2026-12-29, Windows 11 Pro before that, formerly Andor-ParrotOS-PC; UniFi client `Andor`) at 192.168.50.102, the `ubuntu-dev` VM at static `192.168.50.179` (fixed IP `ubuntu-dev-secure`, since 2026-11-17), and, through the `Alphasecunited` WLAN, the MacBook Air M3 at fixed `192.168.50.22` (`dkadi-mb-air3-secure`) and the Pixel at fixed `192.168.50.69` (`dkadi-pixel-secure`). The zone's allow-all policies reach Internal, Core, Security, Servers, Dmz, Mgmt, Identity and Untrusted. The Proxmox Datacenter firewall admits `192.168.50.0/24` through `pve_admins`. |
| Secure Client (60) | Internal | End-user workstations | End-user PCs on DHCP: `ObiPC`, last seen at `192.168.60.102`. |
| IDENTITY-A (65) | `AlphaSec-Identity` | Active Directory identity plane | The `ad.alphasecunited.com` domain controller HQ-DC01 = .10 (Windows Server 2025) on green-server. HQ-DC02 (.11) and HQ-MGT01 (.12) were destroyed on 2026-12-15 and the HQ-WS001 test workstation (.20) on 2026-12-14. |
| MGMT-A (70) | `AlphaSec-Mgmt` | Hypervisor mgmt plane | Proxmox node management interfaces and hypervisor administration: the registered cluster node IPs from `.10` through `.14`, PVE GUI/API/SSH, and Corosync link0. Out-of-band / IPMI belongs here. |
| Cluster-Net (71) | `AlphaSec-Mgmt` | Cluster interconnect | Proxmox east-west cluster traffic only: Corosync link1 and replication on node IPs `.10` through `.14`. No DHCP, no Internet access, and no general hosts. It shares the management trust zone with MGMT-A but remains a separate broadcast domain. |
| Security-A (72) | `AlphaSec-Security` | Security and detection | SIEM and log workloads: `security-01` = .2 and `splunk-siem` = .3. The only network in its zone. Egress is limited to web and NTP from the two-member `AG-Security-Hosts` Network List. |
| MONITOR-A (73) | `AlphaSec-Core` | Monitoring collector | CT 104 `monitor-01` at static 192.168.73.2 runs Prometheus, Grafana, and their backend exporters. DHCP remains enabled from .6 through .254. It shares `AlphaSec-Core` with Personal-A and Access-A; its Internet egress is limited to web and NTP. |
| SERVERS-A (80) | `AlphaSec-Servers` | Internal app/data | Internal (non-internet-facing) application and database servers/VMs: app servers and databases (`app-01` = .10, `alpha-prod-01` = .118). |
| Access-A (85) | `AlphaSec-Core` | Ingress / remote access | Network-access, ingress, and remote-access tooling: reverse proxies and VPN/mesh gateways (docker-network = .2 running Nginx Proxy Manager; NetBird ran here until 2026-11-12). NPM's Internet egress is limited to web and NTP. |

### Placement by Workload

- Phone, tablet, or personal laptop (mine or family) that I do not administer from → **Trusted (10)**
- Smart-home gadget, camera, TV, or appliance → **IoT (20)**
- Jedi PC, my privileged workstation at 192.168.50.241, and every device I administer from, wireless ones through `Alphasecunited` → **Secure (50)**; every end-user PC, using DHCP → **Secure Client (60)**
- HQ-DC01 and any domain test workstations on Galaxy → **IDENTITY-A (65)**
- Proxmox node management IP → **MGMT-A (70)**; that node's Corosync/cluster link → **Cluster-Net (71)**
- Internal application or database VM → **SERVERS-A (80)**
- Security or logging tool → **Security-A (72)**; the central monitoring collector → **MONITOR-A (73)**. Security-A is the `AlphaSec-Security` zone; MONITOR-A is in `AlphaSec-Core`.
- Reverse proxy, VPN, or remote-access ingress → **Access-A (85)**
- Public / internet-facing service → **DMZ (30)**
- General lab, automation, or utility VM/container → **Personal-A (40)**
- Switch, AP, gateway, or Protect camera → **Management (untagged)**
- Bare-metal Galaxy node during automated installation → **Server-Provision (5)**; the installed node moves to **MGMT-A (70)** and **Cluster-Net (71)**

## Network Settings

Read from each network on 2026-11-16.

| Network (VLAN) | Network isolation | DHCP DNS handed to clients |
|---|---|---|
| Management (untagged) | Off | Gateway |
| Server-Provision (5) | Off | Gateway |
| Trusted (10) | Off | Gateway. `1.1.1.1` and `8.8.8.8` are stored, but the custom DNS switch is off, so clients get the gateway |
| IoT (20) | Off | Gateway |
| DMZ (30) | Off | Gateway |
| Personal-A (40) | Off | Gateway |
| Secure (50) | Off | `192.168.65.10`, `192.168.65.11`, `192.168.50.1`. `.11` is `HQ-DC02`, destroyed on 2026-12-15; the Network API refused the edit that removes it ([record](../../../Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md)) |
| Secure Client (60) | Off | `192.168.65.10`, `192.168.65.11`; `.11` is gone, as above |
| IDENTITY-A (65) and every other `-A` VLAN | Off | Gateway; Cluster-Net (71) runs no DHCP |

- **mDNS** is reflected site-wide in mode `all`: every service, across all 15 LANs, with no per-network list and no service filter. Each LAN has its mDNS flag on, and every LAN zone has a predefined mDNS allow to the gateway (see [zone defaults](zone.md#zone-defaults)). The gateway repeats service announcements between VLANs that the firewall otherwise keeps apart, IoT and the `-A` VLANs included. The trust zone plan narrowed it to Trusted and IoT; I decided instead to leave it on all networks, and the 2026-11-17 readback returned mode `all`, enabled for all networks.
- **Network isolation** is off on every network. I turned it off on IoT (20) on 2026-11-16 and deleted Proton-WiFi (45) the same day, so the controller generates no `Isolated Networks` blocks. IoT stays contained by the [Untrusted zone defaults](zone.md#zone-defaults), and `Kadi-IoT` keeps client isolation.
- **IGMP snooping** is off on every network.
- **IPv6:** only IoT (20) carries an IPv6 subnet, static `fdb5:a2ca:8389:20::/64` since 2026-11-27, with SLAAC and router advertisements, for Matter. Secure (50) has IPv6 set to None. The WAN gets no IPv6 from the ISP.
- Secure's list puts the two domain controllers first and the gateway third. `1.1.1.1` and `8.8.8.8` came off on 2026-11-16, so a client that falls through no longer resolves outside the domain; `dig @192.168.50.1 grafana.alphasecunited.com` returned `192.168.85.2` that day.

## Wireless Networks

Three WLANs on 2026-11-17, all WPA2 personal and broadcast by Anakin AP.

| SSID | Enabled | Network | Bands | WPA3 | Client isolation |
|---|---|---|---|---|---|
| `Kadi-Home` | Yes | Trusted (10) | 2.4, 5 and 6 GHz | WPA3 support, no transition | Off |
| `Kadi-IoT` | Yes | IoT (20) | 2.4 GHz | Off | On |
| `Alphasecunited` | Yes | Secure (50) | 2.4, 5 and 6 GHz | WPA3 support with transition | Off |

The 2026-09-06 readback listed five WLANs. `Alpha-Sec-IoT` has since gone. On 2026-11-16 I deleted the disabled `Proton-WiFi` WLAN and created `Alphasecunited` for the admin devices, with settings copied from `The-Box`. Its generated passphrase went straight to the controller unseen; on 2026-11-17 I replaced it with one of my own. I deleted `The-Box` on 2026-11-17.

## Retired Networks

| Network | Deleted | Reason | Durable record |
|---|---|---|---|
| AD-SERVERS (65) | 2026-07-27 | The Windows domain, both domain controllers, and the domain-joined test VM were retired. VLAN 65 was reused for IDENTITY-A on 2026-09-07. | [Windows Servers retirement](../../../../Archive/Platforms/Windows%20Servers/README.md) |
| DMZ-A (90) | 2026-08-29 | Empty since `edge-01` moved to DMZ (30) on 2026-08-07; no clients, policy, route, port forward or profile reference. | [DMZ-A VLAN 90 Removal](../Documentation/Change%20Records/DMZ-A%20VLAN%2090%20Removal%20-%202026-08-29.md) |
| Secure-V (100) | 2026-07-27 | Its domain SSID was already gone. I deleted the `Non-tracking` ProtonVPN route first, then removed the unused network. | [Zone and Object Consolidation](../Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md) |
| KASM-BROWSER (74) | 2026-08-19 | The disposable browser lane ended with the Kasm platform. | [Kasm Workspaces decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| KASM-TRUSTED (75) | 2026-08-19 | The trusted disposable-session lane ended with the Kasm platform. | [Kasm Workspaces decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| MALWARE-OFFLINE (77) | 2026-08-19 | The offline detonation lane ended with the Kasm platform. | [Kasm Workspaces decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| LAB-MGMT (78) | 2026-08-19 | VM 122 and its isolated control-plane network were destroyed. | [Kasm Workspaces decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| EVIDENCE-QUARANTINE (79) | 2026-08-19 | The evidence-review lane ended with the Kasm platform. | [Kasm Workspaces decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| Proton-WiFi (45) | 2026-11-16 | Retired with the `ProtonVPN` client, its disabled SSID, the `VPN - Proton` route and the `Proton OON` policy. No firewall policy or content filter referenced it. | [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md) |

The `Alpha-Sec-IoT` WLAN (earlier records spell it `AlphaSec-IoT`) pointed to IoT/VLAN 20 and was disabled on the 2026-09-06 WLAN readback. It was no longer on the controller on 2026-11-16; I have no record of its deletion.

## Records

- [Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md), 2026-11-17: Personal-A, Access-A and MONITOR-A moved to `AlphaSec-Core`, `Temp` VPN server deleted
- [Proton-WiFi VLAN 45](../Documentation/Change%20Records/Proton-WiFi%20VLAN%2045%20-%202026-08-10.md), 2026-08-10
- [Trust Zone Redesign Pass 1 Completion](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md), 2026-11-17: Secure moved to `AlphaSec-Admin`, `The-Box` deleted, mDNS kept on all networks
- [Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md), 2026-11-16: Proton-WiFi deleted, IoT isolation off, Secure DNS, `Alphasecunited` WLAN
- [DMZ-A VLAN 90 Removal](../Documentation/Change%20Records/DMZ-A%20VLAN%2090%20Removal%20-%202026-08-29.md), 2026-08-29
- [Galaxy PXE provisioning service](../../../../Platforms/Galaxy%20PXE/Documentation/Change%20Records/Provisioning%20Service%20-%202026-07-30.md), 2026-07-30: `Server-Provision` VLAN 5 on `Proxmox-Trunk`
- [Documentation Staleness Audit](../../../../Operations/Maintenance/Documentation%20Staleness%20Audit%20-%202026-09-06.md), 2026-09-06: full network readback
