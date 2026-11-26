# Access Paths

**Created:** 2026-09-25  
**Last updated:** 2026-11-26

This is how anything reaches the lab: the public, the LAN, me from outside, me at a console, and my MCP clients. Five paths, each with one owner. Figures are from the live readback on 2026-09-24 and 2026-09-25 unless a line says otherwise.

![Homelab overview, including the Cloudflare Tunnel to edge-01](../Assets/Diagrams/homelab-overview.svg)

## Summary

| Path | Who uses it | Entry point | Names | Owner |
|---|---|---|---|---|
| Public ingress | Anyone on the Internet | Cloudflare Tunnel to `edge-01` | `*.alphsec.com` | [External Service Ingress](External-Service-Ingress.md) |
| Internal HTTPS | LAN clients | Nginx Proxy Manager at `192.168.85.2` | `*.alphasecunited.com` | [Nginx Proxy Manager](../Platforms/Nginx%20Proxy%20Manager/README.md) |
| Remote access | Me, off the LAN | UniFi `Management Access` WireGuard server | addresses, not names | [UniFi VPN networks](../Infrastructure/Network/UniFi/Configuration/vpn-networks-port-profiles.md) |
| Remote control | Me, at a device's console | MeshCentral and RustDesk on `docker-blue` | `mesh.alphasecunited.com` | [MeshCentral](../Platforms/MeshCentral/README.md), [RustDesk](../Platforms/RustDesk/README.md) |
| Agent access | My MCP clients on `ubuntu-dev` | Executor at `executor.alphasecunited.com` | one MCP endpoint | [Executor](../Platforms/Executor/README.md) |

The router forwards no ports. Public traffic enters only through the Cloudflare Tunnel. The UniFi WireGuard server listens on the gateway itself.

## Public ingress

`Cloudflare edge (TLS) -> Tunnel edge-01 -> cloudflared on edge-01 -> Caddy :80 -> Traefik on app-01 :80 -> app container`

- `edge-01` is VM 121 on purple-server, `192.168.30.10`, DMZ VLAN 30. It runs `cloudflared` 2026.8.3 and Caddy 2.6.2, both as system units.
- Caddy forwards `*.alphsec.com` to Traefik (`traefik:v3.7`, label v3.7.12) on app-01, `192.168.80.10`, VLAN 80. Coolify 4.3.23 writes the Traefik routers.
- `coolify-a1.alphsec.com` skips Caddy and goes straight to the Coolify panel on TCP 8000. It is the only host behind Cloudflare Access.

The full chain, the firewall hop and the Access gap are in [External Service Ingress](External-Service-Ingress.md).

## Internal HTTPS

`LAN client -> UniFi local DNS -> NPM 192.168.85.2:443 -> backend web port`

