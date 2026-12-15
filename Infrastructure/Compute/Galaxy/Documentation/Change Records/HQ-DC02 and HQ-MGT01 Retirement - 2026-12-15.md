# HQ-DC02 and HQ-MGT01 Retirement - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Complete

I destroyed VM 302 `HQ-DC02` and VM 303 `HQ-MGT01` on `grey-server`, the last guests on Grey's `ssd-lvm1` before Grey leaves Proxmox ([plan](../Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md)). Both were stopped and both have a Proxmox backup on `jedi-backups`. Windows Admin Center and the Azure Arc agent ran only on `HQ-MGT01`, so they are retired with it. `HQ-DC01` on Green is now the forest's only domain controller. I left the Active Directory side alone, as I decided on 2026-12-14: `HQ-DC02` was not demoted, so the directory still holds its objects.

## Backups

Later on 2026-12-15 I deleted both archives, with the rest of the Grey migration backups ([Pre-Migration Backups to Jedi PC](Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled)). The figures below describe them as they were.

At 6:59 AM EST I backed up the stopped `HQ-DC02` in stop mode with zstd. The job took 4 minutes 10 seconds, and `vzdump-qemu-302-2026_12_15-06_59_20.vma.zst` is 16,227,201,518 bytes. `HQ-MGT01` was backed up at 12:14 AM, and a test restore of that archive to VM 9303 succeeded before I destroyed the copy ([Pre-Migration Backups to Jedi PC](Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#restore-test)).

Before deleting either VM I read both archives end to end. `zstd -t` passed on each, and `vma config` on the first 64 MiB of each returned the matching VM: `name: HQ-DC02` with a 48G `scsi0`, and `name: HQ-MGT01` with a 64G `scsi0`.

## Deletion

At 7:08:18 and 7:08:20 AM I ran `qm destroy --purge --destroy-unreferenced-disks 1` on 302 and 303, after a check that each VMID still carried the expected name. `qm list` on Grey then showed only VM 105 `ubuntu-dev`, `lvs` showed no `vm-302` or `vm-303` volume, and `ssd-lvm1` read 0.00% used.

## What pointed at them

| Where | Change and readback |
|---|---|
| ssh-access app | `hosts.remove` returned `removed: true` for `HQ-DC02` and `HQ-MGT01`, and `hosts.find` then returned nothing for either. I rewrote the gitignored `Operations/Inventory/SSH Access.md` from `exports.markdown`. |
| UniFi DNS | I deleted `hq-mgt01.ad.alphasecunited.com`. Its ID was `e17868bf-dbbd-4fde-8dc8-6354d952136c`, not the `7c12e005-...` the DNS page carried, which returned 404. The delete reported the connector's body error, and a read of all records then showed 23, without it. |
| UniFi firewall, deleted | `Allow Secure Client to WAC HTTPS` (`051bdc7b-269f-410b-ace6-185d1a1b92c5`), `Allow WAC to Secure Client WinRM` (`1adf7619-4c4a-42d6-b580-78c40c7d4f88`) and `Allow Action1 Deployer to Secure Client` (`75452f5b-e3c7-453d-a5e2-2a37302086a8`) each reported the body error, and none of the three was in the list read afterwards. |
| UniFi firewall, edited | `Allow Trusted to Identity RDP` and `Allow docker-blue to Identity SSH and RDP` lost `192.168.65.11`, `192.168.65.12` and `192.168.65.20` (`HQ-WS001`, destroyed 2026-12-14) and now name only `192.168.65.10`. |
| UniFi Network List | `AG-Domain-Controllers` now holds only `192.168.65.10`. |
| UniFi totals | 61 user-defined policies, all enabled, 55 allows and six blocks. No policy names `.11`, `.12` or `.20` any longer. |
| Wazuh | `agent_control -l` on `security-01` listed 18 agents and none for either guest, so nothing to remove. |

## Not changed

- **DHCP DNS on Secure and Secure Client.** Secure (VLAN 50) still hands out `192.168.65.10`, `192.168.65.11` and `192.168.50.1`, and Secure Client (VLAN 60) `192.168.65.10` and `192.168.65.11`. A Network API `PUT` that dropped `.11` from each was refused with HTTP 400, and a readback showed both unchanged. Clients fall through to the next server, but each lookup that reaches `.11` waits for a timeout first.
- **Active Directory.** `HQ-DC02` was never demoted, so its computer object, its NTDS settings and its DNS records (SRV, NS and A) are still in `ad.alphasecunited.com`. `HQ-MGT01`'s computer object is there too.
- **Cloud records.** The Azure Arc resource for `HQ-MGT01`, its Action1 endpoint, and the Entra Cloud Sync agent registration (version 1.1.2334.0, on `HQ-MGT01` since 2026-09-10) are records in those services. Directory sync to Microsoft 365 had already stopped while `HQ-MGT01` was off.
- **Diagrams.** The generator specs under `Assets/Diagrams/Generator/specs/` still draw the guests destroyed on 2026-12-14 and 2026-12-15.

## Records updated

- [VMs](../../../../../Operations/Inventory/Galaxy/VMs.md), with the detail blocks moved to [Retired Guests - 2026-12-15](../../../../../Archive/Operations/Inventory/Galaxy/Retired%20Guests%20-%202026-12-15.md); [Services](../../../../../Operations/Inventory/Galaxy/Services.md), [Nodes](../../../../Hardware/Nodes.md), [Cluster Architecture](../Architecture/Cluster%20Architecture.md) and the [Galaxy README](../../README.md)
- UniFi: [firewall policies](../../../../Network/UniFi/Configuration/firewall.md), [Network Lists](../../../../Network/UniFi/Configuration/objects.md), [local DNS](../../../../Network/UniFi/Configuration/local-dns.md) and [networks](../../../../Network/UniFi/Configuration/network-vlan.md)
- [Active Directory](../../../../../Platforms/Active%20Directory/README.md) and [Action1](../../../../../Platforms/Action1/README.md); Windows Admin Center and Azure Arc moved to [Archive](../../../../../Archive/README.md)

## Open items

- I still need to take `192.168.65.11` out of DHCP DNS on Secure and Secure Client in the UniFi interface.
