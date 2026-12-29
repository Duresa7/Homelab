# Jedi PC

**Created:** 2026-07-08  
**Last updated:** 2026-12-29

Jedi PC is my Windows 11 Pro administration workstation. It has a 16-core Ryzen 9 9950X3D, 32 GB of DDR5, an RTX 5070 Ti, two 2 TB NVMe drives, and a 2.5 Gbps Ethernet adapter.

## System Overview

| Property | Value |
|---|---|
| Nickname | Jedi PC |
| Computer Name | `Jedi-PC` (read 2026-11-30; earlier `DURESAGAMINGPC`, still the comment on its SSH host key) |
| User | `dures`, a member of Administrators; `Get-LocalUser` reads it as a Microsoft account (`PrincipalSource : MicrosoftAccount`, read 2026-12-15) |
| Manufacturer | ASUS |
| Model | System Product Name (custom build) |
| System Type | x64-based PC |
| SSH | Windows OpenSSH (`OpenSSH_for_Windows_9.5`) on the LAN, default shell `cmd.exe`, ED25519 host key `SHA256:/cnGWmshh7AIhBHp2WQ8uRPelNjLk9/inInR8T/QFGk` |
| ssh-mcp | Profile `jedi_pc` since 2026-11-30: [Jedi PC Profile Added](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Jedi%20PC%20Profile%20Added%20-%202026-11-30.md) |

## Operating System

| Property | Value |
|---|---|
| OS | Microsoft Windows 11 Pro |
| Architecture | 64-bit |
| Installed Date | 2025-07-15 |

## Processor (CPU)

| Property | Value |
|---|---|
| Model | AMD Ryzen 9 9950X3D 16-Core Processor |
| Cores | 16 |
| Logical Processors | 32 |
| Max Clock Speed | 4300 MHz |

## Memory (RAM)

**Total Installed:** 32 GB (31.15 GB usable)

| Slot | Manufacturer | Part Number | Capacity | Speed |
|---|---|---|---|---|
| DIMM 1 | G.Skill International | F5-6000J3038F16G | 16 GB | 4800 MT/s (configured) |
| DIMM 1 | G.Skill International | F5-6000J3038F16G | 16 GB | 4800 MT/s (configured) |

The modules are rated for 6000 MT/s (DDR5); they currently run at 4800 MT/s.

## Graphics (GPU)

| Adapter | Model |
|---|---|
| Primary | NVIDIA GeForce RTX 5070 Ti |
| Integrated | AMD Radeon Graphics (Ryzen iGPU) |

## Motherboard and BIOS

| Property | Value |
|---|---|
| Motherboard | ASUSTeK TUF GAMING X870-PLUS WIFI |
| BIOS Vendor | American Megatrends Inc. (AMI) |
| BIOS Version | 1402 |
| BIOS Date | 2025-11-11 |

## Storage

### Physical Disks

| Drive | Type | Bus | Capacity | Health |
|---|---|---|---|---|
| Samsung SSD 9100 PRO 2TB | SSD | NVMe | 1863.02 GB | Healthy |
| Samsung SSD 990 PRO 2TB | SSD | NVMe | 1863.02 GB | Healthy |
| WDC WD40EFPX-68C6CN0 (WD Red Plus 4 TB) | HDD | not read | 3726 GB | Healthy (read 2026-12-15) |

Both drives passed a SMART short self-test on 2026-07-24. Raw captures, wear, and power-on hours are in the [drive inventory](../Components/Drives/README.md); the 9100 PRO reads 0% endurance used at 211 hours and the 990 PRO 4% at 6,934 hours.

### Logical Volumes

| Letter | Label | Filesystem | Size | Health | Disk |
|---|---|---|---|---|---|
| C: | (none) | NTFS | 1862.27 GB | Healthy | 9100 Pro |
| D: | Storage | NTFS | 1862.27 GB | Healthy | 990 Pro |
| F: | NAS Drive | NTFS | 3726 GB | Healthy | WD Red Plus |

### Backup share

Since 2026-12-15 `F:\Proxmox Backups` is shared as `ProxmoxBackups`, with Full access for `Jedi-PC\dures` alone, and Galaxy uses it as the Proxmox backup storage `jedi-backups`. The inbound Windows Firewall rule `SMB from Proxmox nodes` allows TCP 445 on the Private profile from `192.168.70.10-192.168.70.14` only; the built-in `File and Printer Sharing (SMB-In)` rule is enabled only for the Public profile, and this PC's Ethernet is Private. The UniFi policy `Allow Proxmox Nodes to Jedi PC SMB` carries the same path through the gateway. The power plan never sleeps on AC, and a backup fails if the PC is off. The share is empty: I deleted all five backups and the home copy later on 2026-12-15, after calling off Grey's bare-metal move, and F: then read 2,218,076,037,120 bytes free. [Pre-Migration Backups to Jedi PC](../../Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md).

Since 2026-12-29 `F:\Andor Backup` is shared as `AndorBackup`, with Change access for the local account `andor-backup`, which exists only for this share, and Full access for `Jedi-PC\dures`. It holds the 181.58 GiB image of Andor and its recovery ISO, and F: had 1,683.9 GiB free afterwards. `F:\Andor SSH Keys` holds the SSH files from Andor's Windows install, readable only by `Jedi-PC\dures`, Administrators and SYSTEM. [Andor Full Image Backup to Jedi PC](../Documentation/Change%20Records/Andor%20Full%20Image%20Backup%20to%20Jedi%20PC%20-%202026-12-29.md).

## Network

| Adapter | Device Name | Link Speed |
|---|---|---|
| Ethernet | Realtek PCIe 2.5GbE Family Controller | 2.5 Gbps |

## Power

Jedi PC is connected to [UPS-01](../Power.md), an APC Back-UPS Pro BR1500MS2 rated for 1500 VA / 900 W. It is the only load on that unit since I moved `red-server` to UPS-02 on 2026-08-28.
