# Trust Zone Cleanup

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, afternoon  
**Status:** Applied and verified.  
**Plan:** [Trust Zone and SSH Access Redesign](../Change%20Plans/Trust%20Zone%20and%20SSH%20Access%20Redesign.md)  
**Previous records:** [Pass 3](Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md), [ubuntu-dev Move to Secure](ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md), [E2B Retirement](../../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md)

The plan held the deletions for a week, until 2026-11-24. I decided to run them the same day, after a recheck of every zone from both sides.

## Recheck before deleting

Each port test was paced a second apart, because the burst of SSH probes I ran first set off UniFi intrusion prevention (see below).

| From | Test | Result |
|---|---|---|
| `docker-blue` (Core, automation) | `ubuntu-dev` 22 open, 3773 closed; Proxmox 8006 closed; HQ-DC01 3389 open | As designed |
| `docker-main` (Core, not automation) | `alpha-prod-01` 22 closed, 9000 open; Proxmox 8006 closed; `ubuntu-dev` 22 closed; HQ-DC01 636 open | As designed |
| `edge-01` (DMZ) | Wazuh 1514 open; `docker-main` 22 closed; `ubuntu-dev` 22 closed | As designed |
| `alpha-prod-01` (Servers) | NPM 443 open; `docker-main` 22 closed; Jedi PC 22 closed | As designed |
| `security-01` (Security) | NPM 443 open; `docker-main` 22 closed | As designed |
| `monitor-01` (Core) | `ubuntu-dev` 9100 open, 22 closed; Proxmox 8006 open | As designed |
| `docker-blue`, the old shared key | `dkadi@edge-01`, `root@purple-server` | Refused |

All 21 port results matched, and all 18 running ssh-mcp profiles answered.

## Intrusion prevention caught my own tests

My first recheck opened TCP 22 on several hosts from `docker-blue` within a second or two. UniFi intrusion prevention (`emerging-scan`, "Scanning Activity") then dropped SSH from `192.168.40.39` to `alpha-prod-01` from 17:53 to about 18:00 UTC, including ssh-mcp's own logins, while the firewall policy, `Allow Automation SSH to AlphaSec-Servers`, matched and allowed the same flows. The flow log shows the same signature hitting `docker-blue` at 11:36 and 12:00 UTC, during passes 2 and 3. It cleared by itself once the probes stopped. Rapid SSH checks from an automation host can trip it; pace them.

## Changes

| Item | Change |
|---|---|
| Backup | `unifi-11.0.102-cleanup-2026-11-17.unf`, 281,600 bytes, SHA-256 `bb0e4451755cd52f4ea2daf415f5e4b32e5a0f93d621de6bc33264ffc08a358a`, on `docker-blue` in `~/backups/unifi/`, mode 0600. It is the only UniFi backup kept; the pass 0, pass 1, pass 2 and move backups are deleted |
| Policies | Deleted all 64 disabled policies. The controller then held 73, all enabled: 67 allows and six blocks. Among them was `Allow VPN Management Access to DMZ`. I first wrote that the VPN therefore could not reach DMZ. That was wrong: the Vpn-to-Dmz zone default is `Allow All Traffic`, as the [Network List Cleanup](Network%20List%20Cleanup%20-%202026-11-17.md) readback showed |
| Names | Renamed the ten `… (Core)` policies to their plain names, which the deleted originals had held |
| Zone | Deleted `AlphaSec-Access` (`7a278763-0a96-472e-9411-7302243fa002`), which held no network and no enabled policy. 13 zones remain |
| Clients | Forgot the client records of `ubuntu-dev`'s old NIC (MAC ending `78:03`, fixed IP `192.168.40.179`) and of `e2b-01` (MAC ending `64:2B`). No client now holds `192.168.40.179` |
| Host backups | Deleted every `*.bak-2026-11-16*` and `*.bak-2026-11-17*` file and backup folder the passes left: 45 on ten Linux guests, `grey-server` and Andor-ParrotOS-PC, two on HQ-DC01, and eleven on `ubuntu-dev`. ssh-mcp configuration copies were shredded |

## After

- Prometheus: 47 of 49 targets up; the two down are on `app-01`, which is off.
- All 18 running ssh-mcp profiles answered.
- [Firewall policies](../../Configuration/firewall.md) and [zones](../../Configuration/zone.md) match the controller.

## Rollback

Restore `unifi-11.0.102-cleanup-2026-11-17.unf` in UniFi. It restores every deleted policy and the zone, and also undoes anything changed after it was taken.
