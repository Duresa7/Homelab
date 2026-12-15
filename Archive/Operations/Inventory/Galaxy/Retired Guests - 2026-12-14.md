# Retired Guests

**Created:** 2026-12-14  
**Last updated:** 2026-12-14

These are the last detail blocks that [Galaxy VMs](../../../../Operations/Inventory/Galaxy/VMs.md) held for VM 310 `HQ-WS001`, VM 112 `hermes-01` and VM 114 `docker-admin` before I destroyed them on 2026-12-14. VM 102 `kali-pen` had no detail block. I kept no backup of any of them; see [Guest Retirements](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md).

## VM 310 - HQ-WS001 (destroyed 2026-12-14)

Installed on 2026-09-10 from `Win11_25H2_English_x64.iso` with an unattended answer file, then joined to `ad.alphasecunited.com` with an offline domain join so no domain administrator password was needed anywhere. It sits in `OU=Standard,OU=Workstations`.

Its local `Administrator` password is managed by Windows LAPS, so the directory holds the authoritative value and any password manager entry for this machine is stale. `ALPHASEC\ADM-T2-WorkstationAdmins` is in its local `Administrators` group, placed there by the `C-WKS-LocalAdmins` policy.

I built it with 4 GiB because `grey-server` was carrying 51 GiB of its 62 GiB at the time. On 2026-09-24 the configuration read `memory: 8192`, `balloon: 0`, `onboot: 0`, and the VM was stopped. [HQ-WS001 Memory at 8 GiB](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-WS001%20Memory%20at%208%20GiB%20-%202026-09-24.md).

OpenSSH Server has been enabled on this machine since 2026-09-19, and `Allow Secure to HQ-WS001 SSH` admits VLAN 50 to it. It has no ssh-mcp profile. [SSH enablement record](../../../../Platforms/Active%20Directory/Documentation/Change%20Records/HQ-WS001%20SSH%20Enablement%20-%202026-09-19.md).

### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| Guest hostname | HQ-WS001 |
| Role | Windows 11 test workstation for tiered policy and LAPS validation |
| State | stopped, `onboot: 0`, on 2026-09-24 |
| High availability | disabled |
| Template | no |
| OS family | Windows |
| Guest OS | Windows 11 Pro, 25H2, build 26200 |
| Windows activation | Licensed, retail channel, activated 2026-09-10 |
| IPv4 | 192.168.65.20/24 |
| Gateway | 192.168.65.1 |
| Login account | `Administrator`, LAPS-managed |
| Snapshot | none |

### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 8 GiB |
| Ballooning | disabled (`balloon: 0`) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | enabled, version 2.0 |

### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-310-disk-1 | 64G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-310-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-310-disk-2 | 4M | disk | version 2.0 |

No optical drive is attached. The installation and answer-file media were detached and deleted after the build.

### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.20/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_WS001_MAC>` |

## VM 112 - hermes-01 (destroyed 2026-12-14)

I built this guest on 2026-11-04 to run [Hermes Agent](../../../Platforms/Hermes%20Agent/README.md), installed the same evening as `dkadi` and reachable in Discord as Horus AS. It is a full clone of template 101 with a new machine ID and host keys, Debian 13 on kernel 6.12.115, and the Linux host baseline. There is no desktop environment, no Docker, no monitoring exporter and no Wazuh agent. ssh-mcp reaches it as profile `hermes_01`. [hermes-01 Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/hermes-01%20Provisioning%20-%202026-11-04.md).

q35, OVMF with a 4 MiB EFI disk, `cpu: host`, 2 cores, 4096 MiB with ballooning off, `virtio-scsi-single`. Disks: `local-lvm:vm-112-disk-0` (EFI, 528K) and `vm-112-disk-1` (60 GiB, `discard`, `iothread`, `ssd`). `virtio` on `vmbr0`, VLAN 80, `firewall=1`. Static `192.168.80.22/24` in `/etc/network/interfaces`, gateway and resolver `192.168.80.1`. QEMU agent on, `onboot=1`, no installation media attached.

On 2026-11-11 I moved it from Grey's `ssd-lvm1` to Red's `local-lvm` while it was stopped, and left it stopped. [Guest Moves to Green and Red](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md).

## VM 114 - docker-admin (destroyed 2026-12-14)

I built this guest on 2026-11-19 as a headless Docker host on Secure, beside my admin devices. It is Ubuntu 26.04.1 LTS from `resolute-server-cloudimg-amd64.img` build 20261108, booted once with a NoCloud seed ISO that I deleted afterwards. It carries the Linux host baseline with `dkadi` on `NOPASSWD` sudo through `/etc/sudoers.d/90-dkadi`, Docker Engine 29.10.0 with Compose 5.8.0, node_exporter 1.9.0, cAdvisor 0.61.1 and Wazuh agent `023`. There is no desktop environment, no RustDesk and no Dockhand agent. ssh-mcp reaches it as profile `docker_admin`. [docker-admin Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).

q35, OVMF with a 4 MiB EFI disk, `cpu: host`, 4 cores, 6144 MiB with ballooning off, `virtio-scsi-single`, `serial0: socket`, `vga: std`. Disks: `local-lvm:vm-114-disk-0` (EFI, 4M) and `vm-114-disk-1` (100 GiB, `discard`, `iothread`, `ssd`). `virtio` on `vmbr0`, VLAN 50, `firewall=1`, MAC `<REDACTED_DOCKER_ADMIN_MAC>`. Static `192.168.50.180/24` on `ens18` from cloud-init's netplan, gateway and resolver `192.168.50.1`, with a UniFi fixed-IP reservation. QEMU agent on, `onboot=1`, boot order `scsi0`, no installation media attached.
