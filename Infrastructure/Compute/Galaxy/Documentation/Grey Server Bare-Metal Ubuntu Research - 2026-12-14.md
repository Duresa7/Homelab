# Grey Server Bare-Metal Ubuntu Research

**Created:** 2026-12-14  
**Last updated:** 2026-12-15

**Research date:** 2026-12-14  
**Platform observed:** Proxmox VE 9.2 on `grey-server`, NVIDIA driver 580.159.03  
**Status:** Cancelled on 2026-12-15, before install day. Grey stays a Proxmox node running `ubuntu-dev` (VM 105) and `docker-main` (CT 110); nothing on Grey itself changed. The clean-up done along the way stands. On 2026-12-14 I destroyed the four guests marked below ([Guest Retirements](Change%20Records/Guest%20Retirements%20-%202026-12-14.md)) and retired Sure, Ollama, Open WebUI, Docusaurus and MeshCentral ([App Retirements](../../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md)); that evening I moved BookOrbit, Forgejo, CLI Proxy API and Dockhand to `docker-blue` on Red and deleted App Portal ([move](Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md)). On 2026-12-15 I set up the backup path, backed up `HQ-MGT01`, `ubuntu-dev`, `docker-main` and `splunk-siem`, copied my `ubuntu-dev` home folders as plain files, moved `splunk-siem` to Red shut down and deleted the three templates ([Pre-Migration Backups to Jedi PC](Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md)). Later that morning I backed up `HQ-DC02` and destroyed it and `HQ-MGT01` ([retirement](Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md)), so Grey runs only `ubuntu-dev` and `docker-main`. The install-day kit and the staged shutdown script were deleted unused ([backup record](Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled)).

## Goal

I want `grey-server` to stop being a Proxmox node and become what VM 105 `ubuntu-dev` is today: a standalone Ubuntu workstation on the bare hardware. The apps in LXC 110 `docker-main` keep running, but in Docker directly on the new Ubuntu install. Since 2026-12-14 that means Immich alone, with cAdvisor and the Hawser agent Dockhand reaches it through; the other apps moved to `docker-blue` on Red, which the migration does not touch. Before anything gets wiped, everything worth keeping has to be protected somewhere outside Grey.

## Scope and evidence boundary

Between about 1:45 PM and 2:30 PM EST on 2026-12-14 I ran read-only checks over SSH on `grey-server`, `red-server`, `splunk-siem` and Jedi PC: `qm list`, `pct list`, `pvesm status`, `lsblk`, `zpool list`, `zfs list`, `lvs`, `smartctl -H -A`, `du`, `df`, `nvidia-smi`, and on Jedi PC `Get-Volume`, `Get-Disk` and `Get-StorageReliabilityCounter`. I changed nothing. I kept no transcript; the figures below are copied from that output.

## What Grey holds today

| Drive | Model | Size | Holds | Health |
|---|---|---|---|---|
| `nvme0n1` | Crucial CT1000P310SSD8 | 931.5 GiB | Proxmox root (96 GiB), swap, and `local-lvm` at 35.88%: VM 105 `ubuntu-dev` (330G, 172G used inside), CT 110 rootfs (100G, 52G used inside), VM 114 `docker-admin` (100G, 6.78%), VM 102 `kali-pen` (100G, 0.00%) | 4% used, 0 media errors |
| `sda` | Crucial CT2000BX500SSD1 | 1.82 TiB | `ssd-lvm1` at 9.28% with 1,741,667,932 KiB free: VM 109 `splunk-siem` (100G, 78.04%), VM 302 `HQ-DC02`, VM 303 `HQ-MGT01`, VM 310 `HQ-WS001`, templates 101, 300 and 9000 | 97% life remaining, 11,463 hours |
| `sdb` | Toshiba DT01ACA200 | 1.82 TiB | `hddpool-1` ZFS, 77% of the pool allocated: CT 110's `/data` | 49,268 hours, 0 reallocated, 0 pending, 0 offline-uncorrectable |

CT 110's `/data` is 1.41T with a ZFS compression ratio of 1.00x. `du` puts 1.5T of it in `immich/library` and 1.6G in `booklore`. Almost all of the "2 TB" I think of as Docker-main is the Immich library, and **Immich is the only copy of those photos.** It sits on one hard drive with about 5.6 years of power-on time and no backup.

Grey also carries the UPS-02 USB cable (`upsc` server active, read by PeaNUT and the NUT exporter at `192.168.70.10:3493`), the GTX 1080 Ti that Immich uses (Ollama used it too until I retired it on 2026-12-14), a 2.5 Gbps link on `enp42s0`, and one of Galaxy's five Corosync votes.

Installing Ubuntu only needs the NVMe. The SSD and the hard drive can stay as they are, and Ubuntu can import `hddpool-1` with `zfsutils-linux`.

## Backup target

