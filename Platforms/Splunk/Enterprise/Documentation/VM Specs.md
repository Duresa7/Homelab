# Splunk Enterprise VM Specifications

**Created:** 2026-07-08  
**Last updated:** 2026-12-15

**VM name:** `splunk-siem`
**VMID:** 109
**Proxmox host:** `red-server` since 2026-12-15, shut down, `onboot` unset; `grey-server` before ([move](Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md#move-to-red-and-shutdown))
**Purpose:** Splunk Enterprise (SIEM / log aggregation), homelab
**Documented:** 2026-06-28; compute and disk rechecked against the cluster resource list on 2026-09-24 (6 vCPU, 12 GiB, 150 GiB) and with `qm config 109` on 2026-12-15 (6 vCPU, 8 GiB, 100G)

## Compute

| Setting | Value | Notes |
|---|---|---|
| Cores | 6 (raised from 4 on 2026-07-02) | Single socket; I bumped it to resolve a CPU-bound Splunk Enterprise Security install/setup issue; see the [ES troubleshooting record](../../Enterprise%20Security/Documentation/Troubleshooting/ES%20install-setup%20slow,%20initially%20looked%20disk%20I-O%20bound%20-%202026-07-02.md) |
| Sockets | 1 | |
| CPU type | `host` | Passes through host CPU features for best performance |
| NUMA | 0 (off) | Single-socket host, not needed |
| Memory | 8192 MiB (8 GiB) | A readback on 2026-11-03 found 8 GiB where this page said 12 GiB ([VMs](../../../../Operations/Inventory/Galaxy/VMs.md)). 8 GiB is Splunk's minimum. With Enterprise Security switched off on 2026-12-15, `free -m` read about 2.4 GiB used ([record](Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md)) |

## Firmware / Machine

| Setting | Value | Notes |
|---|---|---|
| BIOS | OVMF (UEFI) | |
| Machine | q35 | Modern PCIe chipset |
| EFI disk | `local-lvm:vm-109-disk-0`, efitype=4m | UEFI vars store; on `ssd-lvm1` until 2026-12-15 |
| OS type | l26 | Linux 2.6+/6.x kernel |
| QEMU guest agent | Enabled (`agent: 1`) | Install `qemu-guest-agent` in guest |

## Storage

| Setting | Value | Notes |
|---|---|---|
| Disk | `scsi0` → `local-lvm:vm-109-disk-1` on Red (`ssd-lvm1:vm-109-disk-2` on Grey until 2026-12-15) | 100G since the [Guest Disk Shrink](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Disk%20Shrink%20-%202026-11-11.md) on 2026-11-11, single disk (OS + Splunk data). On 2026-12-15 `/` read 25G used of 92G, and the restored volume on Red reads 31.37% |
| Controller | `virtio-scsi-single` | |
| SSD emulation | `ssd=on` | Guest sees it as SSD; enables TRIM |
| Discard | `discard=on` | TRIM reclaims freed index space |
| IO thread | `iothread=on` | Dedicated I/O thread for the disk |
| Cache | Default (No cache) | Host writeback cache disabled |
| Backing storage | Red's NVMe `local-lvm` since 2026-12-15; Grey's SATA SSD `ssd-lvm1` before | Carries OS and index I/O |

## Network

| Setting | Value | Notes |
|---|---|---|
| Interface (Proxmox) | `net0` → virtio | |
| Interface (guest) | `ens18` | Red Hat Virtio network device |
| Bridge | `vmbr0` | |
| VLAN tag | **72** (Security-A, zone `AlphaSec-Observability`) | Security tier; Security-A joined the former monitor zone as `AlphaSec-Observability` in the 2026-07-27 zone consolidation |
| Subnet | 192.168.72.0/24 | Static workload range `.2`–`.5`; DHCP pool starts at `.6` |
| MAC address | `<REDACTED_SPLUNK_VM_MAC>` | |
| IP address | 192.168.72.3/24 | Static NetworkManager profile |
| Default route | 192.168.72.1 | |
| DNS | 192.168.72.1 | |
| Firewall | Enabled (`firewall=1`) | Proxmox firewall on |

## Install media

| Setting | Value |
|---|---|
| ISO | `Rocky-10.2-x86_64-boot.iso` (mounted on `ide2`, cdrom) |
| OS | Rocky Linux 10.2 (x86_64) |
| Install type | Minimal / Server, no desktop environment |
