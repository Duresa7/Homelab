# Tailscale

**Created:** 2026-11-26  
**Last updated:** 2026-12-29

Tailscale is my remote-access overlay. Devices join one tailnet, the hosted coordination server hands each one keys, its peer list and the policy, and traffic then runs device to device over WireGuard, falling back to Tailscale's DERP relays only when no direct path exists. I use it for Tailscale SSH: from any of my devices I type `ssh root@grey-server` and the policy file, not an SSH key, decides whether the login is allowed. Two subnet routers carry the gear that cannot run Tailscale.

Since 2026-11-26 every running Linux server I meant to include is on it. The UniFi `Management Access` WireGuard server still runs; I retire it once my travelling devices have used the tailnet for a while. Why Tailscale, and what it would and would not replace, is in the [Network and SSH Access Audit](../../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md).

## Current State

| Item | Value |
|---|---|
| Tailnet | Owned by my personal Google account, the only user and the Owner. Created 2026-11-13. MagicDNS on, names under `<REDACTED_TAILNET>.ts.net` |
| Policy | [policy.hujson](Configuration/policy.hujson), applied through the API after Tailscale validated it |
| Client version | 1.104.7 on every machine I installed, from `pkgs.tailscale.com/stable`; `aperture` reports 1.105.0 |
| Split DNS | `alphasecunited.com` to 192.168.1.1, the UniFi gateway |
| Subnet routes | `192.168.1.0/24` and `192.168.85.2/32`, from both routers, auto-approved, SNAT on |
| Management | The admin console, or the Tailscale app on my Executor Cloud organization, which wraps the Tailscale API (devices, keys, policy, DNS) |
| HTTPS | On since 2026-11-30, for `tailscale serve` on Andor: `https://andor.<REDACTED_TAILNET>.ts.net` proxies to the T3 Code server on `127.0.0.1:3773`, reachable only inside the tailnet. Rookie has a certificate too since 2026-12-24, for `https://rookie.<REDACTED_TAILNET>.ts.net`, also tailnet-only. Every certificate puts the machine's full name, tailnet name included, in the public Certificate Transparency logs, so I issue one only where I need it |
| Tailnet Lock | Off, by decision for now |
| Auth keys | Every rollout join key was single-use or revoked. One older key remains: `Executor MCP`, created 2026-11-19 with the Executor app's OAuth client, reusable, untagged, not pre-approved, expiring 2027-02-17 |

## Machines

Read from the API on 2026-11-26.

