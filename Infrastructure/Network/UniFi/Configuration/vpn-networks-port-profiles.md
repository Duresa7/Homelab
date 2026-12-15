# UniFi VPNs and Port Profiles

**Created:** 2026-07-09  
**Last updated:** 2026-12-15

One WireGuard server, Management Access, and five switch port profiles. No VPN client remains. The Network Lists are in [Policy objects](objects.md).

**Last verified against the controller:** 2026-11-16, on UniFi Network 11.0.102, for the VPN servers, the VPN client and all five port profiles (`unifi_list_vpn_servers`, `unifi_list_vpn_clients`, `unifi_list_port_profiles`). Later that day I deleted the VPN client and the Proton-WiFi network ([Trust Zone Redesign Pass 0 and Pass 1 Preparation](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)). On 2026-11-17 the network list returned three remote-user VPN servers after the `Temp` server was deleted, and the Vpn-sourced policies were read back ([Trust Zone Redesign Pass 2](../Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)).

## VPN Servers

All servers are WireGuard, remote-user-VPN type, bound to the WAN interface.

| Name | Type | Subnet | Listen Port | Status |
|---|---|---|---|---|
| Management Access | WireGuard Server | 10.6.0.1/24 | 51822 | Enabled |
| One-Click VPN | WireGuard Server | 192.168.12.1/24 | 51820 | Not returned as a network on 2026-09-06, 2026-09-24 or 2026-11-16 |

On 2026-11-16 the controller returned four remote-user VPN servers, FamilyVPN, Management Access, Game-Access and Temp, with only Management Access enabled, as on 2026-09-24. On 2026-11-17 I deleted `Temp` (`10.6.10.1/24`, UDP 51824, disabled) through the controller API, with its two block policies, `VPN: Temp Ban` and `VPN: Temp #2`, deleted first; three remained. Later on 2026-11-17 I deleted FamilyVPN (`192.168.3.1/24`, UDP 51821) and Game-Access (`10.66.200.1/24`, UDP 51823) myself in the interface; both were disabled, and no policy named either. The controller then returned Management Access as the only remote-user VPN network and the only member of the Vpn zone ([Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md)). `One-Click VPN` is not returned as a network; UniFi presents it as its own feature, and I have not confirmed in the interface whether it is still configured, so its row stays until I do.

### What Management Access reaches

Since pass 2 of the trust zone redesign on 2026-11-17, every Vpn-sourced policy takes the `Management Access` network as its source. Since the [Network List Cleanup](../Documentation/Change%20Records/Network%20List%20Cleanup%20-%202026-11-17.md) the same day, they reach every zone `AlphaSec-Admin` reaches:

| Policy | Destination |
|---|---|
| `Allow Management Access to Admin` | `AlphaSec-Admin`, all ports |
| `Allow Management Access to Core` | `AlphaSec-Core`, all ports |
| `Allow VPN to AlphaSec-Mgmt` | `AlphaSec-Mgmt`, all ports |
| `Allow VPN to AlphaSec-Servers` | `AlphaSec-Servers`, all ports |
| `Allow VPN to AlphaSec-Security` | `AlphaSec-Security`, all ports |
| `Allow VPN to AlphaSec-Identity` | `AlphaSec-Identity`, all ports |
| `Allow VPN to Untrusted` | Untrusted (IoT, the printer), all ports |

The Vpn zone default allows Internal, Dmz, the gateway and the Internet, so Management Access needs no policy for those. `Allow VPN --> Internal Zone`, `Allow VPN Management Access to DMZ`, `Allow VPN to AlphaSec-Access` and `Allow VPN Management Access to PeaNUT` were deleted with the other disabled policies on 2026-11-17 ([Trust Zone Cleanup](../Documentation/Change%20Records/Trust%20Zone%20Cleanup%20-%202026-11-17.md)). The policy table is in [Firewall policies](firewall.md#policy-inventory).

## VPN Clients

None. I deleted the `ProtonVPN` WireGuard client (`wg-US-GA-568.conf`, tunnel `10.2.0.2/32`) on 2026-11-16, after its traffic route and the Proton-WiFi network, and the gateway no longer runs `wgclt1`.

## Port Profiles

| Profile | Port Mode | Native VLAN / Network | Tagged VLAN Management | Tagged VLANs | PoE | STP | 802.1X | PTP | Flow Control |
|---|---|---|---|---|---|---|---|---|---|
| Management | Uplink | Management | Allow All | All | Auto | On | Force Authorized | - | - |
| Trusted | Edge | Trusted (VLAN 10) | - | - | Auto | On | Force Authorized | - | - |
| IoT | Edge | IoT (VLAN 20) | - | - | Auto | On | Force Authorized | - | - |
| Proxmox-Trunk | Uplink | None | Custom exclusion list | All networks except Management, IoT (20) and Trusted (10) | Off | On (STP Uplink) | Force Authorized | On | On |
| Server-Provision | Uplink | Server-Provision (VLAN 5) | Custom exclusion list | All networks except Management, IoT (20), Trusted (10), DMZ (30), Secure (50) and IDENTITY-A (65) | Off | On | Force Authorized | On | On |

The controller stores `Proxmox-Trunk` as an exclusion list, not a list of tagged VLANs, and adds every new network to that exclusion list automatically. A new VLAN reaches the Proxmox nodes only after I remove it from the list.

DMZ (30) came off the `Proxmox-Trunk` exclusions during the [edge-01 move](../Documentation/Change%20Records/edge-01%20Move%20to%20DMZ%20VLAN%2030%20-%202026-08-07.md), and IDENTITY-A (65) came off on 2026-09-07 ([Identity Plane Network Preparation](../Documentation/Change%20Records/Identity%20Plane%20Network%20Preparation%20-%202026-09-07.md)). Secure (50) came off on 2026-11-17, when `ubuntu-dev` moved to Secure ([ubuntu-dev Move to Secure](../Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md)); this table still listed it until 2026-12-15. `Server-Provision` still excludes DMZ (30), and it also excludes IDENTITY-A (65). On 2026-09-07 I took VLAN 65 off `Proxmox-Trunk` only, so this profile kept the exclusion the controller adds to every new network. Both excluded Proton-WiFi (45) until I deleted that network on 2026-11-16; the controller dropped the entry itself and left every other exclusion unchanged.

`Server-Provision` adds native VLAN 5 for bare-metal installs; UniFi DHCP advertises `192.168.40.36` and `galaxy-ipxe.efi` on that network. Bane port 4 carried it for the `green-server` install and has used `Proxmox-Trunk` since Green joined on 2026-07-31.

Galaxy node ports on `Proxmox-Trunk` are Bane Switch POE ports 2 to 5 and 14. Grey is on port 14, the only one linked at 2.5 Gb/s (its RTL8125 reads 2500 Mb/s).

`Proxmox-Trunk` carries `Server-Provision`/VLAN 5 tagged since 2026-07-31, so a node can PXE-boot a guest on VLAN 5. [Galaxy PXE provisioning service](../../../../Platforms/Galaxy%20PXE/Documentation/Change%20Records/Provisioning%20Service%20-%202026-07-30.md).
