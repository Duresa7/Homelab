# E2B 01 Archived Guest

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

This is the last detail block that [Galaxy VMs](../../../../Operations/Inventory/Galaxy/VMs.md) held for VM 113 `e2b-01` before I destroyed it on 2026-11-17. The guest, its two volumes, its NPM hosts, DNS names, Wazuh agent, ssh-mcp profile and Ansible entries are gone; see the [E2B retirement](../../../Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).

## VM 113 - e2b-01 (destroyed 2026-11-17)

I built this guest on 2026-11-11 for the [E2B](../../../../Archive/Platforms/E2B/README.md) Embed trial, which runs untrusted agent code in Firecracker microVMs nested inside it. Ubuntu 26.04.1 LTS on kernel `7.0.0-43-generic`, installed from `ubuntu-26.04.1-live-server-amd64.iso` with an autoinstall seed, with the Linux host baseline, Docker Engine 29.9.3, the Wazuh agent (ID `022`) and the `e2b_guard` nftables table. No desktop environment and no monitoring exporter. ssh-mcp reaches it as `e2b_01`.

q35, OVMF with a 4 MiB EFI disk, `cpu: host` for nested KVM (`/dev/kvm` present in the guest), 8 cores, 16384 MiB with ballooning off, `virtio-scsi-single`. Disks: `local-lvm:vm-113-disk-0` (EFI, 4M) and `vm-113-disk-1` (300 GiB since 2026-11-11, grown online from 120 GiB; `discard`, `iothread`, `ssd`, `cache=writeback`). `virtio` on `vmbr0`, VLAN 80, `firewall=1`. Static `192.168.80.30/24` in netplan on `ens18`, gateway and resolver `192.168.80.1`. QEMU agent on, `onboot=0` for the trial, no installation media attached. Embed reserves 3072 hugepages (6 GiB) of its memory for sandboxes.

[e2b-01 Provisioning](../../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md), [Embed Trial Deployment](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).
