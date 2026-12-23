# PVE 9.3.1 Update and Node Reboots

**Created:** 2026-12-23  
**Last updated:** 2026-12-23

**Implementation date:** 2026-12-23, 3:55 PM to 6:08 PM EST  
**Status:** Complete; all five nodes on `pve-manager` 9.3.1 and kernel `7.0.14-36-pve`, `docker-main` recovered after a boot-time NVIDIA device node failure

I upgraded all five Galaxy nodes from `pve-manager` 9.2.26 to 9.3.1 and kernel `7.0.14-36-pve` in the order Green, Red, Purple, Blue, Grey. Every running VM and LXC on each node was shut down cleanly before that node upgraded. I left the opt-in 7.3 kernel alone, made no change to any guest's configuration, and took no snapshots or backups.

## Starting state

At 3:55 PM the cluster was quorate with five of five votes and no HA resources. All five nodes ran `pve-manager` 9.2.26 on kernel `7.0.14-28-pve`.

| Node | Running guests | Stopped guests |
|---|---|---|
| `green-server` | VM 200 `security-01` (`onboot=1`), VM 301 `HQ-DC01` (`onboot=1`) | none |
| `red-server` | VM 109 `splunk-siem` (`onboot` unset), CT 106 `ts-router-02`, CT 108 `docker-blue`, CT 842 `media-01` | none |
| `purple-server` | VM 121 `edge-01` (`onboot=1`), VM 401 `alpha-prod-01` (`onboot=1`) | VM 116 `app-01` (`onboot=0`) |
| `blue-server` | CT 100 `ansible-01`, CT 103 `ts-router-01`, CT 104 `monitor-01`, CT 107 `docker-network` | none |
| `grey-server` | VM 105 `ubuntu-dev` (`onboot` unset), CT 110 `docker-main` (`onboot=1`) | none |

Two pre-existing notes from the baseline capture:
- `security-01` had `wazuh-hash-list.service` failed before the upgrade.
- Proxmox VE 9.3 tightens firewall rule validation; `pve-firewall compile` produced no errors on the existing `/etc/pve/firewall/*.fw` rules before the update.

## Package update

I pre-downloaded packages on all five nodes, then ran a transient systemd unit on each node that recorded running guests, shut them down cleanly (`qm shutdown --timeout 300`, `pct shutdown --timeout 180`), installed a one-time `pve93-restore.service` unit to catch guests without `onboot=1`, and ran `apt-get --no-remove -y -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold dist-upgrade` with `DEBIAN_FRONTEND=noninteractive` and `NEEDRESTART_MODE=l`.

Every transaction exited 0 with nothing removed:
- `green-server`: 101 upgraded, 7 newly installed
- `red-server`: 104 upgraded, 7 newly installed
- `purple-server`: 100 upgraded, 7 newly installed
- `blue-server`: 100 upgraded, 7 newly installed
- `grey-server`: 107 upgraded, 7 newly installed, plus `proxmox-headers-7.0.14-36-pve` (1 newly installed) and `dkms install nvidia/580.159.03 -k 7.0.14-36-pve`

All five nodes installed seven new packages: `kpartx`, `libsgutils2-1.48`, `multipath-tools`, `proxmox-kernel-7.0.14-36-pve-signed`, `pve-notify-worker`, `sg3-utils`, and `sg3-utils-udev`.

| Package | Before | After |
|---|---|---|
| `pve-manager` | 9.2.26 | 9.3.1 |
| `proxmox-ve` | 9.2.0 | 9.3.0 |
| `proxmox-kernel-7.0` | 7.0.14-28 | 7.0.14-36 |
| `pve-qemu-kvm` | 11.1.3-1 | 11.1.3-5 |
| `qemu-server` | 9.2.15 | 9.2.26 |
| `pve-container` | 6.1.18 | 6.1.30 |
| `libpve-common-perl` | 9.2.8 | 9.2.16 |
| `libpve-storage-perl` | 9.1.15 | 9.1.26 |
| `proxmox-backup-client` | 4.2.10-1 | 4.2.16-2 |
| `pve-firmware` | 3.18-9 | 3.18-10 |

