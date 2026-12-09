# Andor Client Install

**Created:** 2026-11-30  
**Last updated:** 2026-11-30

**Date of work:** 2026-11-30, about 12:40 PM

I installed the Tailscale client on [Andor](../../../../Infrastructure/Hardware/Workstations/Andor.md), my Windows 11 Pro admin desktop on Secure at `192.168.50.102`. I first meant it to join as one of my own devices, like Jedi PC, up only while I am signed in to Windows. Later the same day I rejoined it as `tag:andor`, running unattended, so the T3 Code server I run there stays reachable whoever is signed in, and the other account still gets nothing from the tailnet: [Rejoined as a tagged machine](#rejoined-as-a-tagged-machine). On 2026-12-01 I turned unattended mode off again and hid the client from the other account: [Andor Client Limited to My Account](Andor%20Client%20Limited%20to%20My%20Account%20-%202026-12-01.md).

## Why the client is locked down

Andor has a second, standard local account, and that account was signed in at the console while I did this. A device that joins as mine gets everything my devices get: every port on `tag:server`, `tag:dev` and `tag:router`, and Tailscale SSH as `root` with `accept` and no re-check. If Tailscale stayed connected for whoever sits at the machine, that account would have root on every server.

On Windows, Tailscale serves only the Windows user who signed it in, unless unattended mode is on. I set two machine policies before installing, so neither setting can be changed from the tray:

| Policy, under `HKLM\SOFTWARE\Policies\Tailscale` | Value | Effect |
|---|---|---|
| `UnattendedMode` | `never` | The tailnet is up only while I am signed in to Windows and to Tailscale |
| `UseTailscaleSubnets` | `never` | Andor is always on the LAN, so it reaches 192.168.1.0/24 and NPM directly rather than through a router. This is the setting I turned off by hand on Jedi PC |

## Install

Over ssh-mcp as `dures`, I downloaded `tailscale-setup-latest-amd64.msi` from `pkgs.tailscale.com/stable`. `Get-AuthenticodeSignature` read `Valid`, signed by `Tailscale Inc.`. `msiexec /i ... /qn /norestart` exited `0`, and I deleted the installer afterwards. The `Tailscale` service is `Running` and `Automatic`, `tailscale version` printed 1.104.7, the same as every other machine I installed, and both policy values read back.

## State afterwards

The installer started the tray app in the console session, which was the other account's, so that session holds the client. `tailscale status` from my SSH session returned `401 Unauthorized: Tailscale already in use by` that account. The client is logged out and nothing joined the tailnet.

At 3:48 PM I signed in to Windows as `dures` on the console. The other account's session showed `Disc`, but its tray app still held the client, so my tray reported Tailscale in use by that account. I stopped that one `tailscale-ipn` process, leaving the session itself alone. Afterwards the only tray app was mine, in session 2, and `tailscale status` from my SSH session read `Logged out.` instead of the 401.

## Rejoined as a tagged machine

At 3:52 PM Andor joined from my tray as one of my own devices, `100.91.148.97`. A device of mine running unattended would hand my access, root Tailscale SSH included, to anyone at the console, so I tagged it instead.

**Policy, about 4:00 PM.** I added `tag:andor`, owned by `autogroup:admin`, and one grant: my devices and `tag:dev` reach `tag:andor` on TCP 3773 only. Nothing grants `tag:andor` anything, so it has no outbound access over the tailnet. I added the policy's first `tests` block: `tag:dev` must reach `tag:andor:3773` and must not reach its ports 22 or 3389, and `tag:andor` must not reach SSH on `tag:server`, `tag:dev` or `tag:router`, `tag:dev:3773`, or 443 on 192.168.1.1 and 192.168.85.2. Tailscale validated it. A copy with one test reversed failed with `want: Accept, got: Drop`, so the tests are evaluated. I applied it and read it back. The file is [policy.hujson](../../Configuration/policy.hujson).

**Machine policies.** Under `HKLM\SOFTWARE\Policies\Tailscale`, read back with `tailscale syspolicy reload`:

| Policy | Value | Effect |
|---|---|---|
| `UnattendedMode` | `always` | Runs as a service for whoever is signed in, or nobody. Was `never` |
| `AlwaysOn.Enabled` | `1` (DWORD) | The client cannot be disconnected from the tray |
| `AllowIncomingConnections` | `always` | Keeps port 3773 reachable over the tailnet |
| `UseTailscaleSubnets` | `never` | Unchanged |
| `AdminConsole`, `PreferencesMenu`, `NetworkDevices`, `ExitNodesPicker`, `RunExitNode`, `TestMenu` | `hide` | Those tray menu items are gone |

`RunExitNode` takes `show` or `hide`; `never` read back as `show`.

**Tagging.** `tailscale up --reset --unattended --advertise-tags=tag:andor --hostname=andor --accept-routes=false` with a single-use, pre-approved `tag:andor` key kept the existing login, so the key went unused and I deleted it. I set the device's tags to `tag:andor` through the API and disabled its key expiry. `tailscale status` on Andor then showed itself as tagged with three peers, the devices allowed to reach it, instead of the whole tailnet.

**Verification, about 4:05 PM.** From ubuntu-dev over the tailnet, `100.91.148.97:3773` returned HTTP 200, and ports 22, 3389 and 445 were blocked. From Andor, TCP connections over the tailnet to ubuntu-dev on 22 and 3773, docker-admin on 22, ts-router-01 on 22 and aperture on 22 were all blocked.

## Same reach as ubuntu-dev

At about 4:20 PM I gave `tag:andor` what `tag:dev` has: SSH on `tag:server` and `tag:router`, as `root` or any non-root user, in `accept` mode. My devices reach every port on Andor, as they do on ubuntu-dev, and ubuntu-dev keeps TCP 3773 only.

Tailscale SSH trusts the machine, so with unattended mode the other local account would get that access too. **Before** the policy change I added an outbound Windows Firewall rule on Andor:

| Rule | Value |
|---|---|
| Name | `Tailnet-Block-Standard-Account` |
| Direction and action | Outbound, block, every profile |
| Remote addresses | `100.64.0.0/10` and `fd7a:115c:a1e0::/48` |
| Local user | That account's SID only, through `-LocalUser` |

The account is a standard user and cannot change firewall rules. Tailscale's own traffic runs as `LocalSystem`, so the rule does not affect the client, and the DNS Client service resolves names for every account, so name lookups still work.

**Policy.** The live policy matched the tracked file before the change. In the new version, the tests require `tag:andor` to reach `tag:server:22` and `tag:router:22`, and still deny it `tag:server:443`, `tag:dev:22`, `tag:dev:3773` and 443 on 192.168.1.1 and 192.168.85.2. Tailscale validated it with no errors, and I applied it.

**Testing the rule.** I could not sign in as the other account, so I tested the same kind of rule against my own account. From my SSH session as `dures`, a TCP connection to grey-server's `100.120.180.41:22` succeeded. With a temporary copy of the rule scoped to my SID, the connection failed. After I removed the copy, it succeeded again. Only `Tailnet-Block-Standard-Account` remained.

**Host keys.** I appended the 17 tagged machines to `C:\Users\dures\.ssh\known_hosts`, under name, MagicDNS name and 100.x address. These were the lines verified on ubuntu-dev the same afternoon; the fingerprint list matched before I copied it. Run from inside my ssh-mcp session, `ssh.exe` stayed open after the remote command finished, waiting on a stdin that never closed. `-n` fixed it. That is ordinary OpenSSH behaviour for a scripted call, not anything Andor-specific, and an interactive `ssh` from a terminal needs nothing extra.

**Verification.** `ssh -n -o BatchMode=yes -o StrictHostKeyChecking=yes` from Andor by short name returned the hostname and `root` on all 16 root targets, and `dkadi` on docker-admin. The connections used Tailscale SSH's `none` authentication, so no key was involved. From ubuntu-dev, `http://100.91.148.97:3773/` still returned HTTP 200.

## HTTPS for T3 Code

At about 4:25 PM I turned on HTTPS for the tailnet through the API's tailnet settings, and `httpsEnabled` read back `true`. I kept the existing tailnet name. Changing it later would break the certificates already issued.

I added `tcp:443` to the grant that lets `tag:dev` reach `tag:andor`, and `tag:andor:443` to that test's accept list. My devices already reach every port on Andor. The live policy matched the tracked file, Tailscale validated the new version with no errors, and I applied it.

On Andor, `tailscale serve --bg http://127.0.0.1:3773` printed `https://andor.<REDACTED_TAILNET>.ts.net (tailnet only)` proxying to `http://127.0.0.1:3773`. The configuration lives in `tailscaled`'s state, so it survives a restart. It is `serve`, not `funnel`: nothing outside the tailnet can connect, and the name resolves to a 100.x address that the internet cannot route to.

From ubuntu-dev, the first request returned HTTP 200 with certificate verification passing. The certificate is issued by Let's Encrypt `YE2` for `CN=andor.<REDACTED_TAILNET>.ts.net`, valid from 2026-11-30 to 2027-02-28, and `tailscaled` renews it. That name is now in the public Certificate Transparency logs. `tailscale serve --https=443 off` turns the proxy off.

## Open items

- Closed on 2026-12-01: unattended mode is off again, and the other account can no longer start the tray app at all. [Andor Client Limited to My Account](Andor%20Client%20Limited%20to%20My%20Account%20-%202026-12-01.md).
