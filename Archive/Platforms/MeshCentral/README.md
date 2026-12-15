# MeshCentral

**Created:** 2026-09-12  
**Last updated:** 2026-12-14

**Status:** Retired on 2026-12-14. I removed its containers, images, volumes, data, proxy host, DNS name and monitoring and kept no backup ([App Retirements](../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md)). The rest of this page describes it as it ran.

MeshCentral is my remote-control pilot. It runs on `docker-blue`, CT 108 at `192.168.40.39` in Personal-A, VLAN 40, beside the RustDesk `hbbs` and `hbbr` containers it may replace. I deployed it on 2026-09-12. I picked it because it is free and self-hosted, it serves the browser console and the endpoint agents from one port, and it supports LDAP and OIDC console login without a subscription. The [RustDesk](../../../Platforms/RustDesk/README.md) OSS server has no central permissions or directory login; those sit behind a paid plan.

## Current state

The container rows were read back on 2026-09-24. The device rows are from 2026-09-18.

| Item | Current state |
|---|---|
| Container | `meshcentral`, running, created 3:00 AM EDT on 2026-09-24 |
| Version | MeshCentral 1.2.6 (image label `1.2.6-mongodb`); 1.2.5 at deployment |
| Image | `ghcr.io/ylianst/meshcentral:latest` |
| Browser address | `https://mesh.alphasecunited.com` through Nginx Proxy Manager; `https://192.168.40.39` still answers directly |
| Compose project | `/opt/docker/meshcentral` on `docker-blue` |
| Published port | `192.168.40.39:443` only. Container port 80 is not published |
| Proxy | NPM proxy host 29 on `docker-network`, WebSocket upgrade on, forwarding over HTTPS |
| Certificate | Let's Encrypt wildcard on the proxy; MeshCentral's own is self-signed `CN=mesh.alphasecunited.com` |
| Database | NeDB, the built-in default |
| Volumes | `meshcentral_meshcentral-data`, `-files`, `-web`, and `-backups` |
| Accounts | Site administrator claimed 2026-09-13; `NewAccounts` is `false`, so the browser offers no registration |
| WebRTC | On since 2026-09-13 |
| Enrolled devices | Six on 2026-09-18: `HQ-MGT01`, `DuresaGamingPC` (Jedi PC), `ubuntu-dev`, `ObiPC`, `dkadi-mb-air3`, `dkadi-surface-pro` |
| Device reachability | On 2026-09-24 `HQ-WS001` (not enrolled) was stopped, and `ObiPC` had been off the network since 2026-09-20 |
| Memory cost at deployment | `docker-blue` went from 595 MiB used to 716 MiB, leaving 1,331 MiB available of its 2 GiB |
| Disk cost at deployment | The root filesystem went from 5.7 GiB used to 6.7 GiB, leaving 7.3 GiB free of 15 GiB |

The image tracks `latest`, and the container was created at 3:00 AM on 2026-09-24, the time Dockhand's daily update runs. The 1.2.5 to 1.2.6 move has no change record.

I chose a container on an existing Docker host rather than a new LXC because `blue-server` has 5,811 MiB of physical memory with 7,168 MiB already allocated across CTs 100, 104, 107, and 108. A new guest would have added a second Debian userspace, a Wazuh agent, and a node exporter before MeshCentral started. The [deployment record](Documentation/Change%20Records/Deployment%20-%202026-09-12.md) holds the sizing readback and the verification.

## Configuration

[`Configuration/docker-compose.yml`](Configuration/docker-compose.yml) is the file the host reads, copied from `/opt/docker/meshcentral/docker-compose.yml`. It follows the upstream container documentation with three local additions: the published port binds the container's 443 to the LXC address instead of every interface, `no-new-privileges` is set, and the JSON log driver is capped at three 10 MiB files.

[`Configuration/config.json`](Configuration/config.json) is the live file. After the WebRTC change on 2026-09-13 it matched the container at MD5 `0ee1daf9faba9dd25fe87e5dcded4633`. Keys prefixed with an underscore are inactive upstream template defaults, including the `_sessionKey` placeholder, which this server does not use.

MeshCentral writes its own `config.json` into the `meshcentral-data` volume on first start. I changed one value from the generated default: `cert`, from the placeholder `myserver.mydomain.com` to `192.168.40.39`. That name is what the server issues to agents and what it puts in its certificate, so an agent installed while the placeholder was live would have tried to reach a domain that does not exist. The generated defaults I kept are `tlsOffload: false`, `SelfUpdate: false`, `port: 443`, and `redirPort: 80`. I enabled `WebRTC` on 2026-09-13, so sessions try a direct peer-to-peer channel before relaying through the server; only the `ubuntu-dev` and `DuresaGamingPC` pair can currently take that path, because the identity boundary does not pass ephemeral UDP. The [WebRTC record](Documentation/Change%20Records/WebRTC%20Enabled%20-%202026-09-13.md) holds the reasoning.

`SelfUpdate` stays false because the upstream container documentation says not to use the built-in updater in a container. Upgrades are a `docker compose pull` and `docker compose up -d`. Dockhand handles the host's image checks and scheduled updates.

