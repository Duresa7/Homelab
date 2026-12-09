# Galaxy VMs

**Created:** 2026-07-08  
**Last updated:** 2026-12-06

Galaxy has 13 QEMU VMs and three templates; VM 113 `e2b-01` was destroyed on 2026-11-17 and VM 114 `docker-admin` was created on 2026-11-19. On 2026-11-11 seven VMs were running; `kali-pen`, `hermes-01`, `app-01`, `HQ-DC02`, `HQ-MGT01` and `HQ-WS001` were stopped. I read every guest's node, state and memory back from `pvesh get /cluster/resources` and `qm config` on 2026-11-02, and the other figures on 2026-09-24. No VM is an HA resource: `ha-manager config` returns nothing. This file records each guest's CPU, memory, storage, firmware, network, VLAN, firewall, TPM, and QEMU-agent state.

## Recent changes

- 2026-12-06: I started VM 116 `app-01` on Purple with `qm start 116`. `qm status` read `running` and `qm agent 116 ping` answered. `onboot` stays `0`. Inside, `dkadi`'s `authorized_keys` holds `mac-air3-dkadi`, `jedi-pc`, `ai-agent@ubuntu-dev` and `parrot-os-mac`, and `sudo -n true` answered `a password is required`.
- 2026-11-19: I created VM 114 `docker-admin` on Grey from the Ubuntu 26.04 cloud image with a NoCloud seed: 4 vCPU, a fixed 6 GiB, 100 GiB on `local-lvm`, Secure (VLAN 50) at `192.168.50.180`, `onboot=1`. It is a headless Docker host with the Linux host baseline, a `dkadi` `NOPASSWD` exception, Docker 29.10.0, node_exporter, cAdvisor and the Wazuh agent. [docker-admin Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).
- 2026-11-17: I destroyed VM 113 `e2b-01` with `qm destroy 113 --purge 1 --destroy-unreferenced-disks 1`, which removed `vm-113-disk-0` and `vm-113-disk-1` from Grey's `local-lvm`. Its detail block moved to [E2B 01 Archived Guest](../../../Archive/Operations/Inventory/Galaxy/E2B%2001%20Archived%20Guest%20-%202026-11-17.md). [E2B Retirement](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).
- 2026-11-17: VM 105 `ubuntu-dev` moved from Personal-A (VLAN 40, `192.168.40.179`) to Secure (VLAN 50, `192.168.50.179`). I added `net1` on VLAN 50, ran both addresses side by side while its dependants moved, then deleted `net0`; the guest now has one NIC, `ens19`. [ubuntu-dev Move to Secure](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md).
- 2026-11-11: I grew VM 113 `e2b-01`'s disk from 120 GiB to 300 GiB online, after E2B template builds filled its root filesystem; inside, `growpart`, `pvresize` and `lvextend -r` took `/` to 292 GB. `fstrim` then returned 142.9 GiB to Grey's thin pool. [Extra Templates and Disk Growth](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Extra%20Templates%20and%20Disk%20Growth%20-%202026-11-11.md).

- 2026-11-11: I created VM 113 `e2b-01` on Grey, Ubuntu 26.04.1 from the server ISO with an autoinstall seed, 8 vCPU, a fixed 16 GiB and 120 GiB on `local-lvm`, on SERVERS-A VLAN 80 at `192.168.80.30`, with `onboot=0`. It carries the Linux host baseline, Docker, the Wazuh agent and the [E2B](../../../Archive/Platforms/E2B/README.md) Embed trial. [e2b-01 Provisioning](../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md).

- 2026-11-11: I moved VM 301 `HQ-DC01` and VM 200 `security-01` from Grey to Green, and VM 112 `hermes-01` from Grey to Red, each shut down and copied to the new node's `local-lvm`. Both running guests came back and passed their checks; `hermes-01` stays stopped. [Guest Moves to Green and Red](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md).

- 2026-11-11: I deleted VM 103 `win11-dev` on Grey with its 120G disk, EFI and TPM volumes, and removed its `win11_dev` ssh-mcp profile and its diagram cards. Its UniFi reservation at `192.168.40.117` survived two API forgets and is still open. [win11-dev Removal](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Removal%20-%202026-11-11.md).