Jedi PC's F: drive, labelled `NAS Drive`, is the 4 TB WD Red Plus (WDC WD40EFPX-68C6CN0) that held Immich until the [2026-05-28 storage migration](../../../../Platforms/Immich/Documentation/Change%20Records/Storage%20Migration%20from%20WD%20Red%20Plus%20to%20Toshiba%20-%202026-05-28.md). Windows reads it as NTFS, 4,000,769,372,160 bytes in size, with 2,090,366,279,680 bytes free, health `Healthy`, 8,775 power-on hours and 0 uncorrected read errors. It already holds my other backups (`App Configurations`, `C`, `D`, `Dev Drive`, `Onedrive`, `Unifi backup`, `Backup Index.md`), and those stay. The new copies go in new folders beside them.

Proxmox can write its own backups to a Windows share through an SMB/CIFS storage with content type `backup`. A backup made that way restores onto any Galaxy node from the same storage, so each guest below can be brought back on Proxmox if I want it again.

Where each app keeps its data decides what a restore brings back. Read from `docker inspect` on `docker-main`:

| Data | Location |
|---|---|
| Immich photos and videos | `/data/immich/library` on the photo drive |
| Immich database: albums, people, faces, favourites, descriptions | `/data/immich/postgres` on the photo drive, plus a nightly dump at 2:00 AM in `/data/immich/library/backups` (about 85 MB, five kept) |
| Immich's Compose file and `.env`, cAdvisor and the Hawser agent | `/opt/docker` on the system disk |
| The Immich model cache | A Docker volume under `/var/lib/docker/volumes` on the system disk |

Until 2026-12-14 the table also held BookOrbit's books on the photo drive and Forgejo, BookOrbit's database, CLI Proxy API, Dockhand and App Portal under `/opt/docker`. They now live on `docker-blue`, or are deleted in App Portal's case, so this backup no longer carries them. The BookLore leftovers under `/data/booklore` stay on the photo drive.

A backup of `docker-main` without `/data` would bring Immich's containers back without its albums and photos. So I will back `docker-main` up whole, `/data` included, as one Proxmox backup in stop mode, with the apps down for its duration so every database is copied at rest. A restore of that one file onto any node with about 1.6 TB of free storage brings everything back as it was. That node also needs an NVIDIA card for the seven `dev` lines in CT 110's config; without one, I remove those lines and Immich's machine learning and transcoding run on the CPU. This replaces a separate plain-file copy of the photos, which would no longer fit beside it.

| Item | Form | Measured | Estimated on F: |
|---|---|---|---|
| `docker-main` with `/data` | Proxmox backup, stop mode | 28G system disk since the 2026-12-14 move, plus 1.41T of `/data` | 1.57 to 1.59 TB |
| `ubuntu-dev` | Proxmox backup | 172G used | 110 to 150 GB |
| `splunk-siem` before trimming | Proxmox backup | 70G used | 40 to 55 GB |
| `HQ-DC02` and `HQ-MGT01` | Proxmox backup | about 47G used together | 25 to 35 GB |
| **Total** | | | **about 1.75 to 1.83 TB of 2.09 TB free** |

The backup sizes are estimates until the first run. Photos and videos do not compress, which is why `/data` counts at its full size.

The `docker-main` backup is limited by the hard drive's read speed. I expect it to take 3 to 5 hours, with every `docker-main` app down and Jedi PC on and awake throughout, so it is an overnight job.

## Where Grey's other guests go

I decided these on 2026-12-14.

| Guest | Decision |
|---|---|
| VM 102 `kali-pen` | Deleted 2026-12-14 |
| VM 310 `HQ-WS001` | Deleted 2026-12-14 |
| VM 114 `docker-admin` | Deleted 2026-12-14. It had no workload, and the new Grey runs Docker directly |
| VM 112 `hermes-01` (on Red) | Deleted 2026-12-14, retiring Hermes Agent |
| VM 302 `HQ-DC02` | Full Proxmox backup to F:, then delete |
| VM 303 `HQ-MGT01` | Full Proxmox backup to F:, then delete |
| VM 109 `splunk-siem` | Full Proxmox backup to F:, then trim its indexes, then move to Red's `local-lvm` |
| Templates 101, 300 and 9000 | Move to Purple's empty `ssd-lvm2` |

Capacity on the other nodes at the time of the check:

| Node | Memory free | `local-lvm` free | Other |
|---|---|---|---|
| blue-server | 2.8 GiB | 87.9 GiB | 465.76 GiB HDD unused |
| green-server | 2.7 GiB | 88.5 GiB | |
| red-server | 11.8 GiB | 71.8 GiB | 1 TB HDD at `/mnt/bindmounts/media-01-hdd` with 249G free |
| purple-server | 3.1 GiB | 98.9 GiB | `ssd-lvm2` empty, 228.1 GiB |

