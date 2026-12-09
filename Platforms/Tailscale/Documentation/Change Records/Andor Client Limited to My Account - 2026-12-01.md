# Andor Client Limited to My Account

**Created:** 2026-12-01  
**Last updated:** 2026-12-01

**Date of work:** 2026-12-01, about 11:35 AM

Since the [client install](Andor%20Client%20Install%20-%202026-11-30.md), Tailscale on [Andor](../../../../Infrastructure/Hardware/Workstations/Andor.md) had run unattended. It stayed on the tailnet whoever was signed in to Windows, so that the T3 Code server stayed reachable. T3 Code now runs only while `dures` is signed in, so unattended mode no longer bought anything. I want Tailscale to be mine only on that PC: up while I am signed in as `dures`, and out of sight and out of reach for the second, standard local account.

The Windows client cannot be installed for one user. The MSI is per-machine and `tailscaled` runs as `LocalSystem`, so the changes below limit who can use and see it, not where it is installed.

## Changes

| Change | Before | After |
|---|---|---|
| `UnattendedMode` machine policy | `always` | `never` |
| Client `ForceDaemon` pref | `true` | `false` |
| Tray app at sign-in | `Startup\Tailscale.lnk` in the all-users Start Menu | Same shortcut in `dures`'s own Startup folder only |
| Start Menu entry | `Tailscale.lnk` in the all-users Start Menu | Same shortcut in `dures`'s own Start Menu only |
| `C:\Program Files\Tailscale` | Default permissions | Inherited deny of read and execute for the standard account's SID, `(OI)(CI)(DENY)(RX)` |
| Firewall rule `Tailnet-Block-Standard-Account` | Enabled | Unchanged |

`tailscale set --unattended=false` exited `0` but `ForceDaemon` still read `true`, with the policy already at `never`. After `Restart-Service Tailscale`, which took Andor off the tailnet for a few seconds, the pref read `false`. Andor's login was made from my tray on 2026-11-30, so the client belongs to my Windows account.

The deny entry does not touch the service, which runs as `LocalSystem`. It stops the other account from starting `tailscale-ipn.exe` or `tailscale.exe`.

The firewall rule stays because signing out is what takes the tailnet down. If I lock the PC or switch users, my session stays signed in, the tailnet stays up, and the rule is what keeps the other account off it.

## Verification, about 11:40 AM

- `tailscale syspolicy list` showed `UnattendedMode` `never` from the device policy, and `tailscale debug prefs` no longer showed `ForceDaemon` as `true`.
- `tailscale status` listed Andor as `100.91.148.97` with its peers. The only `tailscale-ipn` process was in session 1, my console session.
- Neither shortcut is left in the all-users Start Menu, and both are in `C:\Users\dures\AppData\Roaming\Microsoft\Windows\Start Menu\Programs`.
- `icacls` showed the deny entry on the folder and, inherited, on `tailscale-ipn.exe`.
- `tailscale serve status` still showed `https://andor.<REDACTED_TAILNET>.ts.net (tailnet only)` proxying to `http://127.0.0.1:3773`. From ubuntu-dev that address returned HTTP 200 with certificate verification passing.
- `Tailnet-Block-Standard-Account` read enabled, outbound, block.

## What is left visible

Tailscale still appears in **Settings > Apps** for every account, because Windows lists per-machine apps for all users. Hiding it there would hide it from me as well. A standard account cannot uninstall it.

## Open items

- I still need to see Andor go offline in the admin console after a full sign-out from `dures`, and reconnect on the next sign-in.
