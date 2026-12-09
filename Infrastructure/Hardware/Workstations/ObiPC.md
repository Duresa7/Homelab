# ObiPC

**Created:** 2026-09-11  
**Last updated:** 2026-11-25

ObiPC is the first physical end-user workstation on the `ad.alphasecunited.com` domain. It has an 8-core Ryzen 7 7700X, 32 GB of DDR5, an RTX 3070, a 1 TB and a 500 GB NVMe drive, and a 2.5 Gbps Ethernet adapter. Read from the machine over SSH on 2026-09-11. The operating system was reinstalled on 2026-09-18 after a corruption I did not diagnose; the hardware rows below still hold, and the rows the reinstall changed say so.

## System Overview

| Property | Value |
|---|---|
| Computer Name | `ObiPC` |
| Role | End-user workstation, domain member in `OU=Standard,OU=Workstations` |
| Network | Secure Client, VLAN 60, DHCP, `192.168.60.102` at the time of the join |
| Manufacturer | ASUS |
| Model | System Product Name (custom build) |
| System Type | x64-based PC |

## Operating System

| Property | Value |
|---|---|
| OS | Microsoft Windows 11 Pro, 25H2, build 26200 |
| Installed | 2026-09-18, a clean reinstall of the same edition; first installed 2026-09-11 |
| Activation | Licensed |
| Firmware | UEFI, Secure Boot on since 2026-09-11 (Standard mode, Microsoft keys); off at the first install, on for the 2026-09-18 reinstall |
| TPM | AMD firmware TPM 2.0, version 6.32 |

## Processor (CPU)

| Property | Value |
|---|---|
| Model | AMD Ryzen 7 7700X 8-Core Processor |
| Cores | 8 |
| Logical Processors | 16 |
| Max Clock Speed | 4501 MHz |

## Memory (RAM)

**Total Installed:** 32 GB (31.16 GB usable)

| Slot | Manufacturer | Part Number | Capacity | Configured Speed |
|---|---|---|---|---|
| DIMM 1 | G.Skill | F5-6000J3636F16G | 16 GB | 4800 MHz |
| DIMM 2 | G.Skill | F5-6000J3636F16G | 16 GB | 4800 MHz |

Both modules report the same slot label to Windows; the second row is the second module. The kit is rated for 6000 MHz and runs at 4800, so an EXPO profile is not enabled in the BIOS.

## Graphics (GPU)

| Adapter | Notes |
|---|---|
| NVIDIA GeForce RTX 3070 | Discrete. Windows reports 4 GB of adapter memory, which is the 32-bit WMI cap, not the card's 8 GB. Driver 32.0.16.1074 |
| AMD Radeon Graphics | Integrated in the 7700X |

## Motherboard and BIOS

| Property | Value |
|---|---|
| Board | ASUS TUF GAMING B650-PLUS WIFI |
| BIOS | American Megatrends 3201, 2025-01-10 |

## Storage

| Disk | Capacity | Type | Bus | Health | Use |
|---|---|---|---|---|---|
| Samsung SSD 980 1TB | 932 GB | SSD | NVMe | Healthy | `C:`, Windows, 867 GB free after the 2026-09-11 install and 865 GB free after the 2026-09-18 reinstall |
| Crucial P310 500GB (`CT500P310SSD8`) | 466 GB | SSD | NVMe | Healthy | `D:` `Storage`, empty |

## Network

| Adapter | Description | Link | State |
|---|---|---|---|
| Ethernet | Realtek Gaming 2.5GbE Family Controller | 2.5 Gbps | Up, the domain-facing connection |
| Wi-Fi | Realtek 8852BE Wireless LAN WiFi 6 | none | Disconnected |

## Shared hardware with Andor

From 2026-10-11 this hardware ran Parrot Security as Andor-ParrotOS-PC, and since 2026-11-25 it runs Windows 11 Pro as [Andor](Andor.md), my admin desktop on Secure. Andor is a workgroup machine, not ObiPC: the `OBIPC` computer object, its LAPS password, the `obipc` ssh-mcp profile and everything on this page about ObiPC stay as they are.

**If ObiPC's end-user Windows ever goes back on this hardware,** I remove Andor's admin grants first. UniFi grants some of them by the Ethernet adapter's MAC, so without that step ObiPC's end-user Windows would get Jedi PC-level access. The checklist is [Before ObiPC's Windows returns](../../Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md#before-obipcs-windows-returns).

## Management

OpenSSH Server, key only, reached as `local-obipc` through [ssh-mcp](../../../Archive/Platforms/SSH%20MCP/README.md) profile `obipc`. That profile replaced SSH Manager's server of the same name on 2026-10-31 and is untested, because the hardware was off that day. On 2026-09-25 at 1:37 AM Eastern the SSH Manager health check failed with `EHOSTUNREACH`, so the machine was off the network or powered down. The local account's password is in my password manager; the built-in `Administrator` password is managed by Windows LAPS and retrieved with `Get-LapsADPassword -Identity OBIPC -AsPlainText`. The build is recorded in [ObiPC Workstation Join - 2026-09-11](../../../Platforms/Active%20Directory/Documentation/Change%20Records/ObiPC%20Workstation%20Join%20-%202026-09-11.md) and the rebuild in [ObiPC Rebuild and Rejoin - 2026-09-18](../../../Platforms/Active%20Directory/Documentation/Change%20Records/ObiPC%20Rebuild%20and%20Rejoin%20-%202026-09-18.md).