- 2026-11-11: I lowered six system disks on `ssd-lvm1` before migrating them: `splunk-siem` from 150G to 100G, `security-01` from 100G to 64G, `HQ-DC01` and `HQ-DC02` from 80G to 48G, `HQ-MGT01` from 100G to 64G and `HQ-WS001` from 80G to 64G. Each booted on its new disk and passed its checks. `HQ-DC02` had been shut down at 1:01 PM that day, before the work, and I left it stopped; a readback afterwards also found `win11-dev` and `hermes-01` stopped. [Guest Disk Shrink](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Disk%20Shrink%20-%202026-11-11.md).

- 2026-11-09: I expanded `ubuntu-dev` from 230 GiB to 330 GiB and grew its root filesystem online without a restart. [Storage expansion](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20Storage%20Expansion%20-%202026-11-09.md).

- 2026-11-04: I created VM 112 `hermes-01` on Grey, a Debian 13 clone of template 101 on SERVERS-A VLAN 80 at `192.168.80.22`, with the Linux host baseline and no workload yet. It will run Hermes Agent. [hermes-01 Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/hermes-01%20Provisioning%20-%202026-11-04.md).

- 2026-11-04: I reduced VM 200 `security-01` on Grey from 10 GiB with an 8 GiB balloon floor to a fixed 8 GiB, through one clean power cycle. Wazuh and its forwarder came back and 14 agents reconnected. [security-01 Memory Reduction](../../../Platforms/Wazuh/Documentation/Change%20Records/security-01%20Memory%20Reduction%20-%202026-11-04.md).

- 2026-11-03: A readback of every VM found `splunk-siem` at 8 GiB, not the 12 GiB this file listed, and `HQ-MGT01` stopped.

- 2026-10-31: I pruned unused Docker images on `alpha-prod-01` (2.3 GB reclaimed) and `security-01` (430.7 MB). No container changed. I left `ubuntu-dev`'s local build images in place, and `app-01` stayed stopped. [Unused Docker Image Prune](../../Maintenance/Unused%20Docker%20Image%20Prune%20-%202026-10-31.md).

- 2026-10-11: I increased `alpha-prod-01` to 8 GiB maximum and minimum RAM and Minecraft to a 4 GiB maximum heap with a 5 GiB container limit. I verified the retained world, Minecraft LAN/public responses and both TeamSpeak paths after the VM restart. [Memory increase and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Memory%20and%20Operator%20Update%20-%202026-10-11.md).

