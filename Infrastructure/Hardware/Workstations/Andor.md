# Andor

**Created:** 2026-10-11  
**Last updated:** 2026-12-29

Andor-ParrotOS-PC is my Parrot Security desktop for security work, on Secure, VLAN 50. It has the same admin access as Jedi PC. It runs on the same physical hardware as [ObiPC](ObiPC.md): an 8-core Ryzen 7 7700X, 32 GB of DDR5, an RTX 3070, a 1 TB and a 500 GB NVMe drive, and a 2.5 Gbps Ethernet adapter. On 2026-10-11 I removed ObiPC's Windows 11 install and installed Parrot Security 7.4. This is temporary. I treat Andor-ParrotOS-PC and ObiPC as two separate machines, and ObiPC's records stay as they are. I read everything below from the machine over SSH that evening.

## T3 OS since 2026-12-29

On 2026-12-29 I replaced Windows 11 Pro with T3 OS, on the Samsung drive: [Andor T3 OS Install](../Documentation/Change%20Records/Andor%20T3%20OS%20Install%20-%202026-12-29.md).

| Property | Value |
|---|---|
| Name | `andor` |
| OS | T3 OS 0.0.8 (alpha), on Ubuntu 26.04.1 LTS, kernel 7.3.0-23 |
| Account | `dkadi`, with passwordless sudo |
| Network | Secure, VLAN 50, DHCP on `eno1`, `192.168.50.102` |
| SSH | Key-only. Same ED25519 host key as under Windows, `SHA256:t0Jn4fwGcRWoW4pPhKrip1uyZyiHx5KbJtomxe/UNLY`. Accepts `ai-agent@ubuntu-dev`, `jedi-pc`, `mac-air3-dkadi`, `titus-macbook-air` and `rookie` |
| Its own key | `~/.ssh/id_ed25519`, carried over from Windows |
| T3 Code | Nightly channel, port 3773 on the LAN with a pairing code for each device, and T3 Connect |
| Samsung SSD 980 1TB | 1 GiB EFI, 2 GiB `/boot`, LVM: 100 GiB `/`, 32 GiB swap, 128 GiB `/var/lib/t3`, 668.5 GiB `/home` |
| Crucial P310 500GB | The old Windows `D:`, ReFS, not mounted |
| Graphics | RTX 3070 on NVIDIA driver 620.85.02, open kernel modules, from Ubuntu's packages |
| Tailscale | `tag:andor`, `100.91.148.97`, up from boot with nobody signed in; T3 Code also at `https://andor.<REDACTED_TAILNET>.ts.net` |

## Windows 11 Pro, 2026-11-25 to 2026-12-29

On 2026-11-25 I replaced Parrot with Windows 11 Pro. The machine was named `Andor` from then on, and so is its UniFi client; this page was `Andor-ParrotOS-PC.md` until then. It stayed my admin workstation on Secure, VLAN 50, at `192.168.50.102`, the same address, because the Ethernet adapter did not change. It was a workgroup machine, not joined to `ad.alphasecunited.com`, and it did not replace ObiPC in the directory: the `OBIPC` computer object, its LAPS password and its records stay as they are.

| Property | Value |
|---|---|
| Name | `Andor` |
| OS | Microsoft Windows 11 Pro |
| Account | `dures`, local, in the Administrators group |
| SSH | Windows OpenSSH (`OpenSSH_for_Windows_9.5`), ED25519 host key `SHA256:t0Jn4fwGcRWoW4pPhKrip1uyZyiHx5KbJtomxe/UNLY`. `administrators_authorized_keys` holds `ssh-mcp@docker-blue`, `ai-agent@ubuntu-dev`, `jedi-pc` and `mac-air3-dkadi` |
| ssh-mcp | Profile `andor`: [Andor Profile Moved to Windows](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Andor%20Profile%20Moved%20to%20Windows%20-%202026-11-25.md) |
| Tailscale | 1.104.7 since 2026-11-30, tagged `tag:andor`, `100.91.148.97`. Since 2026-12-01 it is up only while `dures` is signed in, and the standard account cannot see or start the client: [Andor Client Limited to My Account](../../../Platforms/Tailscale/Documentation/Change%20Records/Andor%20Client%20Limited%20to%20My%20Account%20-%202026-12-01.md). Same tailnet reach as ubuntu-dev, SSH to the servers and routers; the firewall rule `Tailnet-Block-Standard-Account` keeps the second, standard local account off the tailnet: [Andor Client Install](../../../Platforms/Tailscale/Documentation/Change%20Records/Andor%20Client%20Install%20-%202026-11-30.md) |