`corosync` (3.2.0-pve1) and `ceph-common` (19.2.7-pve1) stayed unchanged.

## Reboots

I upgraded and rebooted Green first as the canary. Red and Purple upgraded in parallel and rebooted one at a time. Blue waited until `ts-router-02` on Red reported online in Tailscale so both subnet routers were never down together. Grey ran last from its own timer (`pve93-all.timer`, 4:14:42 PM) because `ubuntu-dev` and `docker-main` live on Grey.

| Node | Shutdown and upgrade | Reboot started | Booted | Kernel after |
|---|---|---|---|---|
| `green-server` | 3:55:01 to 3:57:03 PM | 3:57:07 PM | 3:57:53 PM | `7.0.14-36-pve` |
| `red-server` | 3:58:51 to 4:01:41 PM | 4:02:06 PM | 4:02:50 PM | `7.0.14-36-pve` |
| `purple-server` | 3:58:57 to 4:01:16 PM | 4:04:23 PM | 4:05:11 PM | `7.0.14-36-pve` |
| `blue-server` | 4:06:14 to 4:08:14 PM | 4:08:21 PM | 4:09:12 PM | `7.0.14-36-pve` |
| `grey-server` | 4:14:44 to 4:16:50 PM | 4:16:50 PM | 4:17:31 PM | `7.0.14-36-pve` |

All five nodes came back with:
- `pve-manager/9.3.1/4cbab754a7da645d` on kernel `7.0.14-36-pve`;
- five quorate votes and all eight Corosync peer links connected;
- `systemctl is-system-running` reporting `running` with zero failed units;
- `pve-firewall` `enabled/running` (each node logged brief `Can't lock /run/xtables.lock` lines during boot that cleared on their own, with zero lock errors afterward);
- TSO, GSO and GRO still off on `nic0` on Green, Red, Purple and Blue.

### Guests after the first four reboots

- **Green.** `security-01` and `HQ-DC01` started on boot. On `security-01`, `wazuh-manager`, `wazuh-indexer`, `wazuh-dashboard` and `filebeat` were active, `cadvisor` and `hawser` were healthy, and no units failed. On `HQ-DC01`, `ADWS`, `DNS`, `KDC`, `Netlogon`, `NTDS` and `W32Time` were running.
- **Red.** `ts-router-02`, `docker-blue` (`cadvisor`, `hawser`, `hbbs`, `hbbr`) and `media-01` (all ten running containers, with `cadvisor`, `gluetun`, `hawser` and `jellyfin` healthy) started on boot. `ts-router-02` reported online in Tailscale before Blue began. `pve93-restore.service` started `splunk-siem` at 4:04:03 PM; `Splunkd` and `sc4s` were active and `https://localhost:8000` returned 303.
  - I was working on the network and power from about 4:40 to 4:56 PM. That interrupted the cluster network from 4:40 to 4:44 PM and reset `red-server`, which booted again at 4:56:35 PM with no kernel panic, MCE or pstore entry logged. Its three LXCs started automatically and stayed healthy, while `splunk-siem` (`onboot` unset) stayed stopped. At 6:05:51 PM I started `splunk-siem` and shut it down from the Proxmox UI at 6:06:26 PM, leaving it off on purpose for now.
- **Purple.** `edge-01` (`cloudflared` and `caddy` active) and `alpha-prod-01` (`cadvisor`, `hawser`, `playit-agent`, `teamspeak-monitor`, `ts3-manager`, `ts-valorant-02` and `ts-valorant-03` running; `minecraft` still exited as before) started on boot, and `app-01` stayed stopped.
- **Blue.** All four LXCs (`ansible-01`, `ts-router-01`, `monitor-01` and `docker-network`) started on boot with zero failed units and all running containers back up.

## Grey and the docker-main boot failure

`grey-server` shut down `ubuntu-dev` and `docker-main` cleanly by 4:14:52 PM, upgraded 107 packages, installed `proxmox-headers-7.0.14-36-pve`, built and signed `nvidia/580.159.03` for `7.0.14-36-pve` via DKMS at 4:16:49 PM, and rebooted at 4:16:50 PM.

