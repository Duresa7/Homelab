# Pre-Migration Backups to Jedi PC - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Complete

Before `grey-server` stops being a Proxmox node ([plan](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md)), everything on it worth keeping has to exist somewhere else. Overnight I made Jedi PC's F: drive a Proxmox backup target and proved a restore from it. I then backed up `HQ-MGT01`, `ubuntu-dev` and `docker-main`, the last with Immich's whole photo library, and copied my `ubuntu-dev` home folders to F: as plain files. In the morning I deleted Grey's three VM templates instead of moving them. Last, I trimmed `splunk-siem`, backed it up and moved it to Red, where it stays shut down. The trim and the move are recorded with Splunk: [Retention Cut, Flow Feed Removed and Enterprise Security Disabled](../../../../../Platforms/Splunk/Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md).

## Backup target

F: is the 4 TB WD Red Plus labelled `NAS Drive`. Just after midnight `Get-Volume` read it as NTFS, 3,726 GB in size, with 2,066 GB free. The folder `F:\Ubuntu-Dev Backup` already existed and was empty.

| Where | What I set |
|---|---|
| Jedi PC | New folder `F:\Proxmox Backups`, shared as `ProxmoxBackups` with Full access for `Jedi-PC\dures` and no one else. |
| Jedi PC firewall | New inbound rule `SMB from Proxmox nodes`: TCP 445, Private profile, remote addresses `192.168.70.10-192.168.70.14`. The built-in `File and Printer Sharing (SMB-In)` rule was enabled only for the Public profile, and Jedi PC's Ethernet is Private, so SMB was closed to the LAN before this. |
| UniFi | New policy `Allow Proxmox Nodes to Jedi PC SMB` (`5c620561-d2d2-4b64-a8cc-516eaec69171`): TCP IPv4 from `AlphaSec-Mgmt` / `AG-Proxmox-Nodes` to `AlphaSec-Admin` / `192.168.50.241` port 445, return traffic and logging on, index 10000. No policy let `AlphaSec-Mgmt` reach `AlphaSec-Admin` before it. The controller then listed 64 user-defined policies, all enabled. |
| Proxmox | CIFS storage `jedi-backups`: server `192.168.50.241`, share `ProxmoxBackups`, SMB 3.0, content `backup`, `prune-backups keep-all=1`, every node. The stanza is in [jedi-backups.storage.cfg](../../Configuration/Storage/jedi-backups.storage.cfg). |

`dures` is a Microsoft account (`Get-LocalUser` reads `PrincipalSource : MicrosoftAccount`), so the share logs in with that account's email and password. I chose my own login over a dedicated local account, knowing its password then sits on every node. I tested it first with a read-only `mount -t cifs` from Grey, then added the storage with `--disable 1`, wrote the password to `/etc/pve/priv/storage/jedi-backups.pw` and enabled it, so the password never appeared on a command line. The username sits in `/etc/pve/storage.cfg` and is withheld here. I shredded every temporary copy. Bash's `/dev/tcp` test from Grey and Red reached port 445, and `pvesm status` read `jedi-backups` as `active` on all five nodes.

## Restore test

At 12:14 AM I backed up VM 303 `HQ-MGT01`, which was stopped, in stop mode with zstd. The job took 5 minutes 39 seconds. 41 GiB of the 64 GiB disk was zeros, and the archive `vzdump-qemu-303-2026_12_15-00_14_10.vma.zst` came to 18,239,421,927 bytes. `qmrestore ... 9303 --storage local-lvm --unique 1` then restored all three disks, EFI, `scsi0` and TPM state, from the share in 4 minutes 43 seconds, reading 68,724,260,864 bytes. The restored config matched the original: same name, same three disks, VLAN 65. I never started VM 9303, and at 12:25:02 AM I ran `qm destroy 9303 --purge`. VM 303 was untouched and still read `stopped`.

## ubuntu-dev home folders

From 12:08:45 to 12:41:20 AM I streamed `/home/ai-agent` and `/home/dkadi` from `ubuntu-dev` through `tar` over SSH into Windows' own `tar` on Jedi PC, landing in `F:\Ubuntu-Dev Backup\home`. I left out five cache folders, about 40G: `.cache`, `.npm`, `.nuget`, `.rustup` and `.vscode-server`. F: received 780,023 files, 96,038,097,472 bytes, against 775,640 regular files at the source; Windows writes links out as separate files, so it holds more.

Windows `tar` could not write 31 entries:

- 16 symbolic links and 4 oddly named files inside four Python virtual environments under `dkadi/School`. A virtual environment rebuilds from its requirements.
- 11 hard links in `dkadi/School` whose names carry `’`, `ö` or `é`. Their targets are copies of the same PDFs under `ai-agent/Documents/School`, and those copies arrived with their names intact. Only the second copy under `dkadi` is missing.

