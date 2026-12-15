# ubuntu-dev Memory to 22 GiB

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Set; takes effect at the next full stop and start  
**Affected systems:** VM 105 `ubuntu-dev` on `grey-server`

## What changed

I raised VM 105's memory from 12 GiB to 22 GiB with `qm set 105 --memory 22528`. Memory hotplug is off on this VM, so the running guest keeps 12 GiB until it is shut down and started again from Proxmox. A reboot from inside the guest does not apply it.

## Capacity check

Before the change, Grey (62 GiB) ran only VM 105 at 12 GiB and CT 110 `docker-main` at 8 GiB, 20 GiB allocated in all, and `free -g` showed 41 GiB available. At 22 GiB the allocation becomes 30 GiB. Ballooning stays off (`balloon: 0`), so the guest holds the full 22 GiB once it starts.

## Verification

`qm config 105` returned `memory: 22528`. `qm pending 105` showed `cur memory: 12288` and `new memory: 22528`.

I still need to power-cycle the VM (`qm shutdown 105` then `qm start 105`, or `qm reboot 105` from Grey), then confirm `qm pending 105` shows nothing pending and `free -g` inside the guest reports about 22 GiB.