- Nginx Proxy Manager 2.15.1 runs on CT 107 `docker-network`, VLAN 85. It holds 28 live proxy hosts, all applications (2026-11-12, after I deleted NetBird's host 1 when I [retired NetBird](../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md)).
- UniFi holds 24 local A records pointing at `192.168.85.2`, one per live host. None of these names exists in public DNS.
- One Let's Encrypt certificate covers `*.alphasecunited.com` and `alphasecunited.com`. It renews through Cloudflare DNS-01, so no inbound port is needed; on 2026-09-24 it expired 2026-12-08.
- Since pass 2 of the trust zone redesign on 2026-11-17, NPM sits in the `AlphaSec-Core` zone with the Personal-A and MONITOR-A hosts, and the LAN reaches those hosts' web apps through it. The exceptions are RustDesk and the MeshCentral agents on `docker-blue` ([Remote control](#remote-control)) and the Galaxy PXE service on `ansible-01`, which Server-Provision reaches on TCP 8080 and UDP 69. `Allow Core to Core` carries NPM to those backends and `Allow Core to AlphaSec-Servers` to the ones on SERVERS-A; two policies let it reach Security-A, Wazuh on 443 and Splunk on 8000. Four admit clients to NPM: `Allow Internal to NPM` on TCP 80 and 443 for every `Internal` network, and on 443 the Hawser agent on security-01, alpha-prod-01 and hermes-01, and HQ-WS001. The eleven older per-backend `Allow NPM to …` policies are disabled and get deleted on 2026-11-24 ([pass 2 record](../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)).

The host list is the [proxy-host inventory](../Platforms/Nginx%20Proxy%20Manager/Configuration/internal-proxy-hosts.md).

## Remote access

One VPN exists. NetBird, the second, came out on 2026-11-12 ([retirement record](../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md)).

- **Tailscale** (since 2026-11-26): Tailscale SSH by MagicDNS name on all five nodes and every running Linux server except `edge-01`. Two subnet routers on Access-A, `ts-router-01` and `ts-router-02`, carry `192.168.1.0/24` and NPM at `192.168.85.2/32` to my devices, and split DNS sends `alphasecunited.com` to 192.168.1.1, so the internal HTTPS names work from away. [Tailscale](../Platforms/Tailscale/README.md), [Full Rollout and Subnet Routers](../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md).

- **UniFi `Management Access`**: a WireGuard server on the gateway, `10.6.0.1/24`, UDP 51822, enabled. It sits in the `Vpn` zone, whose default lets it reach the `Internal` zone and the DMZ. Since 2026-11-17 policies sourced from this network admit it to the `AlphaSec-Admin` zone (Secure, VLAN 50, where the admin devices sit), to `AlphaSec-Core` (Personal-A, MONITOR-A and Access-A) through `Allow Management Access to Core`, to `AlphaSec-Mgmt`, `AlphaSec-Servers` and `AlphaSec-Security`, and, since the Network List cleanup the same day, to all of `AlphaSec-Identity` and to Untrusted, so it reaches what the admin devices reach; the [firewall inventory](../Infrastructure/Network/UniFi/Configuration/firewall.md) lists them. It is the only remote-user VPN server: `Temp`, FamilyVPN and Game-Access were deleted on 2026-11-17.

## Remote control

Both servers run on CT 108 `docker-blue`, `192.168.40.39`, VLAN 40, in `AlphaSec-Core`. Since 2026-11-17 `Allow Internal to docker-blue RustDesk` lets every `Internal` network reach it on TCP and UDP 21115 to 21119 and 443, so RustDesk clients and MeshCentral agents on the LAN reach `docker-blue` directly, not through NPM.

- **MeshCentral** 1.2.6 is a pilot. Browser and agents share TCP 443, published through NPM proxy host 29. Six devices were enrolled on 2026-09-18. `Allow Identity to MeshCentral (Core)` admits HQ-MGT01 and HQ-WS001 from VLAN 65 on TCP 443; the domain controllers are deliberately left out.
- **RustDesk** `hbbs` and `hbbr` 1.1.16 are the incumbent. They stay until MeshCentral passes its four console tests.

## Agent access

`MCP client on ubuntu-dev -> https://executor.alphasecunited.com/mcp (NPM host 37) -> Executor 192.168.40.39:4400 -> apps -> internal and remote MCP servers`

- Executor 2.0.0-beta.34 on `docker-blue` is the one MCP endpoint. It replaced Executor 1.6.10 on 2026-10-31. Each integration is an app, and a `call` or `execute` gets 5 minutes; Executor 1's 60-second cap on every tool call is gone.
- ssh-mcp 2.22.0 on `docker-blue`, `:8813`, is the SSH path. It replaced SSH Manager MCP and its gateway instance on `:8812` on 2026-10-31 and holds 26 profiles. Since 2026-11-17 it logs in with its own key, `ssh-mcp@docker-blue`, and `ai-agent@ubuntu-dev` opens the same hosts as Jedi PC's key ([ubuntu-dev SSH Key Parity](../Infrastructure/Network/UniFi/Documentation/Change%20Records/ubuntu-dev%20SSH%20Key%20Parity%20With%20Jedi%20PC%20-%202026-11-17.md)). Since the evening of 2026-11-17 no key is locked to a source address; the UniFi zones decide who can reach port 22 ([SSH Key Source Locks Removed](../Infrastructure/Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md); [pass 3](../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md) added the locks). On 2026-10-31 its privilege paths reached root on 17 Linux nodes and guests; `app-01`, Andor-ParrotOS-PC, Parrot OS-Mac and the Surface Pro carry the same setup and were powered off.
- Docker MCP Gateway v0.43.3 runs one instance on `docker-blue`, UniFi Network MCP on `:8811`. UniFi runs in bypass mode: a create, update or delete reaches the controller with no preview step.
- The Cloudflare Account MCP is remote (`mcp.cloudflare.com`) and holds a full-access account token. The Wazuh MCP on security-01 holds a read-only credential.

Nothing on this path holds a mutation back. No Executor app declares an approval, and ssh-mcp runs every profile with automatic approval, so the read-only default is my rule, not a control. I keep diagnostics read-only unless a change is planned, and I approve anything disruptive before it runs. The trust detail is in the [Executor](../Platforms/Executor/README.md), [SSH MCP](../Platforms/SSH%20MCP/README.md) and [Docker MCP Gateway](../Platforms/Docker%20MCP%20Gateway/README.md) records.

## Open

- Only `coolify-a1.alphsec.com` sits behind Cloudflare Access. Any other `*.alphsec.com` app is public the moment Coolify deploys it.
- Tailscale now carries remote access in parallel with the `Management Access` WireGuard server. I retire the WireGuard server once my travelling devices have used the tailnet for a while. What goes with it is in the [Network and SSH Access Audit](../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md).