Splunk needs a fixed 8 GiB, so Red is the only node that can run it. Its root filesystem reads 70G used of 92G, 43G of that in `/opt/splunk/var/lib/splunk`. Deleting `hermes-01` returned only about 5.5 GiB to Red's pool, because its 60G disk read 9.20% used; Red's `local-lvm` read 45.27% afterwards. Moving Splunk as it stands would take Red's thin pool to about 95%, and a full thin pool stops every guest on the node. I chose to back Splunk up first, then cut its retention until the indexes are about 15G, which puts the disk near 42G and Red's pool near 75%. On 2026-12-14 I grew `docker-blue` to 30G and trimmed it, which took the pool to 40.16% even with the moved apps on it, so a 42G Splunk would land it near 70%. The moved apps added about 0.5 GiB of memory use on Red.

`HQ-DC02` has been shut down since 1:01 PM on 2026-11-11. A domain controller restored after the tombstone lifetime can't replicate with the domain again. I haven't read this forest's value. At the 180-day default, the backup stays usable as a domain controller until about 2027-05-10, and after that the way back is a new DC built from template 300. Because I am keeping a restorable backup, I am not demoting it first, so `HQ-DC01` will keep reporting replication failures to it until I run a metadata cleanup.

## Order of work

1. **Backup path.** Share a folder on F: from Jedi PC. As built on 2026-12-15 it runs under my own Microsoft account rather than a dedicated local account ([backup record](Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md)). Add a UniFi policy for TCP 445 from `AG-Proxmox-Nodes` to `192.168.50.241`; no policy today lets `AlphaSec-Mgmt` reach `AlphaSec-Admin`. Add the share to Proxmox as CIFS storage with content `backup`, then back up `HQ-MGT01` and test-restore it to a spare VMID, to prove a restore works before relying on one. Done 2026-12-15, with two departures: the share logs in as my own Microsoft-account login (`dures`) rather than a dedicated local account, and Jedi PC's Windows Firewall needed its own rule for TCP 445, because the built-in SMB rule covered only the Public profile.
2. **Backups.** Back up `docker-main` whole, `/data` included, in stop mode overnight, then check the archive's size and list its contents. Back up `ubuntu-dev`, `splunk-siem`, `HQ-DC02` and `HQ-MGT01`.
3. **Clear Grey.** `kali-pen`, `HQ-WS001`, `hermes-01` and `docker-admin` went on 2026-12-14. Delete `HQ-DC02` and `HQ-MGT01` once their backups are verified. Trim Splunk and move it to Red. Move the three templates to Purple's `ssd-lvm2`. On 2026-12-15 Splunk went to Red and is shut down there, and I deleted the templates instead of moving them.
4. **Leave the cluster.** Shut Grey down and remove it with `pvecm delnode grey-server` from another node, taking Galaxy from five votes to four (quorum three). Remove `ssd-lvm1` and `hddpool-1` from `/etc/pve/storage.cfg`.
5. **Install day, run from Jedi PC,** since this session runs on `ubuntu-dev`. Unplug Grey's SATA hard drive and SATA SSD, install Ubuntu on the NVMe, then plug them back in.
6. **Build.** Apply the [Linux Host Baseline Standard](../../../../Security/Hardening/Linux-Host-Baseline-Standard.md), the NVIDIA driver and container toolkit, `zfsutils-linux` and an import of `hddpool-1`, Docker with the `docker-main` Compose projects pointed at the imported library, `ubuntu-dev`'s tools and home folder, NUT for UPS-02, Tailscale, the Wazuh agent, node_exporter and Samba.
7. **Verify, then clean up.** Check every app and the Immich timeline, faces and video playback before deleting anything else. Update the inventories, `Nodes.md`, the diagrams and the `ssh-access` app in the same task.

## Open questions before starting

- **Networking.** Today the Proxmox host is on MGMT-A at `192.168.70.10`, `docker-main` on VLAN 40 at `192.168.40.35`, and `ubuntu-dev` on Secure at `192.168.50.179`. One bare-metal host has to choose: a tagged VLAN 40 interface that keeps `192.168.40.35` for the apps, or one address with Nginx Proxy Manager, DNS records and firewall policies repointed.
- **GPU driver.** NVIDIA announced that the 580 branch is the last to support Pascal cards like the GTX 1080 Ti. The new install has to stay on 580; I will confirm Ubuntu's package before install day.
- **The 2 TB SSD.** After the move it holds nothing I need. It could become the Immich drive, which would retire the 5.6-year-old Toshiba, or stay as working space.
- **The backup rule.** `AGENTS.md` says I keep no backups. These backups are a deliberate exception that I want to keep so the guests can be restored on Proxmox, so that rule needs an update when this work starts. Each backup is a one-time copy unless I repeat it.
- **Room to grow.** `hddpool-1` is at 77% and the photo library keeps growing. After the backups, F: would have roughly 0.25 to 0.33 TB left, enough for this migration but not for years of growth. Measured on 2026-12-15: F: read 410 GiB free after the `docker-main`, `ubuntu-dev` and `HQ-MGT01` backups, before the 10.8 GB `splunk-siem` backup.
- **Records this makes moot.** The open `proxmox-default-headers` item from the [2026-11-06 update](Change%20Records/PVE%209.2.26%20Update%20and%20Node%20Reboots%20-%202026-11-06.md#open-items) and the question of whether `HQ-DC02` runs permanently both close when this is done.
