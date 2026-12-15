# Galaxy LXCs

**Created:** 2026-07-08  
**Last updated:** 2026-12-15

Galaxy has eight LXCs since 2026-11-26, all running, on blue-server, grey-server and red-server. I read them back from `pvesh get /cluster/resources` and each container's configuration on 2026-09-24. Together they hold 17 vCPUs, 23 GiB of memory and 10.5 GiB of swap, the two Tailscale routers included; `pvesh get /cluster/resources` confirmed the vCPU and memory totals on 2026-12-14. CT 110 dropped from 16 to 8 GiB on 2026-11-04. No container is an HA resource: `ha-manager config` and `ha-manager rules config` return nothing.

## Recent changes

- 2026-12-15: Dockhand, Forgejo and BookOrbit moved back from CT 108 `docker-blue` to CT 110 `docker-main`, BookOrbit's books to `/data/booklore/books` on `mp0`; `pct fstrim 108` then trimmed 8.2 GiB on Red, and `docker-blue` reads 3.4G of 30G used. [docker-blue Apps Moved Back to docker-main](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md).
- 2026-12-15: CLI Proxy API moved back from CT 108 `docker-blue` to CT 110 `docker-main`; `pct fstrim 108` then trimmed 7.2 GiB on Red. [Move Back to docker-main](../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md).
- 2026-12-15: Grey's bare-metal move is off, so CT 110 `docker-main` stays on Grey. I deleted its `jedi-backups` archive the same day; Immich's photos again exist only on `hddpool-1`. [Backup record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled).
- 2026-12-15: I backed up CT 110 `docker-main` whole, `rootfs` and `/data` included, to `jedi-backups` in stop mode from 1:42 to 5:40 AM; the archive is 1,559,575,772,667 bytes. The container was down for 14,288 seconds and started again when the job ended, and Immich answered 200 afterwards. [Pre-Migration Backups to Jedi PC](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md).
- 2026-12-14: I grew CT 108 `docker-blue`'s root disk from 15G to 30G with `pct resize`, online, and ran `pct fstrim 108`, which trimmed 25.1 GiB; Red's `local-lvm` went from 45.27% to 40.15%. I then moved BookOrbit, Forgejo, CLI Proxy API and Dockhand there from CT 110 `docker-main` and deleted App Portal, leaving `docker-main` with Immich, cAdvisor and a Hawser agent; its root went from 38G to 28G used. Correction: `docker-blue` has 4 GiB of memory and 2 GiB of swap, not the 2 GiB and 1 GiB this page carried. [docker-main Apps Moved to docker-blue](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
- 2026-11-26: New CT 103 `ts-router-01` on `blue-server` and CT 106 `ts-router-02` on `red-server`, the two Tailscale subnet routers. `ansible-01`, `monitor-01`, `docker-network` and `docker-blue` got `/dev/net/tun` as `dev0` and `docker-main` as `dev7`, each with one restart, and every LXC now runs Tailscale. On `docker-main` I first overwrote the GPU's `dev0` by mistake and restored it six minutes later. [Full Rollout and Subnet Routers](../../../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md).
- 2026-11-17: Correction. CT 108 `docker-blue` runs on `red-server`, not `blue-server`: the cluster task log holds a `vzmigrate` of 108 from `blue-server` at 02:07 on 2026-11-16 with status OK, and `pvesh get /cluster/resources` placed it on `red-server` on 2026-11-17. No record covers the move.
- 2026-11-12: I removed NetBird and its routing-peer client from CT 107 `docker-network`, which now runs Nginx Proxy Manager, Hawser and cAdvisor. [NetBird Retirement](../../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md).
- 2026-11-04: I cut CT 110 `docker-main` from 16 GiB of memory to 8 GiB, live with no restart. Its 15-day peak was 5.31 GiB. [docker-main Memory at 8 GiB](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Memory%20at%208%20GiB%20-%202026-11-04.md).
- 2026-10-31: I pruned unused Docker images on docker-main, docker-blue, docker-network, monitor-01 and media-01. monitor-01's rootfs went from 75% to 60% of 20 GiB and docker-main's from 68% to 46%. No container changed. [Unused Docker Image Prune](../../Maintenance/Unused%20Docker%20Image%20Prune%20-%202026-10-31.md).
- 2026-09-24: I found monitor-01's rootfs at 20G and the HA resources for CT 107 and CT 108 removed. [monitor-01 Rootfs at 20 GiB](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/monitor-01%20Rootfs%20at%2020%20GiB%20-%202026-09-24.md), [CT 107 and CT 108 HA Removal](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/CT%20107%20and%20CT%20108%20HA%20Removal%20-%202026-09-24.md).
- 2026-09-12: I moved CT 100 `ansible-01` to Blue's `local-lvm`. [Migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/ansible-01%20Blue%20Migration%20-%202026-09-12.md).
- 2026-09-12: I retired `game-01` and deleted CT 123 with its 80 GiB volume on `green-server`. [Archived guest record](../../../Archive/Operations/Inventory/Galaxy/Game%2001%20Archived%20Guest%20-%202026-09-12.md).

## LXC Summary
| CTID | Name | Node | HA | OS | vCPU | Memory | IP | Gateway | VLAN |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | ansible-01 | blue-server | disabled | Debian GNU/Linux 13 (trixie) | 1 | 1 GiB | 192.168.40.36/24 | 192.168.40.1 | 40 |
| 103 | ts-router-01 | blue-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 1 GiB | 192.168.85.3/24 | 192.168.85.1 | 85 |
| 104 | monitor-01 | blue-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 2 GiB | 192.168.73.2/24 | 192.168.73.1 | 73 |
| 106 | ts-router-02 | red-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 1 GiB | 192.168.85.4/24 | 192.168.85.1 | 85 |
| 107 | docker-network | blue-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 2 GiB | 192.168.85.2/24 | 192.168.85.1 | 85 |
| 108 | docker-blue | red-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 4 GiB | 192.168.40.39/24 | 192.168.40.1 | 40 |
| 110 | docker-main | grey-server | disabled | Debian GNU/Linux 12 (bookworm) | 4 | 8 GiB | 192.168.40.35/24 | 192.168.40.1 | 40 |
| 842 | media-01 | red-server | disabled | Debian GNU/Linux 13 (trixie) | 2 | 4 GiB | 192.168.40.42 | 192.168.40.1 | 40 |

## LXC 100 - ansible-01

### Configuration
| Setting | Value |
| --- | --- |
| Node | blue-server |
| High availability | disabled |
| OS | Debian GNU/Linux 13 (trixie) |
| vCPU | 1 |
| Memory | 1 GiB |
| Swap | 0.50 GiB |
| Unprivileged | yes |
| Features | nesting=1 |
| On boot | yes |

### Storage
| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-100-disk-0 | 16G | default |

### Network
| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 40 | 192.168.40.36/24 | 192.168.40.1 | enabled | `<REDACTED_ANSIBLE_CONTROLLER_MAC>` |

I removed the stale `net1` VLAN 74 interface on 2026-08-19 after retiring the Kasm lab lane that needed it. The container has only `eth0` and no `192.168.74.0/24` route.

## LXC 104 - monitor-01

### Configuration

| Setting | Value |
| --- | --- |
| Node | blue-server |
| High availability | disabled |
| OS | Debian GNU/Linux 13 (trixie) |
| vCPU | 2 |
| Memory | 2 GiB |
| Swap | 1 GiB |
| Unprivileged | yes |
| Features | nesting=1,keyctl=1 |
| On boot | yes |

### Storage

| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-104-disk-0 | 20G | default |

### Network

| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 73 | 192.168.73.2/24 | 192.168.73.1 | enabled | `<REDACTED_MONITOR_HOST_MAC>` |

The LXC keeps its address static in the Proxmox network configuration. UniFi DHCP remains enabled for `MONITOR-A` from 192.168.73.6 through 192.168.73.254.

### Administrative Access

- SSH is public-key only as `dkadi` and `ansible`; I installed my administrative keys. ssh-mcp reaches it directly from `docker-blue` as profile `monitor_01` since 2026-10-31; SSH Manager, which it replaced, went through a ProxyJump.
- `dkadi` holds `(ALL : ALL) ALL` through the `sudo` group behind a password prompt that `/etc/sudoers.d/00-rootpw` points at root's password. Its `90-dkadi` NOPASSWD drop-in came off on 2026-09-07. `ansible` keeps NOPASSWD; `ai-agent` cannot run sudo. [NOPASSWD Drop-ins Removed on docker-network, monitor-01 and media-01](../../Maintenance/NOPASSWD%20Drop-ins%20Removed%20on%20docker-network,%20monitor-01%20and%20media-01%20-%202026-09-07.md).
- Root and `dkadi` carry known passwords since 2026-08-15, for the console and the sudo prompt only.

### Workload

Prometheus, Grafana, the Proxmox exporter, `blackbox_exporter`, the NUT exporter, and cAdvisor run from `/home/dkadi/monitoring`. The build and verification are in [Monitoring Relocation to monitor-01 - 2026-07-26](../../../Platforms/Prometheus/Documentation/Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md).

## LXC 107 - docker-network

### Configuration
| Setting | Value |
| --- | --- |
| Node | blue-server |
| High availability | disabled; the HA resource was removed between 2026-09-06 and 2026-09-23 |
| OS | Debian GNU/Linux 13 (trixie) |
| vCPU | 2 |
| Memory | 2 GiB |
| Swap | 1 GiB |
| Unprivileged | yes |
| Features | nesting=1,keyctl=1 |
| On boot | yes |
| Tags | docker-network |

### Storage
| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-107-disk-0 | 32G | default |

The rootfs is on node-local `local-lvm`, so there is no shared-storage failover. After the [2026-07-20 stranding incident](../../../Security/Incidents/Galaxy/HA%20Local%20Storage%20Stranding%20-%202026-07-20.md) I kept CT 107 and CT 108 as HA resources pinned to blue-server by the strict node-affinity rule `pin-blue-local-storage`. Both resources and the rule were present on 2026-09-06 and absent by 2026-09-23. Neither container is HA-managed now: a Blue outage stops both until Blue returns. [CT 107 and CT 108 HA Removal](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/CT%20107%20and%20CT%20108%20HA%20Removal%20-%202026-09-24.md).

### Network
| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 85 | 192.168.85.2/24 | 192.168.85.1 | enabled | `<REDACTED_DOCKER_NETWORK_MAC>` |

### Administrative Access

- SSH is public-key only as `dkadi`; I installed my three administrative keys. Root SSH, password SSH, and keyboard-interactive SSH are disabled.
- `dkadi` holds `(ALL : ALL) ALL` through the `sudo` group behind a password prompt that `/etc/sudoers.d/00-rootpw` points at root's password. Its `90-dkadi` NOPASSWD drop-in came off on 2026-09-07. `ansible` keeps NOPASSWD; `ai-agent` cannot run sudo. [NOPASSWD Drop-ins Removed on docker-network, monitor-01 and media-01](../../Maintenance/NOPASSWD%20Drop-ins%20Removed%20on%20docker-network,%20monitor-01%20and%20media-01%20-%202026-09-07.md).
- Root and `dkadi` carry known passwords since 2026-08-15; password SSH stays disabled, so they serve the console and the sudo prompt only.

## LXC 108 - docker-blue

### Configuration
| Setting | Value |
| --- | --- |
| Node | red-server, since a migration from blue-server at 02:07 on 2026-11-16 |
| High availability | disabled; the HA resource was removed between 2026-09-06 and 2026-09-23 |
| OS | Debian GNU/Linux 13 (trixie) |
| vCPU | 2 |
| Memory | 4 GiB, read 2026-12-14 |
| Swap | 2 GiB, read 2026-12-14 |
| Unprivileged | yes |
| Features | nesting=1 |
| On boot | yes |

### Storage
| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-108-disk-0 | 30G, from 15G on 2026-12-14 | default |

### Network
| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 40 | 192.168.40.39/24 | 192.168.40.1 | enabled | `<REDACTED_DOCKER_BLUE_MAC>` |

### Administrative Access

- SSH is public-key only as `dkadi`, with `(ALL : ALL) ALL` through the `sudo` group behind a prompt that `/etc/sudoers.d/00-rootpw` points at root's password. `ansible` keeps NOPASSWD; `ai-agent` cannot run sudo. Root login is disabled.
- The host clock moved from `Etc/UTC` to `America/New_York` on 2026-09-07. No container on the host mounts the host's zone file.

## LXC 110 - docker-main

### Configuration
| Setting | Value |
| --- | --- |
| Node | grey-server |
| High availability | disabled |
| OS | Debian GNU/Linux 12 (bookworm) |
| vCPU | 4 |
| Memory | 8 GiB |
| Swap | 4 GiB |
| Unprivileged | yes |
| Features | nesting=1 |
| Tags | docker |
| GPU devices | GTX 1080 Ti via `/dev/nvidia0`, `nvidiactl`, `nvidia-modeset`, both UVM nodes, and both NVIDIA capability nodes |

### Storage
| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-110-disk-0 | 100G | default |
| mp0 | /data | hddpool-1 | subvol-110-disk-0 | 2900G | enabled |

Until 2026-09-06 the configuration also carried `unused0: hddpool:subvol-110-disk-0`, a reference to a storage ID that no longer exists; the pool is `hddpool-1`, and the one volume on it is the `subvol-110-disk-0` that `mp0` mounts. Proxmox showed it as a phantom unused disk. I removed the line by editing the pmxcfs file directly rather than through `pct set --delete`, which would have tried to free the named volume, and the container kept running with `/data` mounted throughout. [CT 110 Phantom Unused Volume Removed](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/CT%20110%20Phantom%20Unused%20Volume%20Removed%20-%202026-09-06.md) has the verification.

### Network
| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 40 | 192.168.40.35/24 | 192.168.40.1 | enabled | `<REDACTED_DOCKER_MAIN_MAC>` |

### Administrative Access

- Root-login only, keyed. I keep this host outside the three-account model, so it has no `dkadi` account.
- The host clock moved from `Etc/UTC` to `America/New_York` on 2026-09-07. Immich mounts the host's zone file and already ran on Eastern through its own `TZ` variable. Forgejo and CLI Proxy API, which this note also covered, moved to `docker-blue` on 2026-12-14.

## LXC 842 - media-01

### Configuration

| Setting | Value |
| --- | --- |
| Node | red-server |
| High availability | disabled |
| OS | Debian GNU/Linux 13 (trixie) |
| vCPU | 2 |
| Memory | 4 GiB |
| Swap | 1 GiB |
| Unprivileged | yes |
| Features | nesting=1,keyctl=1 |
| On boot | yes |
| Startup | order=40, up delay=30 seconds |
| Tags | media |

### Storage

| Device | Mount | Storage | Volume | Size | Backup |
| --- | --- | --- | --- | --- | --- |
| rootfs | / | local-lvm | vm-842-disk-0 | 100G | default |
| mp0 | /data | host ext4 bind mount | /mnt/bindmounts/media-01-hdd/data | 931.5G raw, 916G usable | disabled |

The host mounts ext4 UUID `289788f9-52a4-4e49-885b-000e8d565c8b` with systemd automount. The `data` child exists only on that filesystem; CT 842 refuses startup when the HDD isn't mounted.

### Host Devices

| Entry | Host device | Mode | Purpose |
| --- | --- | --- | --- |
| dev0 | /dev/dri/renderD128 | 0666 | Jellyfin Intel Quick Sync |
| dev1 | /dev/net/tun | 0666 | Gluetun WireGuard tunnel |

### Network

| Interface | Bridge | VLAN | IP | Gateway | Firewall | MAC |
| --- | --- | --- | --- | --- | --- | --- |
| eth0 | vmbr0 | 40 | 192.168.40.42 | 192.168.40.1 | enabled | `<REDACTED_MEDIA_HOST_MAC>` |

### Administrative Access

- SSH is public-key only as `dkadi`; I installed my administrative keys. Root SSH, password SSH, and keyboard-interactive SSH are disabled, and sshd carries an `AllowUsers dkadi ansible ai-agent` list, the only one in the fleet.
- `dkadi` holds `(ALL : ALL) ALL` through the `sudo` group behind a password prompt that `/etc/sudoers.d/00-rootpw` points at root's password. Its NOPASSWD drop-in, named `dkadi` rather than `90-dkadi`, came off on 2026-09-07. `ansible` keeps NOPASSWD; `ai-agent` cannot run sudo. [NOPASSWD Drop-ins Removed on docker-network, monitor-01 and media-01](../../Maintenance/NOPASSWD%20Drop-ins%20Removed%20on%20docker-network,%20monitor-01%20and%20media-01%20-%202026-09-07.md).
- Root and `dkadi` carry known passwords since 2026-08-15, for the console and the sudo prompt only. The host clock moved from `Etc/UTC` to `America/New_York` on 2026-09-07, matching the other guests and the baseline.

## Archived and Retired LXCs

CT 104 `ai-alpha-01` no longer exists in Galaxy. I preserved its last recorded configuration, OpenClaw deployment records, and retirement verification in the [2026-07-25 retired guest record](../../../Archive/Operations/Inventory/Galaxy/AI%20Alpha%2001%20Retired%20Guest%20-%202026-07-25.md).

CT 105 `ai-bravo-02` no longer exists in Galaxy. I deleted it and its 100 GiB root volume on 2026-08-09 after preserving its TNIO source, tests, configuration, records, walkthrough, diagrams, OpenClaw-backed inference records, and final configuration in the [retired guest record](../../../Archive/Operations/Inventory/Galaxy/AI%20Bravo%2002%20Archived%20Guest%20-%202026-07-25.md). The [retirement record](../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/AI%20Bravo%2002%20Retirement%20-%202026-08-09.md) records the deletion and external cleanup.
