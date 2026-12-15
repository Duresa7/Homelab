# Retired Templates

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

These are the last detail blocks that [Galaxy VMs](../../../../Operations/Inventory/Galaxy/VMs.md) held for templates 101 `debian13-template`, 300 `ws2025-template` and 9000 `ubuntu-cloud-template` before I destroyed them on `grey-server` on 2026-12-15, after checking that no guest was a linked clone of any of them. I kept no backup of them; see [Pre-Migration Backups to Jedi PC](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#templates-deleted).

## Template 101 - debian13-template (destroyed 2026-12-15)

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Linux |
| Guest OS | Debian 13 |
| IPv4 | none |
| Gateway | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 4 GiB |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-101-disk-1 | 60G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | base-101-disk-0 | 4M | disk | default |

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 40 | none | none | enabled | `<REDACTED_DEBIAN_TEMPLATE_MAC>` |

## Template 300 - ws2025-template (destroyed 2026-12-15)

Built on 2026-09-08 as the source for the three Windows Server 2025 guests. It carries the QEMU guest agent, OpenSSH Server, and the virtio driver media, and sysprep has been run. Sysprep does not regenerate SSH host keys, so every clone taken from this template presents the template's fingerprint until the keys under `C:\ProgramData\ssh` are deleted and `sshd` is restarted.

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Windows |
| Guest OS | Windows Server 2025 Standard, build 26100 |
| IPv4 | none |
| Gateway | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 4 GiB |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | enabled, version 2.0 |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-300-disk-1 | 80G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | base-300-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | base-300-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | none | none | disabled | `<REDACTED_WS2025_TEMPLATE_MAC>` |

## Template 9000 - ubuntu-cloud-template (destroyed 2026-12-15)

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Linux |
| Guest OS | Ubuntu 24.04.4 LTS |
| IPv4 | none |
| Gateway | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 2 |
| CPU type | host |
| Memory | 2 GiB |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-9000-disk-0 | 20G | disk | I/O thread, SSD emulation |
| ide2 | ide | ssd-lvm1 | vm-9000-cloudinit | - | cdrom | default |
| efidisk0 | efidisk | ssd-lvm1 | base-9000-disk-1 | 4M | disk | default |

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 80 | none | none | disabled | `<REDACTED_UBUNTU_TEMPLATE_MAC>` |