Grey booted `7.0.14-36-pve` at 4:17:31 PM. `nvidia-lxc-devices.service` ran and exited 0 at 4:19:08 PM, and `pve93-restore.service` started `ubuntu-dev` at 4:19:43 PM.

- **Failure.** Both `pve-guests.service` at 4:19:41 PM (`Device /dev/nvidia0 does not exist`) and `pve93-restore.service` at 4:19:52 PM (`Device /dev/nvidia-caps/nvidia-cap2 does not exist`) failed to start CT 110 `docker-main`. With `docker-main` stopped, `immich.alphasecunited.com`, `forgejo.alphasecunited.com`, `booklore.alphasecunited.com` and `dockhand.alphasecunited.com` returned HTTP 502 from Nginx Proxy Manager.
- **Root cause.** `/etc/systemd/system/nvidia-lxc-devices.service` runs `/usr/bin/nvidia-modprobe -c 0 -u -m`. The `-u` flag tells `nvidia-modprobe` to create the Unified Memory device nodes (`/dev/nvidia-uvm`, `/dev/nvidia-uvm-tools`) instead of `/dev/nvidia0` and `/dev/nvidiactl`, and it does not create `/dev/nvidia-caps/nvidia-cap1` or `/dev/nvidia-caps/nvidia-cap2` (which require `-f /proc/driver/nvidia/capabilities/mig/config -f /proc/driver/nvidia/capabilities/mig/monitor` or an `nvidia-smi` call). On [2026-11-06](PVE%209.2.26%20Update%20and%20Node%20Reboots%20-%202026-11-06.md#docker-main-and-the-gpu-driver) a manual `nvidia-smi` run before `pct start 110` masked the bug.
- **Recovery.** At 6:01 PM running `nvidia-smi` on Grey created `/dev/nvidia0`, `/dev/nvidiactl`, `/dev/nvidia-caps/nvidia-cap1` and `/dev/nvidia-caps/nvidia-cap2` and reported `NVIDIA GeForce GTX 1080 Ti, 580.159.03`. At 6:02 PM `pct start 110` succeeded.
- **Verification.**
  - All ten `docker-main` containers came up, and every container with a healthcheck (`bookorbit-app`, `bookorbit-db`, `cadvisor`, `dockhand`, `immich_machine_learning`, `immich_postgres`, `immich_redis` and `immich_server`) reported healthy.
  - Inside CT 110 and inside `immich_server`, `nvidia-smi` reported `NVIDIA GeForce GTX 1080 Ti, 580.159.03`. Inside `immich_machine_learning`, ONNX Runtime listed `['TensorrtExecutionProvider', 'CUDAExecutionProvider', 'CPUExecutionProvider']`.
  - `zpool status -x` on Grey reported `all pools are healthy`.
  - Through Nginx Proxy Manager, `https://immich.alphasecunited.com/api/server/ping`, `https://forgejo.alphasecunited.com/`, `https://booklore.alphasecunited.com/` and `https://grafana.alphasecunited.com/api/health` returned 200, and `https://dockhand.alphasecunited.com/` returned 307.
  - Prometheus reported 48 of 50 active targets up (only the stopped `app-01`'s node and cAdvisor exporters down), zero failing blackbox probes (`probe_success == 0` empty), and zero alerts.

## Open items

- `splunk-siem` is off for now, so nothing is collecting its logs until I start it again.

The two NVIDIA items from this update, the boot unit and the missing `proxmox-default-headers`, closed the same evening in [NVIDIA 580.196.11 and Boot Fix](../../../../../Platforms/Immich/Documentation/Change%20Records/NVIDIA%20580.196.11%20and%20Boot%20Fix%20-%202026-12-23.md).

## Evidence and cleanup

The five node upgrade logs are under [Logs](../../Evidence/PVE%209.3.1%20Update%20and%20Node%20Reboots%20-%202026-12-23/Logs/). After copying them, I deleted `/root/pve93.sh`, `/root/pve93/` and `/etc/systemd/system/pve93-restore.service` from all five nodes, ran `systemctl daemon-reload` on each, and confirmed zero leftovers.