| Machine | Kind | Tags | Tailnet IP | LAN IP |
|---|---|---|---|---|
| Jedi PC | Client device, Windows, key expiry disabled | mine | 100.71.86.8 | 192.168.50.241 |
| aperture | Aperture trial node, key expiry on | mine | 100.111.188.84 | n/a |
| ubuntu-dev | VM 105, MagicDNS on | `tag:dev` | 100.120.18.76 | 192.168.50.179 |
| grey-server | Proxmox node | `tag:server` | 100.120.180.41 | 192.168.70.10 |
| purple-server | Proxmox node | `tag:server` | 100.117.151.107 | 192.168.70.11 |
| blue-server | Proxmox node | `tag:server` | 100.81.62.115 | 192.168.70.12 |
| red-server | Proxmox node | `tag:server` | 100.108.20.81 | 192.168.70.13 |
| green-server | Proxmox node | `tag:server` | 100.101.155.105 | 192.168.70.14 |
| docker-main | CT 110 | `tag:server` | 100.85.32.55 | 192.168.40.35 |
| docker-blue | CT 108 | `tag:server` | 100.74.220.49 | 192.168.40.39 |
| media-01 | CT 842 | `tag:server` | 100.106.134.74 | 192.168.40.42 |
| ansible-01 | CT 100 | `tag:server` | 100.86.119.77 | 192.168.40.36 |
| monitor-01 | CT 104 | `tag:server` | 100.76.68.1 | 192.168.73.2 |
| docker-network | CT 107 | `tag:server` | 100.91.119.76 | 192.168.85.2 |
| alpha-prod-01 | VM 401 | `tag:server` | 100.101.40.3 | 192.168.80.118 |
| security-01 | VM 200 | `tag:server` | 100.83.107.70 | 192.168.72.2 |
| splunk-siem | VM 109, Rocky 10.2 | `tag:server` | 100.73.24.74 | 192.168.72.3 |
| ts-router-01 | CT 103 on blue-server | `tag:router` | 100.76.15.116 | 192.168.85.3 |
| ts-router-02 | CT 106 on red-server | `tag:router` | 100.86.169.78 | 192.168.85.4 |
| Andor | Admin desktop, T3 OS, 1.106.6, rejoined 2026-12-29, up from boot ([record](../../Infrastructure/Hardware/Documentation/Change%20Records/Andor%20T3%20OS%20Install%20-%202026-12-29.md#tailscale)) | `tag:andor` | 100.91.148.97 | 192.168.50.102 |
| Titus | MacBook Air M1, `Tailscale.app` 1.106.4, joined 2026-12-09 | `tag:titus` | 100.116.207.71 | 192.168.50.135 |
| dkadi-mb-air3 | [MacBook Air M3](../../Infrastructure/Hardware/Workstations/MacBook%20Air%20M3.md), my daily laptop, `Tailscale.app` 1.106.4, joined 2026-12-10, key expiry on (expires 2027-06-08) | mine | 100.107.51.31 | 192.168.50.22 |
| Rookie | [MSI laptop](../../Infrastructure/Hardware/Workstations/Rookie.md), Windows 11, 1.106.6, joined 2026-12-24, up only while I am signed in | `tag:rookie` | 100.99.134.15 | 192.168.50.200 |

Tagged machines have key expiry disabled, which Tailscale sets for them. `app-01` is not on the tailnet yet because it was powered off. `docker-admin` left with `tailscale logout` when I destroyed it on 2026-12-14, and `hermes-01` was destroyed the same day without ever joining ([Guest Retirements](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md)). `edge-01`, the AD servers and the household networks stay off on purpose. I add the Pixel myself, with key expiry on because it travels. The MacBook Air M3 joined that way on 2026-12-10, signed in from its own app as one of my devices, and the API reports `keyExpiryDisabled: false`. Andor joined on 2026-11-30 as `tag:andor`, not as one of my devices, because a second local account uses it: [Andor Client Install](Documentation/Change%20Records/Andor%20Client%20Install%20-%202026-11-30.md).

## Access Model

| Source | Reaches | SSH as | Mode |
|---|---|---|---|
| My devices (`autogroup:member`) | each other (`autogroup:self`) | n/a | n/a |
| My devices | `tag:server`, `tag:dev`, `tag:router`, every port | `root`, any non-root user | `accept` |
| My devices | `tag:andor` and `tag:rookie`, every port | n/a, Tailscale SSH is off on Andor, and Windows has no server for it | n/a |
| My devices | `192.168.1.0/24` and `192.168.85.2/32` through a router | n/a | n/a |
| ubuntu-dev (`tag:dev`), Andor (`tag:andor`) and Rookie (`tag:rookie`) | `tag:server` and `tag:router` on TCP 22 only | `root`, any non-root user | `accept` |
| ubuntu-dev and Titus | `tag:andor` on TCP 3773 and 443, the T3 Code server there, directly and through `tailscale serve`, and TCP 22, its own OpenSSH, key-only | n/a | n/a |
| ubuntu-dev and Andor | `tag:titus` on TCP 3773 and 443 (T3 Code) and TCP 22 (its own OpenSSH, key-only) | n/a | n/a |
| Rookie | `tag:titus` on TCP 3773, 443 and 22 (its own OpenSSH, key-only) | n/a | n/a |
| ubuntu-dev, Andor and Titus | `tag:rookie` on TCP 3773 and 443 only | n/a | n/a |
| Titus (`tag:titus`) | `tag:server` and `tag:router` on TCP 22 only | `root`, any non-root user | `accept` |
| ubuntu-dev | the MacBook Air M3, through the `hosts` alias `dkadi-mb-air3` = 100.107.51.31, on TCP 22 only: its own OpenSSH, key-only | n/a | n/a |

Since 2026-11-30 Andor has the same reach as ubuntu-dev. Since 2026-12-29 it runs T3 OS with one login account, `dkadi`, and the agents there run as that account, so they have this reach too. Under Windows a second, standard local account used Andor, and the firewall rule `Tailnet-Block-Standard-Account` kept it off the tailnet; that rule went with Windows. [Andor Client Install](Documentation/Change%20Records/Andor%20Client%20Install%20-%202026-11-30.md#same-reach-as-ubuntu-dev) has the test.

Every SSH rule is `accept`, with no browser re-check. ubuntu-dev runs my agents, and an agent cannot answer a `check` prompt; for my own devices I chose `accept` as well. With key expiry off on Jedi PC, nothing on the tailnet side re-confirms that machine. Jedi PC stays my own device rather than a tagged one, and takes no inbound SSH from `tag:dev`. The MacBook Air M3 is also my own device, but it leaves home, so since 2026-12-10 `tag:dev` reaches its OpenSSH on TCP 22 and nothing else. A grant cannot name one untagged device by tag, so the policy names its address in `hosts`; if the M3 is ever removed and re-added, its address changes and the alias has to follow. The policy's tests accept `dkadi-mb-air3:22` from `tag:dev`, deny its ports 3773, 443 and 5900, and deny port 22 from `tag:andor` and `tag:titus`. From `ubuntu-dev`, `ssh dkadi@100.107.51.31` logged in with the same ED25519 host key as the LAN address, `SHA256:x7qFRbPpUePRLPpnpx8g4BE+N6Jy8UrqHbDqEAuwHYI`, and port 3773 timed out.

Tailscale SSH presents the host's own ED25519 host key. On `ubuntu-dev`, `ai-agent`'s `known_hosts` pinned those keys only under the LAN addresses, so a non-interactive `ssh root@grey-server` failed with `Host key verification failed`. On 2026-11-30 I added each of the 17 tagged machines under its tailnet name and 100.x address, and the same 17 to `dures`'s `known_hosts` on Andor. For the 15 already pinned on the LAN, the key the tailnet presented matched that pin. For the two routers, which had no pin, it matched the fingerprint each router read from its own host key file through `pct exec`. Afterwards `ssh -o BatchMode=yes -o StrictHostKeyChecking=yes` by name logged in on all 17.

Tailscale SSH answers only on each host's 100.x address. OpenSSH, its keys, ssh-mcp, Ansible and Proxmox node-to-node SSH keep running on the LAN addresses, unchanged.

## Host Settings

| Hosts | `tailscale up` flags |
|---|---|
| Servers | `--ssh --accept-dns=false --accept-routes=false` |
| ubuntu-dev | `--ssh --accept-dns=true --accept-routes=false` |
| Routers | `--advertise-routes=192.168.1.0/24,192.168.85.2/32 --ssh --accept-dns=false --accept-routes=false` |
| Andor | `--advertise-tags=tag:andor --hostname=andor --accept-routes=false --accept-dns=true --operator=dkadi` |
| Rookie | `--advertise-tags=tag:rookie --hostname=rookie --accept-routes=false`, unattended off |
| MacBook Air M3 | Signed in from `Tailscale.app`; **Use Tailscale subnets** on (`RouteAll: true`) because it travels; DNS on (`CorpDNS: true`); no Tailscale SSH server, which the macOS app cannot run |

Route acceptance stays off on every Linux host so a machine on the LAN keeps its own subnet off the tailnet. On Windows the client uses subnet routes by default. Jedi PC and Andor are always at home, so subnet routes are off on both: by hand on Jedi PC, and through `--accept-routes=false` on Andor. From 2026-12-01 until Windows was replaced on 2026-12-29, Andor was on the tailnet only while I was signed in to Windows as `dures`. The tray app started from my own Startup folder, the other account was denied read and execute on `C:\Program Files\Tailscale`, and machine policies kept the client's settings out of reach: [Andor Client Limited to My Account](Documentation/Change%20Records/Andor%20Client%20Limited%20to%20My%20Account%20-%202026-12-01.md). The full policy list is in [Andor Client Install](Documentation/Change%20Records/Andor%20Client%20Install%20-%202026-11-30.md#rejoined-as-a-tagged-machine).

LXCs need `/dev/net/tun`. `media-01` already had it as `dev1`. `ansible-01`, `monitor-01`, `docker-network`, `docker-blue` and both routers have it as `dev0`, and `docker-main` as `dev7`, because `dev0` to `dev6` there are the GTX 1080 Ti.

## Subnet Routers

Two routers advertise the same two routes. Clients use the primary and move to the other when it leaves; in a test on 2026-11-26 traffic was back through `ts-router-02` 19 seconds after `ts-router-01` went down. Tailscale does not fail back by itself, so whichever took over stays primary.

Both are unprivileged Debian 13 LXCs with 2 cores, 1 GiB and 8 GiB, on Access-A VLAN 85, with IP forwarding in `/etc/sysctl.d/99-tailscale.conf` and the Linux Host Baseline applied. Both are in `ssh-key-automation`, are the ssh-mcp profiles `ts_router_01` and `ts_router_02`, run node_exporter scraped by Prometheus, and carry Wazuh agents `024` and `025`. UniFi's `Allow Tailscale routers to Management` policy lets their two addresses reach 192.168.1.0/24; NPM is in their own zone. With SNAT on, UniFi sees router traffic as coming from 192.168.85.3 or .4, and Tailscale's logs show which device it was.

## Logging

A Tailscale SSH login never reaches sshd. `tailscaled` writes it to the journal instead, one line per login:

```text
tailscaled[1484376]: audit: SSH login: user=root uid=0 from=100.120.18.76 ts_user=tagged-devices node=ubuntu-dev.<REDACTED_TAILNET>.ts.net.
```

Wazuh reads sshd's lines today and has no decoder for this one. Getting it into Wazuh is wanted but does not block anything.

## Records

- [Andor Client Limited to My Account - 2026-12-01](Documentation/Change%20Records/Andor%20Client%20Limited%20to%20My%20Account%20-%202026-12-01.md)
- [Andor Client Install - 2026-11-30](Documentation/Change%20Records/Andor%20Client%20Install%20-%202026-11-30.md)
- [Full Rollout and Subnet Routers - 2026-11-26](Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md)
- [Test Phase Rollout - 2026-11-26](Documentation/Change%20Records/Test%20Phase%20Rollout%20-%202026-11-26.md)
- [Network and SSH Access Audit - 2026-11-13](../../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md)
- [Access Paths](../../Architecture/Access-Paths.md)
