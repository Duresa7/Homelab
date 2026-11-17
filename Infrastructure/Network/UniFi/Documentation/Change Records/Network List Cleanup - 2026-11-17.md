# Network List Cleanup

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, about 14:07 to 14:40 EST  
**Status:** Applied and verified, except the two paths I could not test from here (see Tests).  
**Previous record:** [Trust Zone Cleanup](Trust%20Zone%20Cleanup%20-%202026-11-17.md)  
**Affected systems:** UniFi Network 11.0.102 firewall policies and Network Lists; `ubuntu-dev`'s E2B client settings

## Decisions

I wanted fewer policies and addresses kept in one place, using what UniFi offers. What it offers set the limits:

- A policy side takes one zone, at most one address list and at most one port list. Lists keep an address in one place but never merge two policies; only zone membership or a wider policy does.
- UniFi keeps VPN networks in the built-in Vpn zone. A dry run of moving the Management Access VPN into `AlphaSec-Admin` was refused before anything changed, so its own policies stay.
- The Objects page (Object Manager, OON policies) sets Internet, routing and QoS behaviour for client groups. It has no port matching and does not replace zone policies between server networks.

From those I chose:

1. **Lists only for sets of two or more hosts** that several policies name: the automation hosts, the Proxmox nodes, the domain controllers and the Security hosts. Single hosts stay typed into each policy. Delete every list nothing uses.
2. **Seven merges**, each accepting a little extra reach: the extra port or protocol listed in the table below.
3. **The Management Access VPN gets the Admin zone's reach**, through its own policies.
4. **Renames** to the `AG-` and `PG-` pattern.
5. **Intrusion prevention stays as it is**, with no exemption for the automation hosts. I space my own SSH checks about a second apart instead.
6. **E2B leftovers on `ubuntu-dev` go**; the `e2b-sandbox` skill stays in my `ai-configs` repository as it is.

## Backup

`unifi-11.0.102-lists-2026-11-17.unf`, taken at 14:06:56 EST before the first change, 268,352 bytes, SHA-256 `3541e6d25a71802bd124501769f3120cab507b06699d52e802957ab96bd86702`, on `docker-blue` in `~/backups/unifi/`, mode 0600. The cleanup backup from earlier in the day stays beside it.

## Changes

### Network Lists, 22 to 12

| List | Change |
|---|---|
| `AG-Automation-Hosts` | Added `192.168.40.36` (`ansible-01`) beside `192.168.40.39` (`docker-blue`) |
| `AG-Observability-Hosts` | Renamed `AG-Security-Hosts` |
| `PG-Egress-Web` | Renamed `PG-Egress`; added 123 |
| `Wazuh Ports`, `App Access` | Renamed `PG-Wazuh`, `PG-App-Web` |
| Deleted | `AG-Monitor-Collector`, `AG-Reverse-Proxy`, `AG-Galaxy-PXE-Service`, `AG-Security-Stack`, `AG-Identity-Servers`, `AG-PAW`, `Proxmox-Admin-Ports`, `PG-Printing`, `PG-Windows-Admin`, `PG-NTP`. Before deleting, I searched every policy, predefined ones included, and the OON policies for their IDs and found none |

### Policies, 73 to 67