## Overnight backups

The order was `ubuntu-dev` first, then `docker-main`. I started the chain at 12:24 AM as a `setsid nohup` script on `ubuntu-dev`. At 12:46:15 AM systemd on `ubuntu-dev` stopped the user scope the script ran under and killed it, `setsid` notwithstanding, during a second, top-up pass of the home copy that the first pass had made unnecessary. Nothing had reached Grey, so `docker-main` was still running.

At 1:25 AM I ran `fstrim -av` on `ubuntu-dev`, which trimmed 28.4 GiB on `/`, and started the chain again on Grey as a transient systemd unit, `systemd-run --unit=grey-backup-chain`, so nothing on `ubuntu-dev` could stop it. It ran `/root/grey-backup-chain.sh`, which checked for at least 1,560 GiB free on the share before starting `docker-main`, so a short share could not leave Immich down for nothing.

| Guest | Mode | Ran | Archive | Size |
|---|---|---|---|---|
| VM 105 `ubuntu-dev` | snapshot, guest kept running | 1:25:44 to 1:42:31 AM (16 m 47 s) | `vzdump-qemu-105-2026_12_15-01_25_44.vma.zst` | 105,337,071,361 bytes |
| CT 110 `docker-main`, `rootfs` and `mp0` `/data` | stop | 1:42:32 to 5:40:40 AM (3 h 58 m 8 s) | `vzdump-lxc-110-2026_12_15-01_42_32.tar.zst` | 1,559,575,772,667 bytes |

The `docker-main` log names both mount points as included, and the share read 1,863 GiB free when it started. The container was down for 14,288 seconds and came back up when the job ended. At 6:20 AM all six of its containers read `healthy` (`immich_server`, `immich_postgres`, `immich_machine_learning`, `immich_redis`, `cadvisor`, `hawser`), and `https://immich.alphasecunited.com/api/server/ping` returned 200 with `{"res":"pong"}`.

After these three backups the share read 429,645,812 KiB free, about 410 GiB. The `splunk-siem` backup below added 10.8 GB. The `docker-main` archive is a plain `tar.zst`, so it can be opened with `tar` on any Linux machine without Proxmox.

## splunk-siem moved to Red

