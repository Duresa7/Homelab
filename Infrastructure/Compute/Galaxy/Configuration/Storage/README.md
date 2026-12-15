# Galaxy Storage Configuration

**Created:** 2026-07-09  
**Last updated:** 2026-12-15

This directory records Galaxy-owned storage pools and the change records that established them.

## `ssd-lvm2`

| Setting | Value |
| --- | --- |
| Node | `purple-server` only |
| Device | `/dev/sda`, Samsung SSD 850 EVO 250GB |
| Proxmox type | LVM-thin |
| Volume group / thin pool | `ssd-lvm2` / `ssd-lvm2` |
| Content | VM images and LXC root directories |
| Capacity | 239,185,920 KiB |
| Current allocation | 0.00 percent after VM 122 retirement |
| Current workload | None |

I created the pool on 2026-07-28 with `pvesh create /nodes/purple-server/disks/lvmthin` and restricted the storage entry to Purple. The boot NVMe remains separate. The first workload was Kasm VM 122, which I destroyed with all of its volumes on 2026-08-19. `pvesm status` then reported the pool at 0.00 percent used. The drive reported SMART `PASSED`, normalized wear 15, and zero reallocated, CRC, or uncorrectable errors after the original migration. The [node record's Cluster Storage section](../../../../Hardware/Nodes.md#cluster-storage) explains why node-restricted storage reads `disabled` when `pvesm status` is run on a different node and holds the current Purple result.

The exact Proxmox storage stanza is in [ssd-lvm2.storage.cfg](ssd-lvm2.storage.cfg). The implementation and stop conditions are in [Kasm Session Isolation](../../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Session%20Isolation%20-%202026-07-28.md). The full unchanged [SMART capture](../../../../Hardware/Components/Drives/SSD/smartctl-a_Samsung-850EVO-250GB_252T_2026-07-28.txt) is stored with the drive inventory.

## `jedi-backups`

| Setting | Value |
| --- | --- |
| Nodes | All five |
| Target | `//192.168.50.241/ProxmoxBackups`, which is `F:\Proxmox Backups` on Jedi PC's 4 TB WD Red Plus |
| Proxmox type | CIFS, SMB 3.0 |
| Content | Backups only |
| Retention | `prune-backups keep-all=1`, so Proxmox never deletes a backup on its own |
| Login | My Windows login, a Microsoft account. The password is in `/etc/pve/priv/storage/jedi-backups.pw`, and the username is withheld from the [stanza](jedi-backups.storage.cfg) |

I added it on 2026-12-15 to hold the backups taken before `grey-server` leaves Proxmox. It depends on Jedi PC being on and awake, on the Windows Firewall rule `SMB from Proxmox nodes` and on the UniFi policy `Allow Proxmox Nodes to Jedi PC SMB`. When Jedi PC is off, every node reports the storage as inactive. It holds no backups: the ones taken on 2026-12-15 were deleted the same day when I called off Grey's move, and I kept the storage for future backups. The setup, a restore test, the backups and their deletion are in [Pre-Migration Backups to Jedi PC](../../Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md).