| Merge | Kept policy, now | Deleted | Extra reach accepted |
|---|---|---|---|
| Security egress | `Allow Security Hosts Egress`, TCP+UDP `PG-Egress` | `Allow Observability NTP Egress` | UDP 80 and 443, TCP 123 to the Internet |
| Core egress | `Allow NPM and monitor-01 Egress`, TCP+UDP `PG-Egress` | `Allow NPM and monitor-01 NTP Egress` | The same |
| Identity egress | `Allow Identity Egress`, TCP+UDP 80, 443, 123 | `Allow Identity NTP Egress` | The same |
| monitor-01 to Proxmox | `Allow monitor-01 to Proxmox monitoring`, 9100, 8006, 3493 to `AG-Proxmox-Nodes` | `Allow monitor-01 to Proxmox NUT` | NUT 3493 to the three nodes other than `grey-server` and `red-server` |
| docker-blue to Identity | `Allow docker-blue to Identity SSH and RDP`, TCP+UDP 22 and 3389 to `.10`, `.11`, `.12`, `.20` | `Allow docker-blue to Identity SSH` | SSH to HQ-WS001; UDP 22 |
| NPM to Security web | `Allow NPM to Security web UIs`, 443 and 8000 to `AG-Security-Hosts` | `Allow NPM to splunk-siem web UI` | 443 to `splunk-siem`, 8000 to `security-01` |
| Galaxy PXE | `Allow Server-Provision to Galaxy PXE`, TCP+UDP 8080 and 69 | `Allow Server-Provision to Galaxy TFTP` | TCP 69, UDP 8080 |

Each merge edited the policy that stayed before deleting the other, so no path closed in between. The egress block policies stayed at index 10002 under their allows.

The Management Access VPN:

- `Allow VPN to Identity RDP` became `Allow VPN to AlphaSec-Identity`, all traffic.
- `Allow VPN to Untrusted` is new: all traffic from the Management Access network to Untrusted, with flow logging on.
- No DMZ policy was needed. The predefined Vpn-to-Dmz zone default reads `Allow All Traffic`. The [Trust Zone Cleanup](Trust%20Zone%20Cleanup%20-%202026-11-17.md) record wrongly said the VPN could not reach DMZ, and I corrected it.
- The VPN now reaches every zone `AlphaSec-Admin` reaches.

The lists replaced typed-in addresses in eleven policies:

- `AG-Automation-Hosts` is the source of the five automation SSH policies.
- `AG-Proxmox-Nodes` is used in five policies:
  - `Allow Galaxy nodes to Wazuh - Security-A` and `Allow Proxmox Nodes to Galaxy PXE` (source);
  - `Allow monitor-01 to Proxmox monitoring`, `Allow Automation to Proxmox SSH` and `Allow ansible-01 to Proxmox GUI` (destination).
- `AG-Domain-Controllers` is the destination of `Allow docker-main to Identity LDAPS`.
- `AG-Security-Hosts` is the destination of `Allow monitor-01 to Security exporters` and `Allow NPM to Security web UIs`.
- The egress pair already used it.

Renames:

- The Security egress block became `Block Security Hosts Other External Egress`.
- `Allow docker-blue and ansible-01 SSH to Admin` became `Allow Automation SSH to Admin`.
- `Allow VPN to AlphSec-Mgmt`, `Allow VPN to AlphSec-Servers` and `Allow AlphSec-Servers to Wazuh - Security-A` are now spelled `AlphaSec`.

