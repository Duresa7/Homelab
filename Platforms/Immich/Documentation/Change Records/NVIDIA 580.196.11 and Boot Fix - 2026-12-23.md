# NVIDIA 580.196.11 and Boot Fix

**Created:** 2026-12-23  
**Last updated:** 2026-12-23

**Implementation date:** 2026-12-23, 6:20 PM to 6:39 PM EST  
**Status:** Complete. `docker-main` starts at boot with the GTX 1080 Ti on an unpatched driver.

I replaced the hand-patched NVIDIA 580.159.03 driver on `grey-server` with NVIDIA's unmodified 580.196.11, installed `proxmox-default-headers`, and fixed `nvidia-lxc-devices.service`. Earlier the same day CT 110 `docker-main` had failed to start after the [PVE 9.3.1 update](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/PVE%209.3.1%20Update%20and%20Node%20Reboots%20-%202026-12-23.md#grey-and-the-docker-main-boot-failure).

## Why

Three separate faults had been hitting the card after kernel updates:

| Fault | Fix |
|---|---|
| Grey ran a patched 580.159.03 source, and the patch itself was no longer on file | 580.196.11 builds without a patch |
| Kernel packages arrived without headers, so DKMS skipped the driver build | `proxmox-default-headers` 2.1.0 |
| `nvidia-modprobe -c 0 -u -m` creates only the modeset and UVM nodes, so `/dev/nvidia0`, `/dev/nvidiactl` and `/dev/nvidia-caps/*` were missing at boot | The unit now also runs `/usr/bin/nvidia-smi`, which creates them |

580.159.03 was also below 580.178.04, the first R580 release with the fixes in [NVIDIA's September 2026 bulletin](https://nvidia.custhelp.com/app/answers/detail/a_id/5861/).

## Build test

Before touching Grey I built 580.196.11, unpatched, in throwaway `debian:trixie` containers on `ubuntu-dev` with GCC 14.2.0. The proprietary modules built against `7.0.14-36-pve` and the opt-in `7.3.9-1-pve`. The first attempt failed on both because the container lacked `libdw.so.1`, which the kernel's `gendwarfksyms` tool needs; adding `libdw-dev` fixed that.

I also installed `proxmox-default-kernel` and `proxmox-default-headers` in one transaction in a container with the driver registered in DKMS. The kernel's post-install hook built and installed the driver without a manual `dkms install`.

## Change

1. Installed `proxmox-default-headers` on Grey: 2 new packages, nothing removed.
2. Downloaded `NVIDIA-Linux-x86_64-580.196.11.run`. Its SHA-256 matched NVIDIA's published `ffc99e852d31cc0d01d246a35374c8ff18035b4adb328ead4cd06ef878dac57e`.
3. Ran it on Grey with `--silent --dkms --kernel-module-type=proprietary --no-x-check --no-questions --allow-installation-with-running-driver --skip-module-load --no-rebuild-initramfs`. It exited 0. I ran `dkms install` for the fallback kernel `7.0.14-28-pve` as well.
4. Added `ExecStart=/usr/bin/nvidia-smi` to [`nvidia-lxc-devices.service`](../../Configuration/nvidia-lxc-devices.service).
5. Ran the same file inside CT 110 with `--silent --no-kernel-modules --no-kernel-module-source --no-dkms --no-x-check --no-questions --allow-installation-with-running-driver`. It exited 0, and no 580.159.03 library was left in `/usr/lib/x86_64-linux-gnu`.
6. Shut down CT 110 and VM 105 cleanly and rebooted Grey at 6:25:31 PM. The running driver stayed loaded until then, so `docker-main` was up through steps 1 to 5.

## Verification

- Grey booted at 6:26:09 PM and loaded module 580.196.11. `nvidia-lxc-devices.service` finished at 6:27:46 PM, and all seven device nodes existed.
- `pve-guests` started CT 110 by itself at 6:28:15 PM. A one-time unit started VM 105 `ubuntu-dev`, which has no `onboot`, at 6:28:21 PM.
- `dkms status` listed 580.196.11 as installed for `7.0.14-28-pve` and `7.0.14-36-pve`. Grey had no failed units, and the cluster had five of five votes.
- Every `docker-main` container was running, and every one with a healthcheck was healthy.
- `nvidia-smi` in `immich_server` and `immich_machine_learning` reported the GTX 1080 Ti on 580.196.11.
- In `immich_server`, a 5-second 1080p test pattern encoded with `hevc_nvenc` through `hwupload_cuda` and `scale_cuda`, exit 0.
- `immich_machine_learning` answered a CLIP text request with 200 in 2.3 seconds, and GPU memory rose from 3 MiB to 1,599 MiB.
- Prometheus had 48 of 50 targets up with no alerts and no failing probes. The two down belong to the stopped `app-01`.

I deleted the installer, the saved copy of the old patched source and the one-time unit from Grey afterwards.

## Open items

- The automatic build is proven in a container, not yet on Grey. After the next kernel update I need to check that `dkms status` lists the new kernel before rebooting.
- R580 is the last branch for Pascal, and [NVIDIA ends its security updates in October 2028](https://nvidia.custhelp.com/app/answers/detail/a_id/5676/). NVIDIA's Debian 13 repository starts at 590, so each new 580 release is a manual install on Grey and in CT 110.

## Evidence

The reboot log and both build logs are retained locally under `Platforms/Immich/Evidence/NVIDIA 580.196.11 and Boot Fix - 2026-12-23/Logs/`. I did not keep a separate transcript of the install steps.