On 2026-12-29 I wrote a full image of this Windows install to Jedi PC's F: drive, ahead of replacing the operating system: [Andor Full Image Backup to Jedi PC](../Documentation/Change%20Records/Andor%20Full%20Image%20Backup%20to%20Jedi%20PC%20-%202026-12-29.md). The restore steps are in that record.

Before the reinstall I copied the files worth keeping from Parrot to `ubuntu-dev` and put the `andor-parrotos-pc` SSH key pair, the GPG key and two API credentials in my password manager. The rest of this page describes the Parrot install as it stood until 2026-11-25. The hardware rows still hold; the operating system, driver, desktop, SSH and tunnel rows do not.

## System Overview

| Property | Value |
|---|---|
| Name | Andor-ParrotOS-PC; Linux hostname `parrot`; the UniFi client alias is the same name, and the DHCP hostname still reads `Obipc` |
| User | `dkadi`, in `sudo` with a password |
| Role | Security work and administration, on par with Jedi PC |
| Network | Secure, VLAN 50, DHCP, `192.168.50.102` |
| Manufacturer | ASUS |
| Model | System Product Name (custom build), desktop chassis |

## Operating System

| Property | Value |
|---|---|
| OS | Parrot Security 7.4 (echo) |
| Kernel | `7.1.13+parrot7-amd64` since the 10:49 PM reboot; `7.0.9+parrot7-amd64` remains installed |
| Installed | 2026-10-11, 8:10 PM Eastern (root filesystem creation time) |
| Firmware | UEFI; the only firmware boot entry for an internal disk is `Parrot` |

No Windows Boot Manager entry remains, and the 500 GB drive holds only a data partition with no EFI system partition. While Parrot is installed, the hardware cannot boot ObiPC's Windows.

