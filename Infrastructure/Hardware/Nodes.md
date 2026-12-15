# Galaxy Node Spec Sheet

**Created:** 2026-07-08  
**Last updated:** 2026-12-15

I run Galaxy as five nodes with 32 physical CPU cores, 40 hardware threads, 114.73 GiB of usable memory, five NVMe boot devices, two SATA SSDs, and four SATA HDDs. Blue's 465.76 GiB HDD is unused after passing its extended test. Green's 298.09 GiB HDD is blank but failed its extended test and must not receive data. Green's memory errors traced to its SK Hynix module on 2026-10-28; I removed it, and on 2026-11-09 I paired its Micron module with a second one. Blue moved into a ThinkCentre M920q on 2026-11-09, so four of the five nodes are M920q systems. The memory and storage-pool figures below are the 2026-09-24 readback through `pvesh`, except Blue's and Green's memory, read on 2026-11-09.

## Recent changes

- 2026-12-15: I destroyed VMs 302 `HQ-DC02` and 303 `HQ-MGT01` on Grey after backing them up, which emptied `ssd-lvm1`. Grey now runs only VM 105 `ubuntu-dev` and CT 110 `docker-main`. [HQ-DC02 and HQ-MGT01 Retirement](../Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md).
- 2026-12-15: I deleted all five backups on `jedi-backups` after calling off Grey's bare-metal move; the storage stays, empty, at 46.93% used, which is Jedi PC's other data on F:. Grey keeps `ubuntu-dev` and `docker-main`. [Backup record](../Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled).
- 2026-12-15: I added the CIFS backup storage `jedi-backups`, Jedi PC's F: drive over SMB, on all five nodes, and backed up VMs 303 and 105 and CT 110 to it. I destroyed templates 101, 300 and 9000 on Grey, and `ssd-lvm1` went from 6.93% to 4.32% used. I trimmed Splunk, then moved VM 109 `splunk-siem` to Red's `local-lvm` by backup and restore, stopped; Red's `local-lvm` then read 66.39%. [Pre-Migration Backups to Jedi PC](../Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md).
- 2026-12-14: I grew CT 108 `docker-blue` on Red from 15G to 30G and ran `pct fstrim 108`, which trimmed 25.1 GiB. `pvesm status` then read Red's `local-lvm` at 40.16% (59,471,652 of 148,086,784 KiB), down from 45.27%. Red's thin volumes are now provisioned at 138 GiB (8G, 30G and 100G) against the 141.23 GiB pool. [docker-main Apps Moved to docker-blue](../Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
- 2026-12-14: I destroyed VM 102 `kali-pen`, VM 114 `docker-admin` and VM 310 `HQ-WS001` on Grey and VM 112 `hermes-01` on Red. `pvesm status` then read Grey's `local-lvm` at 35.17% (292,739,728 of 832,356,352 KiB) and `ssd-lvm1` at 8.05% (1,765,281,816 KiB available), and Red's `local-lvm` at 45.27% (81,047,896 KiB available). [Guest Retirements](../Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md).
- 2026-11-19: Grey carries VM 114 `docker-admin` (4 vCPU, a fixed 6 GiB, 100 GiB on `local-lvm`). Afterwards `free -g` read 30 of 62 GiB in use with 31 GiB available, and `local-lvm` was 32.91% used with 558,427,876 KiB available. [docker-admin Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).
- 2026-11-17: I destroyed VM 113 `e2b-01`, freeing its 300 GiB and 4 MiB volumes on Grey's `local-lvm`, which `pvesm status` then read as 31.32% used (260,694,009 of 832,356,352 KiB). [E2B Retirement](../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).
- 2026-11-11: VM 113 `e2b-01` on Grey's `local-lvm` grew from 120 GiB to 300 GiB. After a guest `fstrim`, `local-lvm` was 67.91% used with 267,103,153 KiB available; thin volumes are provisioned at 830.01 GiB against the 793.80 GiB pool. [Extra Templates and Disk Growth](../../Archive/Platforms/E2B/Documentation/Change%20Records/Extra%20Templates%20and%20Disk%20Growth%20-%202026-11-11.md).
- 2026-11-11: Grey carries new VM 113 `e2b-01` (8 vCPU, a fixed 16 GiB, 120 GiB on `local-lvm`) for the E2B Embed trial. Afterwards `free -g` read 44 of 62 GiB in use with 18 GiB available, and `local-lvm` was 52.30% used with 397,033,979 KiB available. [e2b-01 Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md).
- 2026-11-11: Green carries VM 301 `HQ-DC01` and VM 200 `security-01` (12 GiB between them) on its `local-lvm`, which was 33.50% used afterwards, and Red carries the stopped VM 112 `hermes-01` beside CT 842. Grey went from 39.2 to 27.0 GiB in use. Green is not on a UPS. [Guest Moves to Green and Red](../Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md).
- 2026-11-11: I deleted VM 103 `win11-dev` and its three volumes from Grey's `local-lvm`, which was then 48.87% used with 425,583,802 KiB available. [win11-dev Removal](../Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Removal%20-%202026-11-11.md).
- 2026-11-11: I lowered six system disks on Grey's `ssd-lvm1`, VMs 109, 200, 301, 302, 303 and 310, by 202 GiB of provisioned size in total. Afterwards `ssd-lvm1` was 12.66% used with 1,676,777,747 KiB available. [Guest Disk Shrink](../Compute/Galaxy/Documentation/Change%20Records/Guest%20Disk%20Shrink%20-%202026-11-11.md).
- 2026-11-09: I expanded VM 105 `ubuntu-dev` on Grey's NVMe-backed `local-lvm` from 230 GiB to 330 GiB. Afterward, the pool was 39.80% used with 501,078,523 KiB available. [Storage expansion](../Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20Storage%20Expansion%20-%202026-11-09.md).
- 2026-11-09: Blue moved from its ThinkCentre M910q into a ThinkCentre M920q with an i5-8500T, taking its NVMe, HDD and memory along; the M910q is kept for spare parts. Green took a second Micron 8 GB module and reports 15.46 GiB. Blue's `nic0` pin had to be pointed at the new NIC before it rejoined, and Blue now carries the offload `post-up` line. [Chassis swap and memory upgrade](Documentation/Change%20Records/Blue%20Chassis%20Swap%20and%20Green%20Memory%20Upgrade%20-%202026-11-09.md), [troubleshooting](../Compute/Galaxy/Documentation/Troubleshooting/blue-server%20Unreachable%20After%20Chassis%20Swap%20-%202026-11-09.md).
- 2026-11-04: Grey carries VM 112 `hermes-01` (2 vCPU, a fixed 4 GiB, 60 GiB on `ssd-lvm1`). Afterwards Grey had 45.67 GiB of 62.72 GiB in use with 17.0 GiB available, and `ssd-lvm1` was 14.15% used. [hermes-01 Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/hermes-01%20Provisioning%20-%202026-11-04.md).
- 2026-10-15: I turned TSO, GSO and GRO off on the onboard I219-LM `nic0` on Purple, Green and Red, through a `post-up` line in each node's network configuration that runs at every boot. [Change record](../Compute/Galaxy/Documentation/Change%20Records/nic0%20Offloads%20Disabled%20on%20Purple,%20Green%20and%20Red%20-%202026-10-15.md).

- 2026-10-14: Purple's onboard I219-LM transmit ring hung with the link still up. I recovered it with a clean physical shutdown and power-on on October 15; it booted the waiting `7.0.14-22-pve` kernel. [NIC outage and verification](../../Security/Incidents/Galaxy/Purple%20Server%20NIC%20Transmit%20Hang%20-%202026-10-14.md).

- 2026-10-11: I increased VM 401 `alpha-prod-01` on Purple from 6 GiB to 8 GiB maximum and minimum RAM for Minecraft. Six vCPUs and the 60 GiB disk remain unchanged; `app-01` remains stopped. [Memory increase and verification](../../Platforms/Minecraft/Documentation/Change%20Records/Memory%20and%20Operator%20Update%20-%202026-10-11.md).

- 2026-10-09: On Purple I stopped VM 116 `app-01`, disabled its automatic startup and increased VM 401 `alpha-prod-01` to 6 GiB maximum and minimum RAM for Minecraft. Alpha keeps six vCPUs and its 60 GiB disk. Purple had 4505 MiB available during verification. No physical hardware or storage allocation changed. [Deployment and verification](../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

- 2026-09-28: I expanded VM 105 `ubuntu-dev` on Grey's NVMe-backed `local-lvm` from 150 GiB to 230 GiB. Afterward, the pool was 32.12% used with 565,003,491 KiB available. [Storage expansion](../Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20Storage%20Expansion%20-%202026-09-28.md).

- 2026-09-24: I read memory and storage back from all five nodes. `hddpool-1` stood at 70.7% against 82.46% on 2026-09-06, and no record explains the roughly 200 GiB it gave back.
- 2026-09-23: I moved VM 103 `win11-dev` and its volumes from Green to Grey's `local-lvm`, leaving Green's pool empty. [Migration record](../Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Grey%20Migration%20-%202026-09-23.md).
- 2026-09-20: Green's first Windows install crashed and an online host memory test produced 25 failure lines. [Memory-failure record](../Compute/Galaxy/Documentation/Troubleshooting/Memory%20Test%20Failures%20on%20green-server%20-%202026-09-20.md).

## Nodes

| Node | IP | CPU | Cores / Threads | Memory | Memory used (2026-09-24) | GPU | Physical storage | Power source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| blue-server | 192.168.70.12 | Intel Core i5-8500T @ 2.10GHz | 6 / 6 | 5.63 GiB | 2.99 GiB | Intel UHD Graphics 630, integrated | 1x NVMe, 1x HDD | [UPS-02](Power.md) |
| green-server | 192.168.70.14 | Intel Core i5-8500T @ 2.10GHz | 6 / 6 | 15.46 GiB | 1.91 GiB | Intel UHD Graphics 630, integrated | 1x NVMe, 1x HDD | Not reported |
| grey-server | 192.168.70.10 | AMD Ryzen 7 3700X | 8 / 16 | 62.72 GiB | 51.61 GiB | NVIDIA GeForce GTX 1080 Ti, discrete | 1x NVMe, 1x SSD, 1x HDD | [UPS-02](Power.md) |
| purple-server | 192.168.70.11 | Intel Core i5-8500T @ 2.10GHz | 6 / 6 | 15.46 GiB | 11.68 GiB | Intel UHD Graphics 630, integrated | 1x NVMe, 1x SSD | Not reported |
| red-server | 192.168.70.13 | Intel Core i5-8500T @ 2.10GHz | 6 / 6 | 15.46 GiB | 3.29 GiB | Intel UHD Graphics 630, integrated | 1x NVMe, 1x HDD | [UPS-02](Power.md) |

Blue, Green, Purple and Red are Lenovo ThinkCentre M920q `10RRS0LN00` systems on BIOS `M1UKT45A` with an onboard Intel I219-LM (7). Blue moved into its M920q on 2026-11-09; the ThinkCentre M910q it ran on before, BIOS `M1AKT35A` with an I219-LM (2), is kept for spare parts. The Memory used column predates the move.

## Physical Storage

I verified the devices against all five nodes on 2026-08-04. The Used-by column follows the guest placement of 2026-09-24.

| Node | Device | Type | Model | Size | Used by |
| --- | --- | --- | --- | --- | --- |
| blue-server | /dev/nvme0n1 | NVMe | SAMSUNG MZVLW256HEHP-000L7 | 238.47 GiB | Proxmox boot, root, swap, `local-lvm`, and CTs 100, 104, 107 and 108 |
| blue-server | /dev/sda | HDD | WDC WD5000LPVX-08V0TT5 | 465.76 GiB | Unused; empty GPT, no filesystem or LVM; passed its extended SMART test |
| green-server | /dev/nvme0n1 | NVMe | SAMSUNG MZVLB256HAHQ-000L7 | 238.47 GiB | Proxmox boot and `local-lvm`: VMs 200 and 301 |
| green-server | /dev/sda | HDD | HITACHI HTS723232A7A364 | 298.09 GiB | Blank; extended test stopped with a read failure and two pending sectors; do not use |
| grey-server | /dev/nvme0n1 | NVMe | CT1000P310SSD8 | 931.51 GiB | Proxmox boot and `local-lvm`: VM 105 and CT 110's rootfs |
| grey-server | /dev/sda | SSD | CT2000BX500SSD1 | 1.82 TiB | `ssd-lvm1` LVM-thin: empty since 2026-12-15 |
| grey-server | /dev/sdb | HDD | TOSHIBA_DT01ACA200 | 1.82 TiB | `hddpool-1` ZFS: CT 110's `/data` |
| purple-server | /dev/nvme0n1 | NVMe | THNSF5256GPUK TOSHIBA | 238.47 GiB | Proxmox boot and `local-lvm`: VMs 116, 121 and 401 |
| purple-server | /dev/sda | SSD | Samsung SSD 850 EVO 250GB | 232.89 GiB | `ssd-lvm2` LVM-thin, restricted to Purple; empty |
| red-server | /dev/nvme0n1 | NVMe | SAMSUNG MZVLB256HAHQ-000L7 | 238.47 GiB | Proxmox boot and `local-lvm`: CTs 106 and 108 and CT 842's rootfs |
| red-server | /dev/sda | HDD | ST1000LM035-1RK172 | 931.51 GiB | CT 842 `/data` through a host ext4 bind mount |

Purple's boot device changed on 2026-07-25. The Samsung MZVLB256HAHQ-000L7 that shipped in it wore out at 169% of rated endurance, so I cloned it onto the Toshiba THNSF5256GPUK listed above and added the 850 EVO on the SATA port at the same time. On 2026-07-28 I configured the 850 EVO as `ssd-lvm2`, restricted the pool to Purple, and moved Kasm VM 122 onto it. The pool returned to 0.00 percent after I destroyed VM 122 and all of its volumes on 2026-08-19. Both drives and the retired Samsung are in the [drive inventory](Components/Drives/README.md); the swap is written up in [Purple Boot NVMe Replacement](../Compute/Galaxy/Documentation/Change%20Records/Purple%20Boot%20NVMe%20Replacement%20-%202026-07-25.md).

I added Blue's WDC HDD before the 2026-07-30 shutdown. It retained an older Proxmox VG named `pve`, which collided with Blue's live NVMe VG at the next boot. I verified the NVMe held the mounted root and all three guest volumes, then wiped the WDC partition table and signatures after confirming its old layout wasn't needed. The [duplicate VG troubleshooting record](../Compute/Galaxy/Documentation/Troubleshooting/Duplicate%20pve%20Volume%20Group%20on%20blue-server%20-%202026-07-30.md) records the repair.

That WDC disk then passed a full extended SMART read on 2026-07-31 at 23,215 power-on hours with zero reallocated, pending, offline-uncorrectable, and CRC-error sectors. It now carries an empty GPT written by a Proxmox `diskinit` task at 09:10 EDT the same day, so `wipefs` reports a `gpt` label where the 00:00 wipe had left none. It holds no partition, filesystem, or LVM PV.

I added Green's Hitachi HDD during the five-node expansion. Its extended SMART test stopped at 60 percent with a read failure at LBA `246502720`, and `Current_Pending_Sector` increased from one to two while reallocated and offline-uncorrectable counts stayed at zero. The top-level assessment still said `PASSED`, so I classified the disk from the completed self-test. I retained the full sanitized result before removing its unused partition metadata. The disk remains installed only as failed hardware and has no Proxmox storage, LVM, ZFS, swap, filesystem, mount, partition-table type, or `fstab` reference.

## Cluster Storage

**`pvesm status` answers for the node you ask.** Three of these storages are restricted to one node, so each reads `active` on its own node and `disabled` everywhere else. No `disable` flag is set on anything in `/etc/pve/storage.cfg`. Reading one node's output as the cluster's answer is how `ssd-lvm2` came to be recorded as disabled with no cause; it was never disabled. The table below reads each node's own storage.

From `pvesh get /nodes/<node>/storage` on 2026-09-24:

| Node | Storage | Type | Total | Used | Used % |
| --- | --- | --- | ---: | ---: | ---: |
| grey-server | `hddpool-1` | zfspool | 1,798.5 GiB | 1,271.8 GiB | 70.7% |
| grey-server | `ssd-lvm1` | lvmthin | 1,830.9 GiB | 0.0 GiB | 0.00%, read 2026-12-15 after VMs 302 and 303 were destroyed |
| grey-server | `local-lvm` | lvmthin | 793.8 GiB | 240.7 GiB | 30.3% |
| grey-server | `local` | dir | 93.9 GiB | 46.4 GiB | 49.4% |
| purple-server | `local-lvm` | lvmthin | 140.9 GiB | 40.0 GiB | 28.4% |
| purple-server | `ssd-lvm2` | lvmthin | 228.1 GiB | 0.0 GiB | 0.0% |
| purple-server | `local` | dir | 67.6 GiB | 8.3 GiB | 12.3% |
| blue-server | `local-lvm` | lvmthin | 141.2 GiB | 55.0 GiB | 39.0% |
| blue-server | `local` | dir | 67.7 GiB | 8.4 GiB | 12.4% |
| red-server | `local-lvm` | lvmthin | 141.2 GiB | 93.8 GiB | 66.39%, read 2026-12-15 after VM 109 moved there |
| red-server | `local` | dir | 67.7 GiB | 8.5 GiB | 12.6% |
| green-server | `local-lvm` | lvmthin | 141.2 GiB | 0.0 GiB | 0.0% |
| green-server | `local` | dir | 67.7 GiB | 23.5 GiB | 34.7% |
| all five | `jedi-backups` | cifs | 3,726 GiB | 1,749 GiB | 46.93%, read 2026-12-15 after the backups were deleted; the rest is Jedi PC's own data |

`ssd-lvm2` is restricted to Purple by `nodes purple-server`, and `ssd-lvm1` and `hddpool-1` live on Grey. `local` and `local-lvm` are per-node storages. Purple's thin volumes are provisioned at 154.01 GiB against the 140.87 GiB pool, as I recorded when `alpha-prod-01` moved there on 2026-09-12, so a new allocation on Purple needs a capacity check first. [alpha-prod-01 Purple Migration](../Compute/Galaxy/Documentation/Change%20Records/alpha-prod-01%20Purple%20Migration%20-%202026-09-12.md).

`hddpool-1` read 80.08% on 2026-08-09 and 82.46% on 2026-09-06, which was Immich growth on `docker-main`'s `/data` mount. The drop to 70.7% by 2026-09-24 has no record.

`ssd-lvm2` has been empty since I destroyed Kasm VM 122 on 2026-08-19. The [purple 850 EVO SMART baseline](../../Archive/Platforms/Kasm%20Workspaces/Evidence/Kasm%20Session%20Isolation%20-%202026-07-28/Logs/Purple%20850%20EVO%20SMART%20Baseline.md) remains the retained health record for the underlying disk.

## Memory Modules

On 2026-09-27 I checked `lscpu`, SMBIOS memory-device entries through `dmidecode -t 17`, and physical disks through `lsblk` over SSH on all five nodes. All five reads completed successfully. The CPUs and disk models matched the tables above. I recorded the installed capacities below; drive capacities use nominal decimal GB/TB, while the physical-storage table uses GiB/TiB. I did not retain a separate terminal transcript for this inventory read.

| Node | Installed RAM | RAM sticks | Physical drives, nominal capacity |
| --- | ---: | --- | --- |
| blue-server | 6 GB | 2 sticks: 2 GB + 4 GB DDR4 | 256 GB NVMe SSD + 500 GB SATA HDD |
| green-server | 16 GB | 2 sticks: Micron `8ATF1G64HZ-2G6E1` 8 GB each, DDR4, configured at 2666 MT/s | 256 GB NVMe SSD + 320 GB SATA HDD |
| grey-server | 64 GB | 4 sticks: 16 GB each, DDR4 `F4-3600C18-16GVK`, configured at 3200 MT/s | 1 TB NVMe SSD + 2 TB SATA SSD + 2 TB SATA HDD |
| purple-server | 16 GB | 2 sticks: Micron `8ATF1G64HZ-2G6E1` 8 GB + SK Hynix `HMA81GS6AFR8N-UH` 8 GB DDR4, configured at 2400 MT/s | 256 GB NVMe SSD + 250 GB SATA SSD |
| red-server | 16 GB | 2 sticks: Micron `8ATF1G64HZ-2G6E1` 8 GB each, DDR4, configured at 2666 MT/s | 256 GB NVMe SSD + 1 TB SATA HDD |

This read confirmed installed hardware, not drive or memory health. Green's failed 320 GB HDD remains unresolved. Its RAM errors were isolated to the removed SK Hynix module on 2026-10-28.

![Two SK hynix SO-DIMM memory modules photographed on 2026-04-13](Images/SO-DIMM%20Pair%20-%202026-04-13.jpg)

The photo dates from 2026-04-13, before the 2026-07-31 module swap, and shows two SK hynix SO-DIMM modules. It does not show the current slot layout; the table below does.

| Node | Slot 1 | Slot 2 | Installed | Usable memory |
| --- | --- | --- | ---: | ---: |
| blue-server | Samsung `M471A5644EB0-CPB`, 2 GB DDR4-2133 | SK Hynix `HMA851S6AFR6N-UH`, 4 GB DDR4-2400 at 2133 MT/s | 6 GB | 5.63 GiB |
| green-server | Micron `8ATF1G64HZ-2G6E1`, 8 GB DDR4-2667 | Micron `8ATF1G64HZ-2G6E1`, 8 GB DDR4-2667 | 16 GB | 15.46 GiB |

I moved Blue's former 8 GB module to Green and installed the 2 GB module in Blue on 2026-07-31. On 2026-11-09 both of Blue's modules moved with it into the M920q, which reports them as 5.63 GiB usable, and Green took a second Micron `8ATF1G64HZ-2G6E1` in `ChannelB-DIMM0`. The live SMBIOS and Proxmox memory readbacks produced the values above.

On 2026-09-27 I verified the Micron module in `ChannelA-DIMM0` and SK Hynix in `ChannelB-DIMM0`, both single-rank at 2666 MT/s and 1.2 V. A new locked 8 GiB test failed six seconds after launch. Neither module nor slot is isolated as the cause; Green remains empty. BIOS is `M1UKT45A` dated 2019-07-11. The [diagnosis and physical isolation plan](../Compute/Galaxy/Documentation/Troubleshooting/Memory%20Test%20Failures%20on%20green-server%20-%202026-09-20.md#component-diagnosis-on-2026-09-27) holds the evidence.

On 2026-10-28 I tested each module alone. The SK Hynix `HMA81GS6CJR8N-VK`, the module moved from Blue on 2026-07-31, logged 25 failures in 45 seconds in `ChannelB-DIMM0` and 20 in 36 seconds in `ChannelA-DIMM0`, with the same bit-flip signature. The Micron ran 20 minutes in `ChannelB-DIMM0` with none. The SK Hynix is defective and out of the node. On 2026-10-29 `dmidecode` read the Micron alone in `ChannelA-DIMM0` at 2666 MT/s, with `ChannelB-DIMM0` empty, and Proxmox reported 7,778 MiB. The [single-module tests](../Compute/Galaxy/Documentation/Troubleshooting/Memory%20Test%20Failures%20on%20green-server%20-%202026-09-20.md#sk-hynix-alone-in-channelb-dimm0) hold the readback.

## Superseded Snapshots

- [Nodes Post-Green Expansion - 2026-07-31](../../Archive/Operations/Inventory/Galaxy/Snapshots/Nodes%20Post-Green%20Expansion%20-%202026-07-31.md), the five-node state this record was updated from
- [Nodes Post-Blue SATA Wipe - 2026-07-31](../../Archive/Operations/Inventory/Galaxy/Snapshots/Nodes%20Post-Blue%20SATA%20Wipe%20-%202026-07-31.md), the earlier four-node state before Green joined
- [Nodes Post-Kasm Build-Out - 2026-07-28](../../Archive/Operations/Inventory/Galaxy/Snapshots/Nodes%20Post-Kasm%20Build-Out%20-%202026-07-28.md), [Nodes - 2026-07-28](../../Archive/Operations/Inventory/Galaxy/Snapshots/Nodes%20-%202026-07-28.md), and [Nodes - 2026-07-27](../../Archive/Operations/Inventory/Galaxy/Snapshots/Nodes%20-%202026-07-27.md)
