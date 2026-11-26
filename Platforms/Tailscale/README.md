# Tailscale

**Created:** 2026-11-26  
**Last updated:** 2026-11-26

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
| docker-admin | VM 114 | `tag:server` | 100.100.18.67 | 192.168.50.180 |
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

Tagged machines have key expiry disabled, which Tailscale sets for them. `app-01` and `hermes-01` are not on the tailnet yet because they were powered off. `edge-01`, the AD servers and the household networks stay off on purpose. I add the Pixel, the MacBook Air M3 and Andor myself, with key expiry on for the two that travel.

## Access Model

| Source | Reaches | SSH as | Mode |
|---|---|---|---|
| My devices (`autogroup:member`) | each other (`autogroup:self`) | n/a | n/a |
| My devices | `tag:server`, `tag:dev`, `tag:router`, every port | `root`, any non-root user | `accept` |
| My devices | `192.168.1.0/24` and `192.168.85.2/32` through a router | n/a | n/a |
| ubuntu-dev (`tag:dev`) | `tag:server` and `tag:router` on TCP 22 only | `root`, any non-root user | `accept` |

Every SSH rule is `accept`, with no browser re-check. ubuntu-dev runs my agents, and an agent cannot answer a `check` prompt; for my own devices I chose `accept` as well. With key expiry off on Jedi PC, nothing on the tailnet side re-confirms that machine. Jedi PC stays my own device rather than a tagged one, and takes no inbound SSH from `tag:dev`.

Tailscale SSH answers only on each host's 100.x address. OpenSSH, its keys, ssh-mcp, Ansible and Proxmox node-to-node SSH keep running on the LAN addresses, unchanged.

## Host Settings

| Hosts | `tailscale up` flags |
|---|---|
| Servers | `--ssh --accept-dns=false --accept-routes=false` |
| ubuntu-dev | `--ssh --accept-dns=true --accept-routes=false` |
| Routers | `--advertise-routes=192.168.1.0/24,192.168.85.2/32 --ssh --accept-dns=false --accept-routes=false` |

Route acceptance stays off on every Linux host so a machine on the LAN keeps its own subnet off the tailnet. On Windows the client uses subnet routes by default; on Jedi PC, which is always at home, **Use Tailscale subnets** should be off.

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

- [Full Rollout and Subnet Routers - 2026-11-26](Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md)
- [Test Phase Rollout - 2026-11-26](Documentation/Change%20Records/Test%20Phase%20Rollout%20-%202026-11-26.md)
- [Network and SSH Access Audit - 2026-11-13](../../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md)
- [Access Paths](../../Architecture/Access-Paths.md)