Nginx Proxy Manager fronts it at `mesh.alphasecunited.com` as of 2026-09-13, so the browser and new agents get the shared Let's Encrypt wildcard certificate. `cert`, `certUrl`, and `trustedProxy` are set for that; `tlsOffload` stays `false`, so MeshCentral still terminates TLS on its own 443 and the direct address keeps working for agents installed against it. The [change record](Documentation/Change%20Records/Internal%20HTTPS%20Through%20Nginx%20Proxy%20Manager%20-%202026-09-13.md) holds the reasoning and the verification.

## Network access

MeshCentral serves the browser and the agents over the same TCP 443.

`ObiPC` on Secure Client VLAN 60 needs no firewall policy, because Secure Client and Personal-A are both in the `Internal` zone and no block policy covers that pair. IDENTITY-A VLAN 65 sits in the `AlphaSec-Identity` zone and did need one. `Allow Identity to MeshCentral` admits `192.168.65.12` and `192.168.65.20` to `192.168.40.39:443` over IPv4 TCP, with logging and a response companion enabled and the Always schedule. It is recorded in the [firewall policy inventory](../../../Infrastructure/Network/UniFi/Configuration/firewall.md). Both named hosts are demonstrated: `HQ-MGT01` on 2026-09-12 and `HQ-WS001` through its QEMU guest agent on 2026-09-13. `ObiPC` has not been tested, because it was unreachable on both days.

The two domain controllers are deliberately outside that policy. Controlling a MeshCentral agent on a domain controller grants console access to the controller, so if I enroll `HQ-DC01` or `HQ-DC02` later it will be a separate decision with its own record.

## Enrolled devices

I installed the agent by hand on two machines on 2026-09-13 and read the result back from the server at 12:19 AM EDT. `ObiPC` followed on 2026-09-18.

| Device | Address | VLAN | How it reaches the server |
|---|---|---|---|
| `HQ-MGT01` | `192.168.65.12` | IDENTITY-A 65 | The `Allow Identity to MeshCentral` policy |
| `DuresaGamingPC` | `192.168.50.241` | Secure 50 | No policy needed; Secure and Personal-A are both in the `Internal` zone |
| `ubuntu-dev` | `192.168.50.179` | Secure 50, since 2026-11-17 | Through Nginx Proxy Manager since its 2026-09-13 reinstall |
| `ObiPC` | `192.168.60.102` | Secure Client 60 | No policy needed, same `Internal` zone; enrolled 2026-09-18 as Background and Interactive, see [ObiPC Agent Enrolment - 2026-09-18](Documentation/Change%20Records/ObiPC%20Agent%20Enrolment%20-%202026-09-18.md) |
| `dkadi-mb-air3`, `dkadi-surface-pro` | | | Present in the database on 2026-09-18, enrolled without a record |

`DuresaGamingPC` is the Windows hostname of the machine UniFi lists as `Jedi PC`. Both devices held four established TCP 443 sessions to the container at that reading, and the server's database holds a record for each.

That `DuresaGamingPC` needed no firewall change is the general case, not an exception: every network in the `Internal` zone except Trusted VLAN 10 already reaches Personal-A. Only IDENTITY-A sits outside it, which is why it was the one zone that needed a rule.

`HQ-WS001` is still unenrolled. Its network path is verified and the existing policy covers it, so it needs no further network work.

I installed the `ubuntu-dev` agent on 2026-09-13 through the Linux install script, which needed patching first: it fetches the agent with no certificate flags and falls back to port 80, which this deployment does not publish. The [troubleshooting record](Documentation/Troubleshooting/Linux%20agent%20installer%20cannot%20download%20the%20agent%20over%20a%20self-signed%20certificate%20-%202026-09-13.md) holds the errors and the fix. `meshagent.service` is enabled and running from `/usr/local/mesh_services/meshagent/`.

`ubuntu-dev` runs Ubuntu 26.04.1 LTS with GNOME on Wayland, and the machine offers no Xorg session at all: `/usr/share/xsessions` does not exist and `xserver-xorg` is not installed. MeshCentral captures the desktop through X11, so I expect terminal and file transfer to work there and remote desktop not to. I have not tested either yet.

## Open items

I claimed the site administrator account on 2026-09-13 and set `NewAccounts` to `false`, so the server no longer hands administrator rights to the next visitor. The [change record](Documentation/Change%20Records/Registration%20Closed%20and%20Test%20Machine%20Path%20Verified%20-%202026-09-13.md) holds that work and the `HQ-WS001` path test.

`localSessionRecording` is `true` as generated, but nothing is being recorded. Server-side recording needs a `sessionRecording` block with a `filepath`, which this configuration does not have. I checked on 2026-09-13 after the first two desktop sessions: no recordings directory exists, no `.mcrec` files exist anywhere under `/opt/meshcentral`, and the event database holds no recording events. The line in the [deployment record](Documentation/Change%20Records/Deployment%20-%202026-09-12.md) calling recordings the one part that grows without bound was written from the setting name and is wrong as the server is configured. If I want an audit trail later, it is that config block plus a volume with room.

Six devices are in the database as of 2026-09-18, with `ObiPC` the first on Secure Client. I have not yet tested console access while logged out, Ctrl+Alt+Delete, UAC elevation, or reconnect after reboot, and those four are what decide whether MeshCentral replaces RustDesk. RustDesk stays until they pass.

I took no snapshot and no backup for this work.
