# Physical Hardware

**Created:** 2026-07-22  
**Last updated:** 2026-12-29

Specifications and power for my physical equipment: five Galaxy nodes, my workstations and laptops, two UPS units and the drives. Guest and service inventories are under [Operations/Inventory](../../Operations/Inventory/Galaxy/Galaxy%20Inventory.md).

| Record | Contents |
| --- | --- |
| [Galaxy node specifications](Nodes.md) | Five Proxmox nodes: processors, memory, graphics, storage, addresses and UPS assignments |
| [Component inventory](Components/README.md) | Individual components, slotted or spare, one folder per type, with raw `smartctl` captures for the drives |
| [Jedi PC](Workstations/Jedi%20PC.md) | Windows 11 Pro administration workstation on Secure, VLAN 50 |
| [ObiPC](Workstations/ObiPC.md) | Physical end-user workstation on the domain, joined 2026-09-11, rebuilt 2026-09-18 |
| [Andor](Workstations/Andor.md) | T3 OS (Ubuntu 26.04) admin desktop since 2026-12-29, on Secure, VLAN 50, with Jedi PC's access. It ran Windows 11 Pro from 2026-11-25 and Parrot Security as Andor-ParrotOS-PC from 2026-10-11, on ObiPC's hardware, and is tracked as a separate machine from ObiPC |
| [Titus MacBook Air](Workstations/Titus%20MacBook%20Air.md) | Apple M1 Mac on Secure, VLAN 50, a tagged tailnet device that runs a T3 Code server; key-only SSH and passwordless sudo since 2026-12-09 |
| [MacBook Air M3](Workstations/MacBook%20Air%20M3.md) | My daily laptop on Secure, VLAN 50, at 192.168.50.22; key-only SSH, passwordless sudo, Tailscale and the Executor CLI since 2026-12-10 |
| [Rookie](Workstations/Rookie.md) | MSI Pulse GL66 laptop running Windows 11 Pro on Secure, VLAN 50, at 192.168.50.200; an admin device with Andor's access since 2026-12-24, renamed from AHMED-MSI-GL66 the same day |
| [Power equipment](Power.md) | UPS models, inventory identifiers, connected loads and NUT monitoring |

## Dated records

| Date | Record |
| --- | --- |
| 2026-12-29 | [Andor T3 OS install](Documentation/Change%20Records/Andor%20T3%20OS%20Install%20-%202026-12-29.md): T3 OS 0.0.8 over Windows 11 Pro on the Samsung drive, same address and SSH keys |
| 2026-12-29 | [Andor full image backup to Jedi PC](Documentation/Change%20Records/Andor%20Full%20Image%20Backup%20to%20Jedi%20PC%20-%202026-12-29.md): both drives imaged with Veeam Agent to F: before an operating system swap, with a recovery ISO |
| 2026-11-15 | [Andor-ParrotOS-PC headless Plasma X11 for RustDesk](Documentation/Change%20Records/Andor-ParrotOS-PC%20Headless%20Plasma%20X11%20for%20RustDesk%20-%202026-11-15.md): Plasma X11 autologin and an EDID-emulated 1920x1080 monitor on the RTX 3070, so RustDesk works with no display attached |
| 2026-11-09 | [Blue chassis swap and Green memory upgrade](Documentation/Change%20Records/Blue%20Chassis%20Swap%20and%20Green%20Memory%20Upgrade%20-%202026-11-09.md): Blue onto a ThinkCentre M920q with an i5-8500T, the M910q kept for parts, Green back to 16 GB |
| 2026-10-12 | [Andor-ParrotOS-PC SSH Lockdown](Documentation/Change%20Records/Andor-ParrotOS-PC%20SSH%20Lockdown%20-%202026-10-12.md): key-only SSH with the standard keys, root login off |
| 2026-10-11 | [Andor-ParrotOS-PC NVIDIA driver installation](Documentation/Change%20Records/Andor-ParrotOS-PC%20NVIDIA%20Driver%20Installation%20-%202026-10-11.md): 615.71.09 open kernel modules from NVIDIA's Debian 13 repository |
| 2026-10-11 | [Andor-ParrotOS-PC Admin Access](../Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md): Jedi PC's SSH, UniFi and Proxmox access for the Parrot desktop |
| 2026-09-20 | [ObiPC Shutdown](Documentation/Change%20Records/ObiPC%20Shutdown%20-%202026-09-20.md) |
| 2026-07-31 | [Galaxy Green and Blue hardware changes](Documentation/Change%20Records/Galaxy%20Green%20and%20Blue%20Hardware%20Changes%20-%202026-07-31.md): RAM redistribution, added SATA HDDs, extended SMART tests |
| 2026-07-31 | [Lenovo M920q remote power options research](Documentation/Lenovo%20M920q%20Remote%20Power%20Options%20Research%20-%202026-07-31.md): Intel AMT, Wake-on-LAN, managed outlets |
| 2026-07-22 | [UPS installation and load assignment](Documentation/Change%20Records/APC%20Back-UPS%20Pro%20Installation%20and%20Load%20Assignment%20-%202026-07-22.md) |
| 2026-07-22 | [UPS monitoring options research](Documentation/UPS%20Monitoring%20Options%20Research%20-%202026-07-22.md): NUT, apcupsd, USB ownership, multi-node shutdown |

Two laptops on Trusted, VLAN 10, have [ssh-mcp](../../Archive/Platforms/SSH%20MCP/README.md) profiles but no hardware record yet: `surface_pro` (Surface Pro Model 1796, Ubuntu, 192.168.10.211) and `macbook_pro` (Parrot OS-Mac, profile renamed from `parrot_os_mac` on 2026-11-10, a MacBook Pro `MacBookPro14,3` running Parrot Security 7.3, 192.168.10.176). Both were off when ssh-mcp replaced SSH Manager on 2026-10-31, so neither profile has been tested. Parrot OS-Mac has admin access at the level of the MacBook Air M3 as of 2026-09-27: [Parrot OS-Mac Admin Access](../Network/UniFi/Documentation/Change%20Records/Parrot%20OS-Mac%20Admin%20Access%20-%202026-09-27.md).