After the Splunk trim I shut VM 109 down at 6:47 AM and backed it up in stop mode. The backup took 2 minutes, and `vzdump-qemu-109-2026_12_15-06_48_16.vma.zst` is 10,805,224,413 bytes. I destroyed the Grey copy, then ran `qmrestore` on `red-server` as VM 109 on `local-lvm`, which took 3 minutes 29 seconds. A restore skips zero blocks, which an offline `qm migrate` between thin pools might not, so the volume reads 31.37% of 100G rather than the full 100G. Red's `local-lvm` reads 66.39% afterwards. The restored config matches the saved one apart from the storage names, the EFI disk's size and `vmgenid`. The VM is stopped with `onboot` unset. Detail is in the [Splunk record](../../../../../Platforms/Splunk/Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md#move-to-red-and-shutdown).

## Templates deleted

I had planned to move templates 101 `debian13-template`, 300 `ws2025-template` and 9000 `ubuntu-cloud-template` to Purple. Instead I deleted them. Before deleting, I checked for linked clones. No guest config in the cluster named a `base-101`, `base-300` or `base-9000` disk except the template's own, `lvs` showed no volume with one as its origin, and no HA, replication or backup job named them. At 6:22:24, 6:22:27 and 6:22:29 AM I ran `qm destroy --purge` on 101, 300 and 9000; each task ended `OK`. Grey's `ssd-lvm1` then held no template volume and read 4.32% used, down from 6.93%. The open item to clean template 101's leftovers went with it.

## Install-day preparation

From 7:29:53 to 7:32:24 AM I refreshed the home copy with the same `tar` stream, limited to files changed since midnight (`--newer-mtime`), about 1.4G. Both ends of the pipe exited 0, and Windows `tar` reported no failed entries. The script stays on `ubuntu-dev` for a last pass just before shutdown; a file deleted since the first copy is still on F:.

I created `F:\Grey Install` for the install itself:

- `Install-Day Guide.md`: the steps, in order.
- `ubuntu-dev-etc.tar.gz`: all of `ubuntu-dev`'s `/etc`, SSH host keys included.
- `ubuntu-dev-system-state.txt`: manual apt packages, snaps, running and enabled services, Samba share names and the git repos with uncommitted work.
- `docker-main-opt-docker.tar.gz`: Immich's compose files and `.env`, and cAdvisor's compose file. They live on `docker-main`'s root disk on the NVMe, which the install erases.
- `shift-uids.py`: described below.
- `grey-shutdown.sh`: also staged on Grey as `/root/grey-shutdown.sh`, mode 0700, and not run yet. It shuts down CT 110, disables the `hddpool-1` storage so `pvestatd` does not import the pool again, and exports `hddpool-1`. Then it shuts down VM 105 and powers Grey off, logging each step to `F:\Proxmox Backups\grey-shutdown.log`.

What I found that changes the install:

- **Disks.** `hddpool-1`, the only live copy of the photos and the Immich database, is on the 2 TB Toshiba DT01ACA200 (`sdb`). The Crucial BX500 2 TB (`sda`) holds only the empty `ssd-lvm1`. Proxmox is on the 1 TB Crucial P310 NVMe, the install target.
- **Ownership.** `docker-main` is unprivileged, so everything it wrote on the pool is owned by UID 100000 and up on the host; `/data/immich/postgres` reads `100999:100000`. On bare metal Postgres will not start on that folder. `shift-uids.py` subtracts 100000 from any owner in the shifted range and leaves symlink targets and unshifted files alone. On a scratch tree on `ubuntu-dev` it changed 8 of 9 paths, mapped `100999` to `999`, and a second run changed nothing.
- **Paths.** Immich's library and database are both under `/data/immich` on the pool's `subvol-110-disk-0` dataset. Mounting that dataset at `/data` on the new host lets the compose file run unchanged.
- **Switch port.** Grey is on Bane Switch POE port 14, the only node port linked at 2.5 Gb/s. `Proxmox-Trunk` has no native VLAN, so the installer would get no network there. The guide moves the port to Secure (50) native with Personal-A (40) tagged once Grey is off. The new host carries `192.168.50.179` untagged and `192.168.40.35` on a VLAN 40 interface, with a source route so Immich's replies leave on VLAN 40.

## Migration cancelled

Later on 2026-12-15 I called off the bare-metal move: Grey stays a Proxmox node with `ubuntu-dev` and `docker-main` on it. Neither guest had been stopped for it. I deleted `/root/grey-shutdown.sh` from Grey without running it and removed `F:\Grey Install` from Jedi PC, so the `/etc` copy and Immich's `.env` no longer sit there. Afterwards VM 105 and CT 110 read `running` and `hddpool-1` read `ONLINE`. Bane port 14 still uses `Proxmox-Trunk`.

With the move off, I deleted every backup this record made. `pvesm free` removed the five archives with their logs and notes: CT 110, VMs 105, 109, 302 and 303, 1,710,184,691,886 bytes. `pvesm list jedi-backups` then listed nothing, and `dump` was empty. On Jedi PC I removed `F:\Ubuntu-Dev Backup\home`, leaving the `Ubuntu-Dev Backup` folder empty as it was before. F: then read 2,218,076,037,120 bytes free. I kept the `jedi-backups` storage, the `ProxmoxBackups` share and both firewall rules for future backups; the storage reads active and empty at 46.93% used, Jedi PC's other data. No copy of `HQ-DC02` or `HQ-MGT01` remains, and Immich's photos again exist only on `hddpool-1`.

## Records updated

- [Storage configuration](../../Configuration/Storage/README.md) and [jedi-backups.storage.cfg](../../Configuration/Storage/jedi-backups.storage.cfg)
- [Nodes](../../../../Hardware/Nodes.md), [VMs](../../../../../Operations/Inventory/Galaxy/VMs.md), [LXCs](../../../../../Operations/Inventory/Galaxy/LXCs.md) and [Cluster Architecture](../Architecture/Cluster%20Architecture.md)
- [Jedi PC](../../../../Hardware/Workstations/Jedi%20PC.md) and the [UniFi firewall policies](../../../../Network/UniFi/Configuration/firewall.md)
- The [UniFi port profiles](../../../../Network/UniFi/Configuration/vpn-networks-port-profiles.md), whose `Proxmox-Trunk` row still listed Secure as excluded
- The [Grey plan](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md), the [Galaxy TODO](../TODO.md), the root [TODO](../../../../../TODO.md) and [COMPLETED](../../../../../COMPLETED.md)

## Open items

- Closed later that morning: I backed up `HQ-DC02` and destroyed it and `HQ-MGT01` ([HQ-DC02 and HQ-MGT01 Retirement](HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md)).
- With every backup done and `F:\Grey Install` written, F: read 412,923,281,408 bytes free (about 385 GiB) at 7:28 AM. A second `docker-main` backup will not fit beside the first.