The controller then held 67 policies, all enabled: 61 allows and six blocks. [Firewall policies](../../Configuration/firewall.md#policy-inventory) lists them.

### ubuntu-dev

I deleted line 2 of `~/.bashrc`, which loaded `~/.config/e2b/env` for the retired `e2b-01`, then shredded the file and removed its folder. The `e2b-sandbox` skill in `ai-configs` still describes the server: `SETUP.md` links the old `Platforms/E2B` path at line 35 and tunnels to `dkadi@192.168.80.30` at line 138, and the skill is still linked into `~/.claude/skills` and `~/.claude_alt/skills`.

## Tests

The tests ran after the change, spaced 1.2 seconds apart. "Open" means a TCP connection completed, "refused" means the firewall passed it to a host with no listener, and "timed out" means it was dropped.

| From | Test | Result |
|---|---|---|
| `docker-blue` | SSH to `alpha-prod-01`, `edge-01`, `security-01`, `grey-server`, HQ-DC01 and `ubuntu-dev`; HQ-DC01 3389; `security-01` 3000 | All open |
| `docker-blue` | `grey-server` 8006 | Timed out, as designed |
| `ansible-01` | `purple-server` 22 and 8006; `alpha-prod-01`, `ubuntu-dev` and `splunk-siem` 22 | All open |
| `monitor-01` | `purple-server` 9100, `grey-server` 3493, `blue-server` 8006, `splunk-siem` 9100, `ubuntu-dev` 9100, `1.1.1.1` 443 | All open |
| `monitor-01` | `1.1.1.1` 22 | Timed out, as designed |
| `docker-network` (NPM) | `security-01` 443, `splunk-siem` 8000, `1.1.1.1` 443, NTP to `162.159.200.1` | Open; NTP answered |
| `docker-network` (NPM) | `security-01` 8000 | Refused: the merge passes it, and nothing listens there |
| `docker-network` (NPM) | `1.1.1.1` 22 | Timed out, as designed |
| `security-01` | `1.1.1.1` 443, NPM 443, NTP | Open; NTP answered |
| `security-01` | `1.1.1.1` 22 | Timed out, as designed |
| HQ-DC01 | `1.1.1.1` 443 and 80, NTP | Open; NTP answered |
| HQ-DC01 | `1.1.1.1` 22 | Timed out, as designed |
| `docker-main` | HQ-DC01 636 | Open |
| `docker-main` | `alpha-prod-01` 22 | Timed out, as designed |
| `grey-server` | Wazuh 1514; `ansible-01` 8080 | Open |
| Prometheus on `monitor-01` | Targets | 47 of 49 up; the two down are on `app-01`, which is off, as before |

Not tested:

- **Server-Provision PXE:** no host was on VLAN 5.
- **Management Access VPN:** no VPN client was connected. Its new reach rests on the policy readback and the zone defaults.

Two results looked like failures but are not caused by this change:

- **The second domain controller:** `docker-main` timed out on `192.168.65.11` 636. From `ubuntu-dev` in `AlphaSec-Admin`, which may reach everything, `.11` answered neither ping nor 389, 636 or 3389, so it is off.
- **Windows exporter:** `monitor-01` timed out on HQ-DC01 9182, and so did `ubuntu-dev`. Prometheus has no target on 9182. `Allow monitor-01 to Windows Exporter` opens a port nothing serves or scrapes.

## Notes for next time

- `unifi_update_firewall_policy` applied a change sent with `confirm: false`, which should only have previewed it. That change was one I meant to make, so I left it. Don't use this tool's preview to try out a change.
- `Allow VPN to AlphaSec-Identity` came back with "Controller accepted the request but did not apply changes to: destination", yet the readback showed the new destination. Read back before retrying.
- `unifi_list_oon_policies` returned none, and the Objects page opened on its create form. That was right: I had deleted the two OON policies, `QoS for D` and `IK-user Family`, myself that day.

## Open items

- ~~The Vpn zone default also lets FamilyVPN and Game-Access reach Internal and Dmz.~~ Closed the same day: I deleted both VPN servers, which were disabled and named by no policy. Management Access is now the only network in the Vpn zone.

## Follow-up: Windows exporter policy deleted

After the tests above I decided to delete `Allow monitor-01 to Windows Exporter` (`b9a77a31-6e87-461e-a169-79cf2aeddbcd`), TCP 9182 from `monitor-01` to `.10`, `.11` and `.12`. No exporter answered on that port and Prometheus had no target for it. I took a backup first: `unifi-11.0.102-winexporter-2026-11-17.unf`, 15:13:54 EST, 265,088 bytes, SHA-256 `2b3b5ca8609aa932c45e843e579f40a70c591065132c5e7282082a260f87b647`, on `docker-blue` in `~/backups/unifi/`, mode 0600. Once no policy, predefined ones included, referenced `PG-Windows-Exporter`, I deleted it too. The controller then held 66 policies (60 allows, six blocks) and 11 Network Lists.

## Rollback

Restore `unifi-11.0.102-winexporter-2026-11-17.unf` to undo only the Windows exporter deletion, or `unifi-11.0.102-lists-2026-11-17.unf` to bring back the 73 policies and 22 lists. Either one also undoes anything changed after it was taken. For the E2B client, recreate `~/.config/e2b/env` from the skill's `SETUP.md`.
