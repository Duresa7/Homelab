# Retired Guests - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

These are the last detail blocks that [Galaxy VMs](../../../../Operations/Inventory/Galaxy/VMs.md) held for VM 302 `HQ-DC02` and VM 303 `HQ-MGT01` before I destroyed them on `grey-server` on 2026-12-15. Both were backed up to `jedi-backups` before I destroyed them, and I deleted those backups later the same day; see [HQ-DC02 and HQ-MGT01 Retirement](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md).

## VM 302 - HQ-DC02 (destroyed 2026-12-15)

Cloned from VM 300 on 2026-09-09 and promoted into the existing domain. It holds no operations master role and synchronises time from `HQ-DC01`.

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| Guest hostname | HQ-DC02 |
| Role | Second domain controller; global catalog, AD-integrated DNS |
| High availability | disabled |
| Template | no |
| OS family | Windows |
| Guest OS | Windows Server 2025 Standard, build 26100 |
| IPv4 | 192.168.65.11/24 |
| Gateway | 192.168.65.1 |
| Login account | `Administrator` |
| Snapshot | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 4 GiB |
| Ballooning | disabled |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | enabled, version 2.0 |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-302-disk-1 | 48G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-302-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-302-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.11/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_DC02_MAC>` |

## VM 303 - HQ-MGT01 (destroyed 2026-12-15)

Cloned from VM 300 on 2026-09-09 and joined to the domain, where it sits in `OU=Management,OU=Servers`. Its local `Administrator` password is managed by Windows LAPS, so the directory holds the authoritative value. Extending `C:` on this guest required removing the trailing recovery partition first; the recovery partition GPT type is `de94bba4-06d1-4d40-a16a-bfd50179d6ac`.

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| Guest hostname | HQ-MGT01 |
| Role | Member server for management tooling and Entra Cloud Sync |
| High availability | disabled |
| Template | no |
| OS family | Windows |
| Guest OS | Windows Server 2025 Standard, build 26100 |
| IPv4 | 192.168.65.12/24 |
| Gateway | 192.168.65.1 |
| Login account | `Administrator` |
| Snapshot | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 2 |
| CPU type | host |
| Memory | 6 GiB |
| Ballooning | disabled |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | enabled, version 2.0 |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-303-disk-1 | 64G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-303-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-303-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.12/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_MGT01_MAC>` |
