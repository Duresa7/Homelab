# HAOS and Surface Kiosk Deployment

**Created:** 2026-12-19  
**Last updated:** 2026-12-19

**Status:** Planned, nothing built  
**Target:** A new Home Assistant OS VM on `green-server`, plus the Surface Pro (Model 1796) rebuilt as a wall display  
**Owner:** Home Assistant  
**Affected systems:** `green-server`, UniFi (IoT 20 and Trusted 10, firewall policies, local DNS), the Surface Pro, the `ssh-access` host list, the Galaxy inventories

## Decisions

| Question | Decision | Why |
| --- | --- | --- |
| Where Home Assistant runs | HAOS as a Proxmox VM on Galaxy. The Surface only displays it | A tablet gets moved, rebooted and unplugged, and its battery can fail. Automations and device pairings should not go down with it. Bare-metal HAOS has no desktop or browser, so it could not show its own dashboard anyway |
| Node | `green-server`, about 2 vCPU, 4 GiB and 32 GiB on `local-lvm` | Green is mostly idle (HQ-DC01 and `security-01`). I chose it knowing it has no UPS and logged 25 failure lines in an online memory test on 2026-09-20 ([memory-failure record](../../../../Infrastructure/Compute/Galaxy/Documentation/Troubleshooting/Memory%20Test%20Failures%20on%20green-server%20-%202026-09-20.md)) |
| HA network | Primary NIC on IoT (20), `192.168.20.0/24` | The Wi-Fi devices join `Kadi-IoT`, and mDNS and SSDP discovery only work on the same segment. The Nest Learning Thermostat already sits on IoT at `192.168.20.135` |
| Display network | The Surface stays on Trusted (10) | It is a household display. A UniFi policy lets Trusted reach the HA VM on TCP 8123 and nothing else on IoT |
| Tablet OS | Wipe Ubuntu and install Ubuntu with Ubuntu Frame, the `linux-surface` kernel and `iptsd` | The 1796 touchscreen is Intel IPTS, which needs `linux-surface` and `iptsd`. A stock-kernel kiosk distro would likely leave the panel untouchable |
| Kiosk login | HA `trusted_networks` auth provider maps the Surface's fixed Trusted address to a non-admin `kiosk` user | No password stored on the tablet, and the tablet cannot change the configuration |
| Idle behavior | Dim after a few minutes idle, full brightness on touch | Easier on the panel and the battery |
| Battery | Surface UEFI battery limit, which caps charge at 50% | It stays plugged in around the clock, which swells these batteries |
| Remote access | LAN only for now | No Tailscale node or tunnel for HA yet |
| Devices | Wi-Fi and cloud devices; no Zigbee, Z-Wave or Thread radio | No USB passthrough to the VM is needed |

## Phases

### Phase 0: Pre-checks

1. Read Green's free memory and `local-lvm` usage with `free -g` and `pvesm status`, and pick a free VMID.
2. Confirm in the Surface UEFI that the battery limit option is present on this model and firmware.
3. Confirm the Surface's current address and that nothing else on it needs keeping before the wipe.

### Phase 1: HAOS VM

1. Create the VM on `green-server` from the official HAOS `qcow2` image: OVMF (UEFI), q35, VirtIO SCSI, one NIC on bridge `vmbr0` tagged VLAN 20, `onboot=1`.
2. Give it a UniFi fixed IP on IoT and a local DNS record, then finish onboarding at `http://<address>:8123`.
3. Create my admin account per the standard application accounts, then the non-admin `kiosk` user.
4. Update `Nodes.md`, `Galaxy Inventory.md`, `VMs.md`, `Services.md` and the `ssh-access` host list.

### Phase 2: UniFi

1. Add a policy from Trusted to the HA VM's address on TCP 8123. Nothing else from Trusted into IoT.
2. Give the Surface a fixed IP on Trusted, since `trusted_networks` keys on it.
3. Read both back through the API before relying on them.

### Phase 3: Surface

1. Set the UEFI battery limit.
2. Install Ubuntu, the `linux-surface` kernel and `iptsd`, and check touch on a plain desktop before going further.
3. Install Ubuntu Frame and a kiosk browser pointed at the HA dashboard, with auto-login.
4. Configure screen dimming on idle and wake on touch.
5. Apply the applicable parts of the [Linux Host Baseline Standard](../../../../Security/Hardening/Linux-Host-Baseline-Standard.md), then remove the old `surface_pro` profile leftovers and the Mesh Agent, which the 2026-12-14 app retirement still lists.

### Phase 4: Verify

- The Surface boots straight into the dashboard with no login prompt, and touch works.
- The `kiosk` user cannot open Settings.
- A reboot of the Surface leaves HA running, and a reboot of the HA VM brings the kiosk back on its own.
- The battery holds at or below 50% after a day on the charger.

## Open items

- I still need to decide the first dashboard and the first Wi-Fi devices to add.
- Green has no UPS, which the root TODO already tracks. HA loses power along with it.