When ObiPC's Windows goes back on this hardware, Andor-ParrotOS-PC's MAC-based UniFi grants go with the network adapter. I remove them first, following [Before ObiPC's Windows returns](../../Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md#before-obipcs-windows-returns).

## Processor (CPU)

| Property | Value |
|---|---|
| Model | AMD Ryzen 7 7700X 8-Core Processor |
| Cores | 8 |
| Logical Processors | 16 |
| Max Clock Speed | 5535 MHz boost, as Linux reports it |

## Memory (RAM)

**Total Installed:** 32 GB (30 GiB usable)

| Slot | Manufacturer | Part Number | Capacity | Configured Speed |
|---|---|---|---|---|
| DIMM 1, first bank | G.Skill | F5-6000J3636F16G | 16 GB | 6000 MT/s |
| DIMM 1, second bank | G.Skill | F5-6000J3636F16G | 16 GB | 6000 MT/s |

Both DIMM 0 slots are empty. Under Windows on 2026-09-11 the kit ran at 4800. It now reports its rated 6000 MT/s, so the memory profile has been enabled in the BIOS since then.

## Graphics (GPU)

| Adapter | Model |
|---|---|
| Discrete | NVIDIA GeForce RTX 3070 (GA104, Lite Hash Rate), 8 GB, VBIOS 94.04.46.00.F2 |
| Integrated | AMD Radeon Graphics (Raphael, in the 7700X) |

The RTX 3070 runs NVIDIA driver 615.71.09 with the open kernel modules, from NVIDIA's Debian 13 repository, which apt prefers for the driver packages through a pin. Before that it was on `nouveau`. [NVIDIA Driver Installation](../Documentation/Change%20Records/Andor-ParrotOS-PC%20NVIDIA%20Driver%20Installation%20-%202026-10-11.md).

Since 2026-11-15 the PC runs without a real monitor, and LightDM auto-logs `dkadi` into Plasma X11 rather than Wayland so RustDesk can capture the desktop unattended. Since 2026-11-17 a UGREEN dummy HDMI plug in the RTX 3070's HDMI port provides the display, at 1920x1080: [Headless Plasma X11 for RustDesk](../Documentation/Change%20Records/Andor-ParrotOS-PC%20Headless%20Plasma%20X11%20for%20RustDesk%20-%202026-11-15.md).

## Motherboard and BIOS

| Property | Value |
|---|---|
| Board | ASUS TUF GAMING B650-PLUS WIFI |
| BIOS | American Megatrends 3201, 2025-01-11 |

## Storage

| Disk | Capacity | Bus | Layout | Use |
|---|---|---|---|---|
| Samsung SSD 980 1TB | 931.5 GiB | NVMe | 300 MiB EFI, 931.2 GiB Btrfs | Parrot: `/`, `/home` and swap |
| Crucial P310 500GB (`CT500P310SSD8`) | 465.8 GiB | NVMe | 16 MiB reserved, 465.7 GiB NTFS | The old Windows `D:` `Storage` volume, not mounted |

Two USB drives (a Samsung Type-C 1100 and a SanDisk 3.2Gen1, both exFAT) were attached when I read the disks. They are removable media, not part of the build.

## Network

| Adapter | Device | Link | State |
|---|---|---|---|
| `eno1` | Realtek RTL8125 2.5GbE | 2.5 Gbps | Up, the only connection |
| `wlp9s0` | Realtek RTL8852BE Wi-Fi 6 | none | Down |

## Management and access

- **ssh-mcp (Parrot, until 2026-11-25):** profile `andor_parrot_os_pc`, now `andor` on Windows, key login as `dkadi` with password-backed sudo, with ssh-mcp's own key since 2026-11-17. It moved over from SSH Manager on 2026-10-31, while the machine was off: [Deployment and SSH Manager Replacement](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Deployment%20and%20SSH%20Manager%20Replacement%20-%202026-10-31.md). The original enrollment is [Andor-ParrotOS-PC SSH Manager Enrollment](../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/Andor-ParrotOS-PC%20SSH%20Manager%20Enrollment%20-%202026-10-11.md).
- **Its own key (removed 2026-11-25):** the key left with the Parrot disk, and I removed it from 16 hosts and `ubuntu-dev` that day: [Andor Profile Moved to Windows](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Andor%20Profile%20Moved%20to%20Windows%20-%202026-11-25.md#parrot-key-removal). Until then: ED25519 `andor-parrotos-pc`, `SHA256:EkErC2I8oBnZLf7PK2339LfRK9jCrbUXzAL49c8ZMRA`, managed as identity `andor-parrotos-pc` on the same 16 hosts as Jedi PC. Like Jedi PC's key, it is also in `ai-agent`'s `authorized_keys` on `ubuntu-dev`, which I set up by hand. It carries no source restriction: pass 3 locked it to `192.168.50.0/24` and `10.6.0.0/24` on 2026-11-17, and I removed the lock that evening ([SSH Key Source Locks Removed](../../Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)). The UniFi and Proxmox grants that match Jedi PC's are in [Andor-ParrotOS-PC Admin Access](../../Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md).
- **SSH:** key-only since 2026-10-12. Root login is off, and `dkadi` accepts `mac-air3-dkadi`, `jedi-pc`, `parrot-os-mac`, `ssh-mcp@docker-blue` and `ai-agent@ubuntu-dev`, none of them locked to a source address. Pass 3 removed `ai-agent@ubuntu-dev` and locked the rest on 2026-11-17; that evening I added it back and removed the locks ([SSH Key Source Locks Removed](../../Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)): [Andor-ParrotOS-PC SSH Lockdown](../Documentation/Change%20Records/Andor-ParrotOS-PC%20SSH%20Lockdown%20-%202026-10-12.md).
- **VS Code Remote Tunnel:** `andor-pc`, run by `dkadi`'s `code-tunnel.service` user unit with lingering on. Since 2026-11-15 it keeps its GitHub token in `~/.vscode/cli/token.json` rather than the keyring, which autologin leaves locked: [VS Code Tunnel Repair](../../Compute/Galaxy/Documentation/Change%20Records/VS%20Code%20Tunnel%20Repair%20on%20ubuntu-dev%20and%20Andor-ParrotOS-PC%20-%202026-11-15.md).
- **Password:** `dkadi` uses the standard account password, at the console and for `sudo`. SSH no longer accepts it.
