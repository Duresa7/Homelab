# ubuntu-dev 22 GiB and 8 vCPU

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Applied and verified  
**Affected systems:** VM 105 `ubuntu-dev` on `grey-server`

## What changed

I raised VM 105 from 12 GiB to 22 GiB with `qm set 105 --memory 22528`, and from 6 to 8 vCPUs with `qm set 105 --cores 8`. Neither memory nor CPU hotplug is on for this VM, so both wait for a full stop and start from Proxmox; a reboot from inside the guest does not apply them. At about 6:44 PM EST I ran `qm reboot 105` on Grey as a transient systemd unit, so it would finish after the SSH session from the guest dropped.

## Package updates

Before the restart I brought the guest up to date. `apt-get full-upgrade` (non-interactive, `--force-confold`) exited 0 with 96 upgraded, 2 newly installed, 0 removed and 1 not upgraded: `wazuh-agent`, which stays on its deliberate hold. The run included kernel `7.0.0-48-generic` beside the running `7.0.0-44-generic`, Docker Engine 29.10.2 and containerd 2.4.3, and `/var/run/reboot-required` was present afterwards. `snap refresh` updated `code`, `firefox`, `core24` and `gnome-46-2404`. The same restart applies the new kernel.

## Capacity check

Grey is a Ryzen 7 3700X, 8 cores and 16 threads, with 62 GiB. Before the change it ran only VM 105 at 12 GiB and CT 110 `docker-main` at 8 GiB, 20 GiB allocated in all, and `free -g` showed 41 GiB available. At 22 GiB the allocation becomes 30 GiB. Ballooning stays off (`balloon: 0`), so the guest holds the full 22 GiB once it starts. CPU type stays `host`, one socket.

## Verification

Before the restart, `qm config 105` returned `memory: 22528`, and `qm pending 105` showed `cur memory: 12288` / `new memory: 22528` and `cur cores: 6` / `new cores: 8`.

After the restart, `qm pending 105` showed `cur cores: 8` and `cur memory: 22528` with nothing pending, and `qm status 105` read `running`. Inside the guest, `nproc` returned 8, `/proc/meminfo` showed `MemTotal: 21945660 kB` (21,431 MiB in `free -m`; the rest of the 22,528 MiB goes to firmware and the kernel), `uname -r` read `7.0.0-48-generic`, `/var/run/reboot-required` was gone, and `systemctl is-system-running` returned `running` with no failed units.