- 2026-10-09: I stopped `app-01` and disabled its automatic startup. I increased `alpha-prod-01` to 6 GiB with its balloon minimum also at 6 GiB, retaining six vCPUs and its 60 GiB disk, and deployed Minecraft through Dockhand. Nine VMs are now running. [Deployment and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

- 2026-09-28: I expanded `ubuntu-dev` from 150 GiB to 230 GiB and grew its root filesystem online without a restart. [Storage expansion](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20Storage%20Expansion%20-%202026-09-28.md).

- 2026-09-24: I found `HQ-WS001` at 8 GiB and stopped, and `ubuntu-dev` running on its 12 GiB setting. [HQ-WS001 Memory at 8 GiB](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-WS001%20Memory%20at%208%20GiB%20-%202026-09-24.md), [ubuntu-dev 12 GiB Applied](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%2012%20GiB%20Applied%20-%202026-09-24.md).
- 2026-09-23: I moved VM 103 `win11-dev` from Green to Grey's `local-lvm`. [Migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Grey%20Migration%20-%202026-09-23.md).
- 2026-09-21: I completed VM 103 `win11-dev` as a standalone Windows 11 Pro 25H2 workstation. [Completion record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Completion%20-%202026-09-21.md).

## Virtual Machines
| VMID | Name | Node | State | OS | vCPU | Memory | Disk | IPv4 | Gateway | VLAN | HA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 102 | kali-pen | grey-server | stopped | Kali Linux 2026.2 | 6 | 8 GiB | 100G | Not captured | 192.168.40.1 | 40 | disabled |
| 105 | ubuntu-dev | grey-server | running | Ubuntu 26.04.1 LTS, GNOME 50 | 6 | 12 GiB | 330G | 192.168.50.179/24 | 192.168.50.1 | 50 | disabled |
| 109 | splunk-siem | grey-server | running | Rocky Linux 10.2 (Red Quartz) | 6 | 8 GiB | 100G | 192.168.72.3/24 | 192.168.72.1 | 72 | disabled |
| 114 | docker-admin | grey-server | running | Ubuntu 26.04.1 LTS, no desktop | 4 | 6 GiB | 100G | 192.168.50.180/24 | 192.168.50.1 | 50 | disabled |
| 112 | hermes-01 | red-server | stopped | Debian GNU/Linux 13 (trixie) | 2 | 4 GiB | 60G | 192.168.80.22/24 | 192.168.80.1 | 80 | disabled |
| 116 | app-01 | purple-server | running | Debian GNU/Linux 13 (trixie) | 4 | 8 GiB maximum / 4 GiB minimum | 64G | 192.168.80.10/24 | 192.168.80.1 | 80 | disabled |
| 121 | edge-01 | purple-server | running | Debian GNU/Linux 13 (trixie) | 2 | 4 GiB maximum / 2 GiB minimum | 30G | 192.168.30.10/24 | 192.168.30.1 | 30 | disabled |
| 200 | security-01 | green-server | running | Ubuntu 24.04.4 LTS | 4 | 8 GiB | 64G | 192.168.72.2/24 | 192.168.72.1 | 72 | disabled |
| 301 | HQ-DC01 | green-server | running | Windows Server 2025 Standard | 4 | 4 GiB | 48G | 192.168.65.10/24 | 192.168.65.1 | 65 | disabled |
| 302 | HQ-DC02 | grey-server | stopped | Windows Server 2025 Standard | 4 | 4 GiB | 48G | 192.168.65.11/24 | 192.168.65.1 | 65 | disabled |
| 303 | HQ-MGT01 | grey-server | stopped | Windows Server 2025 Standard | 2 | 6 GiB | 64G | 192.168.65.12/24 | 192.168.65.1 | 65 | disabled |
| 310 | HQ-WS001 | grey-server | stopped | Windows 11 Pro 25H2 | 4 | 8 GiB | 64G | 192.168.65.20/24 | 192.168.65.1 | 65 | disabled |
| 401 | alpha-prod-01 | purple-server | running | Debian GNU/Linux 13 (trixie) | 6 | 8 GiB maximum / 8 GiB minimum | 60G | 192.168.80.118/24 | 192.168.80.1 | 80 | disabled |

## Templates
| VMID | Name | Node | OS | vCPU | Memory | Disk | IPv4 | Gateway | VLAN | HA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 101 | debian13-template | grey-server | Debian 13 | 4 | 4 GiB | 60G | none | none | 40 | disabled |
| 300 | ws2025-template | grey-server | Windows Server 2025 Standard | 4 | 4 GiB | 80G | none | none | 65 | disabled |
| 9000 | ubuntu-cloud-template | grey-server | Ubuntu 24.04.4 LTS | 2 | 2 GiB | 20G | none | none | 80 | disabled |

## VM Details

### VM 105 - ubuntu-dev

This is the Ubuntu development workstation that took over from `debian-dev`. I created it on 2026-08-12 and added it here on 2026-08-13. On 2026-09-08 I moved both disks to Grey's NVMe-backed `local-lvm`. [Storage move record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20NVMe%20Storage%20Move%20-%202026-09-08.md).

It runs with 12 GiB and ballooning off. I set 12 GiB on 2026-09-10 without a restart; the guest's uptime of 192,960 seconds on the evening of 2026-09-24 puts the restart that applied it at about 1:50 PM Eastern on 2026-09-22. [Memory assessment](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20Memory%20Assessment%20-%202026-09-10.md), [12 GiB applied](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%2012%20GiB%20Applied%20-%202026-09-24.md).

I applied the Linux Host Baseline Standard on 2026-08-13, following the single-account exception this workstation role carries. It joined fleet monitoring the same day as Wazuh agent `020` and as a node_exporter target.

#### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| Guest hostname | ubuntu-dev |
| Role | GNOME development workstation and Docker host |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Ubuntu 26.04.1 LTS, GNOME Shell 50.1 |
| IPv4 | 192.168.50.179/24, static, on Secure (VLAN 50) since 2026-11-17 |
| Gateway | 192.168.50.1 |
| Login account | `ai-agent` |
| Snapshot | none |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 6 |
| CPU type | host |
| Memory | 12 GiB (`memory: 12288`), applied at the restart of about 2026-09-22 |
| Ballooning | disabled (`balloon: 0`) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | qxl |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-105-disk-0 | 330G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-105-disk-1 | 4M | disk | efitype 4m |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net1 | virtio | vmbr0 | 50 | 192.168.50.179/24 | 192.168.50.1 | enabled | `<REDACTED_UBUNTU_DEV_MAC>` |

### VM 109 - splunk-siem

#### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Rocky Linux 10.2 (Red Quartz) |
| IPv4 | 192.168.72.3/24 |
| Gateway | 192.168.72.1 |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 6 |
| CPU type | host |
| Memory | 8 GiB |
| Ballooning | off; fixed memory |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-109-disk-2 | 100G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-109-disk-0 | 528K | disk | default |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 72 | 192.168.72.3/24 | 192.168.72.1 | enabled | `<REDACTED_SPLUNK_VM_MAC>` |

### VM 116 - app-01

I stopped this VM on 2026-10-09 and set `onboot: 0`, and started it again on 2026-12-06 with `onboot` left at `0` while I deployed Minecraft on Alpha. Its disks, services and resource settings remain installed. [Deployment and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

On 2026-10-11 I silenced its Grafana alerts until 2026-10-25 so the planned downtime stops posting `Host is down`; expire the two silences when it returns to service. [Silence record](../../../Platforms/Prometheus/Documentation/Change%20Records/app-01%20Maintenance%20Silence%20-%202026-10-11.md).

On 2026-09-11 I replaced its 200 GiB system disk with a 64 GiB disk and then moved both disks to Purple's NVMe-backed `local-lvm`. [Replacement record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/app-01%2064%20GiB%20Boot%20Disk%20Replacement%20-%202026-09-11.md), [migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/app-01%20and%20edge-01%20Purple%20Migration%20-%202026-09-11.md). A stop and start on 2026-08-10 cleared a stale 24 GiB QEMU allocation. [Resource tuning record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Resource%20Efficiency%20Tuning%20-%202026-08-10.md).

#### Identity
| Setting | Value |
| --- | --- |
| Node | purple-server |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Debian GNU/Linux 13 (trixie) |
| IPv4 | 192.168.80.10/24 |
| Gateway | 192.168.80.1 |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 8 GiB maximum; 4 GiB minimum |
| Ballooning | on (`balloon: 4096`) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-116-disk-2 | 64G | disk | I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-116-disk-0 | 4M | disk | Configuration reports 528K; allocated volume is 4 MiB |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 80 | 192.168.80.10/24 | 192.168.80.1 | enabled | `<REDACTED_APP_HOST_MAC>` |

#### Administrative Access

- SSH is public-key only. Root login, password authentication, and keyboard-interactive authentication are disabled; `PermitRootLogin no` since 2026-09-07, when Coolify stopped managing the host as root.
- `dkadi` holds `(ALL : ALL) ALL` through the `sudo` group behind a prompt that `/etc/sudoers.d/00-rootpw` points at root's password. `ansible` keeps its NOPASSWD drop-in. `ai-agent` cannot run sudo.
- `coolify`, uid 9999, is Coolify's own key-only service account with `NOPASSWD` sudo and `docker` group membership; the uid matches the container's internal user so `/data/coolify` needs no ownership change. [Non-Root Server Account and Root SSH Disabled](../../../Platforms/Coolify/Documentation/Change%20Records/Non-Root%20Server%20Account%20and%20Root%20SSH%20Disabled%20-%202026-09-07.md).

### VM 121 - edge-01

I moved both disks to Purple's NVMe-backed `local-lvm` on 2026-09-11. [Migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/app-01%20and%20edge-01%20Purple%20Migration%20-%202026-09-11.md).

#### Identity
| Setting | Value |
| --- | --- |
| Node | purple-server |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Debian GNU/Linux 13 (trixie) |
| IPv4 | 192.168.30.10/24 |
| Gateway | 192.168.30.1 |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 2 |
| CPU type | host |
| Memory | 4 GiB maximum; 2 GiB minimum |
| Ballooning | on (`balloon: 2048`) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-121-disk-1 | 30G | disk | I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-121-disk-0 | 4M | disk | Configuration reports 528K; allocated volume is 4 MiB |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 30 | 192.168.30.10/24 | 192.168.30.1 | enabled | `<REDACTED_EDGE_HOST_MAC>` |

### VM 200 - security-01

#### Identity
| Setting | Value |
| --- | --- |
| Node | green-server |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Ubuntu 24.04.4 LTS |
| IPv4 | 192.168.72.2/24 |
| Gateway | 192.168.72.1 |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 4 |
| CPU type | host |
| Memory | 8 GiB |
| Ballooning | default, floor equal to maximum (no `balloon` key) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-200-disk-1 | 64G | disk | cache=writeback, discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-200-disk-0 | 528K | disk | default |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 72 | 192.168.72.2/24 | 192.168.72.1 | enabled | `<REDACTED_SECURITY_HOST_MAC>` |

### VM 301 - HQ-DC01

Cloned from VM 300 on 2026-09-09 and promoted the same day. This guest holds the schema, domain naming, PDC emulator, RID, and infrastructure master roles for `ad.alphasecunited.com`, and is the forest's external time source through `time.cloudflare.com`.

#### Identity
| Setting | Value |
| --- | --- |
| Node | green-server |
| Guest hostname | HQ-DC01 |
| Role | First domain controller; all five operations master roles, global catalog, AD-integrated DNS |
| High availability | disabled |
| Template | no |
| OS family | Windows |
| Guest OS | Windows Server 2025 Standard, build 26100 |
| IPv4 | 192.168.65.10/24 |
| Gateway | 192.168.65.1 |
| Login account | `Administrator` |
| Snapshot | none |

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-301-disk-1 | 48G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-301-disk-0 | 528K | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | local-lvm | vm-301-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.10/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_DC01_MAC>` |

### VM 302 - HQ-DC02

Cloned from VM 300 on 2026-09-09 and promoted into the existing domain. It holds no operations master role and synchronises time from `HQ-DC01`.

#### Identity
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

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-302-disk-1 | 48G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-302-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-302-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.11/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_DC02_MAC>` |

### VM 303 - HQ-MGT01

Cloned from VM 300 on 2026-09-09 and joined to the domain, where it sits in `OU=Management,OU=Servers`. Its local `Administrator` password is managed by Windows LAPS, so the directory holds the authoritative value. Extending `C:` on this guest required removing the trailing recovery partition first; the recovery partition GPT type is `de94bba4-06d1-4d40-a16a-bfd50179d6ac`.

#### Identity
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

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-303-disk-1 | 64G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-303-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-303-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.12/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_MGT01_MAC>` |

### VM 310 - HQ-WS001

Installed on 2026-09-10 from `Win11_25H2_English_x64.iso` with an unattended answer file, then joined to `ad.alphasecunited.com` with an offline domain join so no domain administrator password was needed anywhere. It sits in `OU=Standard,OU=Workstations`.

Its local `Administrator` password is managed by Windows LAPS, so the directory holds the authoritative value and any password manager entry for this machine is stale. `ALPHASEC\ADM-T2-WorkstationAdmins` is in its local `Administrators` group, placed there by the `C-WKS-LocalAdmins` policy.

I built it with 4 GiB because `grey-server` was carrying 51 GiB of its 62 GiB at the time. On 2026-09-24 the configuration read `memory: 8192`, `balloon: 0`, `onboot: 0`, and the VM was stopped. [HQ-WS001 Memory at 8 GiB](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-WS001%20Memory%20at%208%20GiB%20-%202026-09-24.md).

OpenSSH Server has been enabled on this machine since 2026-09-19, and `Allow Secure to HQ-WS001 SSH` admits VLAN 50 to it. It has no ssh-mcp profile. [SSH enablement record](../../../Platforms/Active%20Directory/Documentation/Change%20Records/HQ-WS001%20SSH%20Enablement%20-%202026-09-19.md).

#### Identity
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

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | vm-310-disk-1 | 64G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | vm-310-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | vm-310-disk-2 | 4M | disk | version 2.0 |

No optical drive is attached. The installation and answer-file media were detached and deleted after the build.

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | 192.168.65.20/24 | 192.168.65.1 | disabled | `<REDACTED_HQ_WS001_MAC>` |

### VM 401 - alpha-prod-01

I moved both disks to Purple on 2026-09-12. The [migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/alpha-prod-01%20Purple%20Migration%20-%202026-09-12.md) holds startup and service verification.

On 2026-10-09 I increased memory to 6144 MiB and set the balloon minimum to the same value, retaining six vCPUs and the 60 GiB disk. No memory change remains pending. Minecraft and both TeamSpeak paths passed their post-restart checks. [Deployment and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

On 2026-10-11 I increased both memory settings to 8192 MiB through a clean shutdown and start. The current configuration has no pending memory change. [Verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Memory%20and%20Operator%20Update%20-%202026-10-11.md).

#### Identity
| Setting | Value |
| --- | --- |
| Node | purple-server |
| High availability | disabled |
| Template | no |
| OS family | Linux |
| Guest OS | Debian GNU/Linux 13 (trixie) |
| IPv4 | 192.168.80.118/24 |
| Gateway | 192.168.80.1 |

#### Hardware
| Setting | Value |
| --- | --- |
| vCPU | 6 |
| CPU type | host |
| Memory | 8 GiB maximum; 8 GiB minimum |
| Ballooning | enabled, with minimum equal to maximum (`balloon: 8192`) |
| BIOS | ovmf |
| Machine | q35 |
| SCSI controller | virtio-scsi-single |
| Display | default |
| QEMU agent | enabled |
| TPM | disabled |

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | local-lvm | vm-401-disk-1 | 60G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | local-lvm | vm-401-disk-0 | 4M | disk | default |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 80 | 192.168.80.118/24 | 192.168.80.1 | enabled | `<REDACTED_TEAMSPEAK_HOST_MAC>` |

### VM 112 - hermes-01

I built this guest on 2026-11-04 to run [Hermes Agent](../../../Platforms/Hermes%20Agent/README.md), installed the same evening as `dkadi` and reachable in Discord as Horus AS. It is a full clone of template 101 with a new machine ID and host keys, Debian 13 on kernel 6.12.115, and the Linux host baseline. There is no desktop environment, no Docker, no monitoring exporter and no Wazuh agent. ssh-mcp reaches it as profile `hermes_01`. [hermes-01 Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/hermes-01%20Provisioning%20-%202026-11-04.md).

q35, OVMF with a 4 MiB EFI disk, `cpu: host`, 2 cores, 4096 MiB with ballooning off, `virtio-scsi-single`. Disks: `local-lvm:vm-112-disk-0` (EFI, 528K) and `vm-112-disk-1` (60 GiB, `discard`, `iothread`, `ssd`). `virtio` on `vmbr0`, VLAN 80, `firewall=1`. Static `192.168.80.22/24` in `/etc/network/interfaces`, gateway and resolver `192.168.80.1`. QEMU agent on, `onboot=1`, no installation media attached.

On 2026-11-11 I moved it from Grey's `ssd-lvm1` to Red's `local-lvm` while it was stopped, and left it stopped. [Guest Moves to Green and Red](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md).

### VM 114 - docker-admin

I built this guest on 2026-11-19 as a headless Docker host on Secure, beside my admin devices. It is Ubuntu 26.04.1 LTS from `resolute-server-cloudimg-amd64.img` build 20261108, booted once with a NoCloud seed ISO that I deleted afterwards. It carries the Linux host baseline with `dkadi` on `NOPASSWD` sudo through `/etc/sudoers.d/90-dkadi`, Docker Engine 29.10.0 with Compose 5.8.0, node_exporter 1.9.0, cAdvisor 0.61.1 and Wazuh agent `023`. There is no desktop environment, no RustDesk and no Dockhand agent. ssh-mcp reaches it as profile `docker_admin`. [docker-admin Provisioning](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).

q35, OVMF with a 4 MiB EFI disk, `cpu: host`, 4 cores, 6144 MiB with ballooning off, `virtio-scsi-single`, `serial0: socket`, `vga: std`. Disks: `local-lvm:vm-114-disk-0` (EFI, 4M) and `vm-114-disk-1` (100 GiB, `discard`, `iothread`, `ssd`). `virtio` on `vmbr0`, VLAN 50, `firewall=1`, MAC `<REDACTED_DOCKER_ADMIN_MAC>`. Static `192.168.50.180/24` on `ens18` from cloud-init's netplan, gateway and resolver `192.168.50.1`, with a UniFi fixed-IP reservation. QEMU agent on, `onboot=1`, boot order `scsi0`, no installation media attached.

## Template Details

### Template 101 - debian13-template

#### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Linux |
| Guest OS | Debian 13 |
| IPv4 | none |
| Gateway | none |

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-101-disk-1 | 60G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | base-101-disk-0 | 4M | disk | default |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 40 | none | none | enabled | `<REDACTED_DEBIAN_TEMPLATE_MAC>` |

### Template 300 - ws2025-template

Built on 2026-09-08 as the source for the three Windows Server 2025 guests. It carries the QEMU guest agent, OpenSSH Server, and the virtio driver media, and sysprep has been run. Sysprep does not regenerate SSH host keys, so every clone taken from this template presents the template's fingerprint until the keys under `C:\ProgramData\ssh` are deleted and `sshd` is restarted.

#### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Windows |
| Guest OS | Windows Server 2025 Standard, build 26100 |
| IPv4 | none |
| Gateway | none |

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-300-disk-1 | 80G | disk | discard, I/O thread, SSD emulation |
| efidisk0 | efidisk | ssd-lvm1 | base-300-disk-0 | 4M | disk | efitype 4m, pre-enrolled keys |
| tpmstate0 | tpmstate | ssd-lvm1 | base-300-disk-2 | 4M | disk | version 2.0 |
| ide0 | ide | local | virtio-win-0.1.285.iso | 771138K | cdrom | virtio driver media |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 65 | none | none | disabled | `<REDACTED_WS2025_TEMPLATE_MAC>` |

### Template 9000 - ubuntu-cloud-template

#### Identity
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| Template | yes |
| OS family | Linux |
| Guest OS | Ubuntu 24.04.4 LTS |
| IPv4 | none |
| Gateway | none |

#### Hardware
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

#### Storage
| Device | Bus | Storage | Volume | Size | Media | Options |
| --- | --- | --- | --- | --- | --- | --- |
| scsi0 | scsi | ssd-lvm1 | base-9000-disk-0 | 20G | disk | I/O thread, SSD emulation |
| ide2 | ide | ssd-lvm1 | vm-9000-cloudinit | - | cdrom | default |
| efidisk0 | efidisk | ssd-lvm1 | base-9000-disk-1 | 4M | disk | default |

#### Network
| NIC | Model | Bridge | VLAN | IPv4 | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| net0 | virtio | vmbr0 | 80 | none | none | disabled | `<REDACTED_UBUNTU_TEMPLATE_MAC>` |

## Retired VMs

| VMID | Name | Removed | Record |
| --- | --- | --- | --- |
| 111 | fedora-dev | Deleted; absent from the cluster, its config and `ssd-lvm1` on 2026-08-08 | No separate record |
| 102 | debian-dev | Destroyed 2026-08-14; VMID 102 was reused for `kali-pen` on 2026-08-26 | [debian-dev Decommission](../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/debian-dev%20Decommission%20-%202026-08-14.md), [archived guest](../../../Archive/Operations/Inventory/Galaxy/Debian%20Dev%20Archived%20Guest%20-%202026-08-14.md) |
| 106 | kali-pen (first build) | Destroyed 10:42 AM Eastern 2026-08-26 and rebuilt as VM 102 | Detail block above |
| 122 | kasm-01 | Destroyed 2026-08-19 with all volumes | [Kasm Workspaces Decommission](../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| 117 | supabase-01 | Confirmed deleted 2026-08-20 | [Supabase 01 Retirement](../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Supabase%2001%20Retirement%20-%202026-08-20.md) |
