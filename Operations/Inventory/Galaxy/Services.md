# Galaxy Services

**Created:** 2026-07-08  
**Last updated:** 2026-12-23

This inventory maps the workloads on Galaxy's 17 guests since 2026-12-14: nine VMs and eight LXCs. I read the versions below from the running services on 2026-09-24 and 2026-09-25, through SSH Manager, from each service's version endpoint, its OCI image label, or its package manager. On 2026-09-24 Prometheus scraped 57 targets across seven jobs with all 57 up, the Wazuh manager listed 15 remote agents with all 15 active, and six Docker hosts ran a Hawser Edge agent for Dockhand. A version marked with an earlier date is the last reading I have.

I verified the October 7 [service repairs](../../Maintenance/Service%20Failure%20Repairs%20-%202026-10-07.md): docker-main and security-01 serve upstream node_exporter 1.9.0 with their distro units masked; the unused NUT monitors on Red and Grey are masked, and Grey still serves UPS-02 telemetry.

## Recent changes

- 2026-12-23: I replaced the patched NVIDIA 580.159.03 driver with stock 580.196.11 on `grey-server` and in `docker-main`, and fixed the boot unit. `docker-main` then started by itself after a Grey reboot with Immich's GPU encoding and machine learning working. [NVIDIA 580.196.11 and Boot Fix](../../../Platforms/Immich/Documentation/Change%20Records/NVIDIA%20580.196.11%20and%20Boot%20Fix%20-%202026-12-23.md).

- 2026-12-23: I upgraded all five Proxmox nodes to PVE 9.3.1 and rebooted each onto kernel `7.0.14-36-pve`, shutting down running guests cleanly before each node upgraded. `docker-main` was offline after Grey's reboot until `nvidia-smi` created the missing NVIDIA device nodes; all ten containers and GPU passthrough recovered. [PVE 9.3.1 node reboots](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/PVE%209.3.1%20Update%20and%20Node%20Reboots%20-%202026-12-23.md).

- 2026-12-19: I updated Immich to v4.0.0 and moved its database from PostgreSQL 14 to 19 with VectorChord 1.5.0. `.env` now pins `IMMICH_VERSION=v4`. [v4.0.0 Update and PostgreSQL 19 Upgrade](../../../Platforms/Immich/Documentation/Change%20Records/v4.0.0%20Update%20and%20PostgreSQL%2019%20Upgrade%20-%202026-12-19.md).
- 2026-12-15: I destroyed `HQ-DC02` and `HQ-MGT01` after backing both up; Windows Admin Center, the Azure Arc agent, the Action1 Deployer and the Entra Cloud Sync agent went with `HQ-MGT01`. [HQ-DC02 and HQ-MGT01 Retirement](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md).
- 2026-12-15: I trimmed Splunk on `splunk-siem` (own retention cut, the broken flow feed removed, Enterprise Security disabled), then moved the VM to Red and shut it down. [Splunk record](../../../Platforms/Splunk/Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md).
- 2026-12-15: I moved Dockhand, Forgejo and BookOrbit back from `docker-blue` to `docker-main`, with BookOrbit's books back at `/data/booklore/books`, and pointed NPM hosts 10, 13 and 31 at `192.168.40.35` again. Dockhand reaches `docker-main` through its socket and `docker-blue` through a new Hawser agent. [docker-blue Apps Moved Back to docker-main](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md).
- 2026-12-15: I moved CLI Proxy API back from `docker-blue` to `docker-main` once Grey's bare-metal move was off, and pointed NPM host 26 at `192.168.40.35` again. [Move Back to docker-main](../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md).
- 2026-12-14: I moved BookOrbit, Forgejo, CLI Proxy API and Dockhand from `docker-main` to `docker-blue`, ahead of Grey's move to bare-metal Ubuntu, and deleted App Portal with its data, NPM host 32, DNS name and LDAPS firewall policy. Dockhand now manages `docker-blue` through its local socket and `docker-main` through a new Hawser agent. `docker-main` runs Immich, cAdvisor and Hawser; `docker-blue` grew from 15G to 30G. [docker-main Apps Moved to docker-blue](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
- 2026-12-14: I retired Sure, Ollama with Open WebUI, and the stopped Docusaurus documentation site on `docker-main`, and MeshCentral on `docker-blue`, with their data, proxy hosts 36, 28 and 29, DNS names and probes. `docker-main` runs eleven containers and `docker-blue` runs RustDesk, Hawser and cAdvisor. [App Retirements](../../Maintenance/App%20Retirements%20-%202026-12-14.md).
- 2026-12-14: I destroyed `kali-pen`, `docker-admin`, `HQ-WS001` and `hermes-01`. `docker-admin` left the tailnet with `tailscale logout`, its Wazuh agent `023` is removed, and Prometheus no longer scrapes its node_exporter or cAdvisor. Hermes Agent went with `hermes-01`, so the Horus AS Discord bot has no host. [Guest Retirements](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md).
- 2026-12-09: I retired the self-hosted Executor 2 on `docker-blue`: the `executor-v2` container, `/opt/docker/executor-v2`, NPM proxy hosts 37 and 38 and certificate 2 are gone, and NPM holds 22 proxy hosts. Agents on `ubuntu-dev` use the `executor` CLI signed in to Executor Cloud instead. [Retirement and Move to Executor Cloud](../../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md).
- 2026-12-09: I retired the Wazuh MCP Server on `security-01`, with its `wazuh-mcp-api` and `wazuh-mcp-indexer` accounts. Nothing listens on port 3000; the Wazuh manager, indexer and dashboard are unchanged. [Wazuh MCP Server Retirement](../../../Archive/Platforms/Wazuh/Documentation/Change%20Records/MCP%20Server%20Retirement%20-%202026-12-09.md).
- 2026-12-06: I retired ssh-mcp and the Docker MCP Gateway with its UniFi Network MCP on `docker-blue`. Agent SSH work runs from `ubuntu-dev` as `dkadi` with passwordless sudo. [ssh-mcp Retirement](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Retirement%20-%202026-12-06.md), [UniFi MCP Retirement](../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/UniFi%20MCP%20Retirement%20-%202026-12-06.md).
- 2026-11-26: Tailscale 1.104.7 with Tailscale SSH now runs on all five nodes and on `docker-main`, `docker-blue`, `media-01`, `ansible-01`, `monitor-01`, `docker-network`, `alpha-prod-01`, `security-01` and `splunk-siem`, plus the two new subnet routers `ts-router-01` and `ts-router-02`. Immich on `docker-main` was down or without its GPU for about six minutes during the change. [Full Rollout and Subnet Routers](../../../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md).
- 2026-11-26: Tailscale 1.104.7 runs on `docker-admin` and `grey-server` as `tag:server` and on `ubuntu-dev` as `tag:dev`, each with Tailscale SSH on its 100.x address; OpenSSH is unchanged. [Test Phase Rollout](../../../Platforms/Tailscale/Documentation/Change%20Records/Test%20Phase%20Rollout%20-%202026-11-26.md).
- 2026-11-23: I updated Immich to v3.4.2, moved its machine learning to the `v2` model revision, and changed OCR from `PP-OCRv5_server` to `PP-OCRv6_medium`. The old OCR model's GPU memory arena filled the 1080 Ti during upload bursts. [v3.4.2 Update and OCR GPU Memory Fix](../../../Platforms/Immich/Documentation/Change%20Records/v3.4.2%20Update%20and%20OCR%20GPU%20Memory%20Fix%20-%202026-11-23.md).
- 2026-11-19: New VM 114 `docker-admin` on `grey-server` is a headless Docker host on Secure with no workload yet: Docker 29.10.0, node_exporter and cAdvisor scraped by Prometheus, and Wazuh agent `023`. [docker-admin Provisioning](../../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md).
- 2026-11-17: I retired E2B and destroyed `e2b-01`. [E2B Retirement](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).
- 2026-11-13: I replaced CLI Proxy API's stock management panel with my own build, v1.27.4-homelab.1, which loads quota on the dashboard by itself. [Management Panel Redesign](../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md).
- 2026-11-12: I retired NetBird from `docker-network`: the control plane, its data, the routing-peer client, proxy host 1 and the `netbird` DNS name are gone. [NetBird Retirement](../../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md). The same evening I updated Immich to v3.4.1, CLI Proxy API, the BookOrbit and Sure databases, the media-01 *arr services, the alpha-prod-01 game services and Hawser on six hosts. [Container Image Updates](../../Maintenance/Container%20Image%20Updates%20-%202026-11-12.md).
- 2026-11-11: I rebuilt `e2b-01`'s four E2B templates on Ubuntu 26.04, with Deno's Jupyter kernel for JavaScript in `code-interpreter-v1`, and deleted 138.1 GiB of template build layers no live template used. [Ubuntu 26.04 Templates and Storage Cleanup](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Ubuntu%2026.04%20Templates%20and%20Storage%20Cleanup%20-%202026-11-11.md)
- 2026-11-11: New VM 113 `e2b-01` on `grey-server` runs the [E2B](../../../Archive/Platforms/E2B/README.md) Embed 0.30.0 trial: Firecracker sandboxes for agents, reached through Nginx Proxy Manager at `e2b`, `api.e2b` and `sandbox.e2b.alphasecunited.com`. [Embed Trial Deployment](../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).
- 2026-11-11: `HQ-DC01` and `security-01` run on `green-server`, and the stopped `hermes-01` sits on `red-server`. Their workloads did not change. [Guest Moves to Green and Red](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md).
- 2026-11-11: I deleted VM 103 `win11-dev`, which held the offline GitHub Actions runner `windows-x64-1` for `Duresa7/app-portal`. The runner's registration and the repository's `WINDOWS_RUNNER` variable are still in place. [win11-dev Removal](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Removal%20-%202026-11-11.md).
- 2026-11-06: I updated OS packages on all twelve running Linux guests. Docker Engine is 29.9.3 and containerd 2.4.2 on every Docker host; the Wazuh central packages are 4.14.10-1. `security-01`, `splunk-siem` and `ubuntu-dev` need reboots for new kernels. [Fleet update](../../Maintenance/Fleet%20Update%20-%202026-11-06.md).

- 2026-11-04: New VM 112 `hermes-01` runs Hermes Agent v0.22.7 as `dkadi`, reachable in Discord as the Horus AS bot. [Install and Discord Gateway](../../../Archive/Platforms/Hermes%20Agent/Documentation/Change%20Records/Install%20and%20Discord%20Gateway%20-%202026-11-04.md).

- 2026-11-01: I set `allow-flight=true` on Minecraft so lag no longer gets players kicked for floating. The container was recreated with 0 players online and verified healthy, with LAN and public SRV status checks passing. [Change record](../../../Platforms/Minecraft/Documentation/Change%20Records/Flight%20Kick%20Disabled%20-%202026-11-01.md).

- 2026-10-31: On `docker-blue`, Executor 2.0.0-beta.34 replaced Executor 1.6.10, now at `https://executor.alphasecunited.com` through NPM host 37, and ssh-mcp 2.22.0 replaced SSH Manager MCP and its gateway instance on TCP 8812. The UniFi gateway on 8811 did not change. [Executor 2 Migration](../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md), [ssh-mcp deployment](../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Deployment%20and%20SSH%20Manager%20Replacement%20-%202026-10-31.md), [SSH Manager retirement](../../../Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/SSH%20Manager%20Retirement%20-%202026-10-31.md).

- 2026-10-15: I pinned Minecraft's DNS server to `192.168.80.1` in its Compose definition after the Docker boot race left it without external DNS twice that day. The container was recreated with 0 players online and verified healthy with all authentication names resolving. A test reboot of `alpha-prod-01` at 9:24 AM lost the race by 4.2 seconds, and Minecraft still resolved them without a restart; TeamSpeak's public paths recovered through boot recovery. [Change record](../../../Platforms/Minecraft/Documentation/Change%20Records/Pinned%20DNS%20Resolver%20-%202026-10-15.md).

- 2026-10-15: I turned TSO, GSO and GRO off on `nic0` on Purple, Green and Red, then rebooted all three to confirm the setting survives a boot. Red now runs `7.0.14-22-pve`; `media-01` was down for about a minute and a half and came back with working DNS. Purple's `edge-01` and `alpha-prod-01` were down for about two minutes; Minecraft hit its DNS boot race again and needed a restart, and the TeamSpeak boot recovery restored both public paths. `app-01` stays off. [Change record and reboot checks](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/nic0%20Offloads%20Disabled%20on%20Purple,%20Green%20and%20Red%20-%202026-10-15.md#after-reboot-verification).

- 2026-10-14: Purple's NIC transmit hang took `edge-01` and `alpha-prod-01` offline for about 54 minutes. After my October 15 power cycle, monitoring and workloads recovered and Playit loaded all three tunnels. LAN/public Minecraft, TeamSpeak and TS3 Manager checks passed. Minecraft logins were most likely impaired after it started at 12:37 AM until a separate container restart restored external DNS at 12:58:32 AM; authenticated joins remain untested. [Minecraft DNS persistence](../../../Platforms/Minecraft/README.md#open-items) remains open. [Outage and validation](../../../Security/Incidents/Galaxy/Purple%20Server%20NIC%20Transmit%20Hang%20-%202026-10-14.md).

- 2026-10-11: I increased `alpha-prod-01` to 8 GiB maximum and minimum RAM and Minecraft to a 4 GiB maximum heap with a 5 GiB container limit. I verified the retained world, Minecraft LAN/public responses and both TeamSpeak paths after the VM restart. [Memory increase and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Memory%20and%20Operator%20Update%20-%202026-10-11.md).

- 2026-10-09: I deployed Vanilla Minecraft Java Edition 26.3 on `alpha-prod-01` through Dockhand, verified LAN, loopback and public Playit status, and increased the host VM to 6 GiB maximum and minimum RAM. The retained Minecraft tunnel now uses the shared Playit agent; both TeamSpeak public paths remained up after the transfer. I restored `minecraft.alphasecunited.com` in Cloudflare and verified its SRV login transport; the custom name's server-list ping remains rejected by Playit. `app-01` is temporarily stopped with automatic startup disabled; Coolify is offline. [Deployment](../../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md), [DNS publication](../../../Platforms/Minecraft/Documentation/Change%20Records/DNS%20Publication%20-%202026-10-09.md).

- 2026-10-06: I rebooted `green-server`, `red-server`, `purple-server` and `blue-server` onto kernel 7.0.14-20-pve with their guests, plus `security-01` and `splunk-siem` onto their waiting kernels, and verified every service afterwards. `grey-server` and `ubuntu-dev` were not rebooted. [Fleet reboots](../../Maintenance/Fleet%20Reboots%20-%202026-10-06.md).

- 2026-10-05: I updated the whole Linux fleet: packages on all five Proxmox nodes (PVE 9.2.21, kernel 7.0.14-20-pve installed) and all twelve running Linux guests, 23 Compose projects on six hosts, the six Hawser agents, cAdvisor on eight hosts, Semaphore and the Wazuh agents. Node and VM reboots remain pending. [Fleet update](../../Maintenance/Fleet%20Update%20-%202026-10-05.md).

- 2026-11-01: I retired Homarr from `docker-main`: container, data, image, NPM host 34, DNS name, firewall access, `homarr@pve` Proxmox account and the Gluetun control API on `media-01` removed. [Retirement](../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md).

- 2026-10-05: I deployed Sure 0.7.5-hotfix.1 on `docker-main` at `https://sure.alphasecunited.com` through NPM host 36, as four containers on TCP 3005. [Deployment](../../../Archive/Platforms/Sure/Documentation/Change%20Records/Deployment%20-%202026-10-05.md).

- 2026-10-02: I updated host packages on all twelve running Linux guests. Docker Engine is 29.8.2 on all nine Docker hosts; Wazuh central packages are 4.14.8-1. Six VM reboots remain pending. [Maintenance and verification](../../Maintenance/Guest%20Package%20Updates%20-%202026-10-02.md).

- 2026-09-28: I replaced BookLore with BookOrbit v3.1.0 and PostgreSQL 18.6 on `docker-main`, preserving TCP 6060 and the BookLore HTTPS address. All 42 books imported, and the old application and MariaDB containers were removed. [Migration](../../../Platforms/BookOrbit/Documentation/Change%20Records/Migration%20from%20BookLore%20-%202026-09-28.md).

- 2026-09-27: I removed WUD from all six hosts and retired its monitoring, deployment and HTTPS configuration. [Retirement](../../../Platforms/Prometheus/Documentation/Change%20Records/WUD%20Retirement%20-%202026-09-27.md).

- 2026-09-27: I deployed Homarr 1.77.2 on `docker-main` at `https://dashboard.alphasecunited.com` through NPM host 34. [Deployment](../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Deployment%20-%202026-09-27.md).

- 2026-09-24: Weebarr, deployed on `media-01` on 2026-09-21, was absent: no container, image or Compose entry, and its proxy host and DNS record deleted. [Weebarr Retirement](../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Retirement%20-%202026-09-25.md).
- 2026-09-23: I moved VM 103 `win11-dev` from Green to Grey. [Migration record](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Grey%20Migration%20-%202026-09-23.md).
- 2026-09-22: The internal documentation site and Homelab Dashboard containers on `docker-main` stopped at 3:39 and 3:40 AM Eastern and were still stopped on 2026-09-24. I retired Homelab Dashboard on 2026-09-26; the internal documentation site remains stopped.

## Cluster State

All five nodes report `pve-manager/9.3.1` on kernel `7.0.14-36-pve` after the [2026-12-23 PVE 9.3.1 update](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/PVE%209.3.1%20Update%20and%20Node%20Reboots%20-%202026-12-23.md), keep their lowercase `.galaxy` FQDN, and hold quorum at five of five votes.

| Node | FQDN | PVE | Running kernel (2026-12-23) | Newest installed kernel (2026-12-23) |
| --- | --- | --- | --- | --- |
| grey-server | `grey-server.galaxy` | 9.3.1 | `7.0.14-36-pve` | `7.0.14-36-pve` |
| purple-server | `purple-server.galaxy` | 9.3.1 | `7.0.14-36-pve` | `7.0.14-36-pve` |
| blue-server | `blue-server.galaxy` | 9.3.1 | `7.0.14-36-pve` | `7.0.14-36-pve` |
| red-server | `red-server.galaxy` | 9.3.1 | `7.0.14-36-pve` | `7.0.14-36-pve` |
| green-server | `green-server.galaxy` | 9.3.1 | `7.0.14-36-pve` | `7.0.14-36-pve` |

## Guest Workloads

| Guest | Type | Node | Role | Key workloads |
| --- | --- | --- | --- | --- |
| HQ-DC01 | VM 301 | green-server | First domain controller for `ad.alphasecunited.com` (`192.168.65.10`, VLAN 65) | AD DS, AD-integrated DNS, global catalog, all five operations master roles<br>LDAPS on TCP 636 since 2026-09-20<br>OpenSSH |
| ubuntu-dev | VM 105 | grey-server | Ubuntu development workstation | GNOME Shell 50.1<br>Docker 29.7.2<br>VS Code 1.136.1<br>Node.js 24.19.0 via nvm<br>GitHub CLI 2.98.0<br>Wazuh agent 4.14.8<br>node_exporter 1.10.2<br>Samba (SMB2 to SMB3, TCP 445 on `lo` and `ens18`, shares `ai-agent` and `shared-folder`, Samba user `dkadi`), see [Samba](../../../Platforms/Samba/README.md)<br>Tailscale 1.104.7 (`tag:dev`, Tailscale SSH, MagicDNS) |
| ansible-01 | LXC 100 | blue-server | Automation and node provisioning | Ansible 14.2.0 / ansible-core 2.21.2<br>Semaphore 2.19.12<br>Galaxy PXE<br>tftpd-hpa 5.2+20240610-3<br>Wazuh agent 4.14.8 |
| docker-main | LXC 110 | grey-server | Immich and the GPU, Docker apps | Immich 4.0.0<br>Dockhand 1.0.51<br>Forgejo 16.0.7<br>BookOrbit 3.2.0<br>CLI Proxy API 8.1.23<br>Wazuh agent 4.14.8 |
| monitor-01 | LXC 104 | blue-server | Infrastructure monitoring (`192.168.73.2`, VLAN 73) | Prometheus 3.17.0<br>Grafana 13.4.0<br>Loki 3.7.11<br>Grafana Alloy 1.23.0<br>Proxmox exporter 3.10.1<br>blackbox exporter 0.28.0<br>NUT exporter<br>Discord alert bot<br>PeaNUT 6.0.0<br>cAdvisor 0.60.6<br>Hawser Edge 0.2.50<br>Wazuh agent 4.14.8 |
| docker-network | LXC 107 | blue-server | Network access control plane | Nginx Proxy Manager 2.15.1<br>Hawser Edge 0.2.50<br>Wazuh agent 4.14.8 |
| docker-blue | LXC 108 | red-server | Remote access | RustDesk hbbs / hbbr 1.1.16<br>Hawser Edge 0.2.54<br>Wazuh agent 4.14.8 |
| app-01 | VM 116 | purple-server | App platform, temporarily stopped since 2026-10-09; automatic startup disabled | Installed: Coolify 4.4.3<br>Traefik 3.7.12<br>PostgreSQL 15.19 / Redis 7.4.11 / Sentinel 1.0.2<br>cAdvisor 0.60.6<br>node_exporter / Wazuh agent 4.14.8 |
| edge-01 | VM 121 | purple-server | Edge ingress | Caddy 2.6.2<br>cloudflared 2026.10.0<br>Wazuh agent 4.14.8 |
| security-01 | VM 200 | green-server | Security monitoring (`192.168.72.2`, VLAN 72) | Wazuh 4.14.10<br>node_exporter<br>cAdvisor<br>Hawser Edge 0.2.50 |
| alpha-prod-01 | VM 401 | purple-server | Voice and game services | [Vanilla Minecraft Java Edition 26.3](../../../Platforms/Minecraft/README.md), LAN and public Playit verified<br>Two TeamSpeak 3 Server 3.13.8 instances<br>TS3 Manager<br>TeamSpeak reachability collector<br>Playit agent<br>Hawser Edge 0.2.50<br>Wazuh agent 4.14.8 |
| splunk-siem | VM 109 | red-server, shut down since 2026-12-15 | SIEM (`192.168.72.3`, VLAN 72) | Splunk Enterprise 10.4.0<br>Enterprise Security 8.5.1<br>SC4S<br>No Wazuh agent |
| media-01 | LXC 842 | red-server | Media automation and playback | Jellyfin 12.2.0<br>Seerr 3.5.0<br>Sonarr 4.0.20 / Radarr 6.4.4 / Prowlarr 2.6.5<br>FlareSolverr 3.5.2<br>qBittorrent 5.2.4 through Gluetun and Proton VPN<br>Hawser Edge 0.2.50<br>Wazuh agent 4.14.8 |

## HQ-DC01

The forest build, LDAPS and the management tooling are recorded under [Active Directory](../../../Platforms/Active%20Directory/README.md). `HQ-DC02` and `HQ-MGT01` were destroyed on 2026-12-15 ([retirement](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md)); the rest of this paragraph is their last reading. On 2026-09-25 `azcmagent show` on HQ-MGT01 reported agent 1.67.03504.3207, status Connected, and a heartbeat at 1:32 AM Eastern. The `WindowsAdminCenter`, `WindowsAdminCenterAccountManagement`, `AADConnectProvisioningAgent` and `himds` services were running. The Windows Admin Center executables read file version 2.7.21.5; the Active Directory extension 0.86.0 and DNS extension 2.76.0 are the 2026-09-12 readings. No Windows guest runs a Wazuh agent.

## ansible-01

| Workload | Details |
| --- | --- |
| Ansible | Control node; `ansible` resolves to `/usr/local/bin/ansible`, community 14.2.0 with ansible-core 2.21.2. The Debian packages `ansible` 12.0.0 and `ansible-core` 2.19.4 are also installed and shadowed on PATH |
| Semaphore | 2.19.12 since 2026-10-05, installed from the upstream `.deb` after a checksum match; systemd unit active, running as root from `/root/config.json` with SQLite at `/root/database.sqlite`; HTTP UI on TCP 3000; three projects (Server-SSH 13 templates, Fleet-Updates 6, Monitoring-Exporters 4), 23 templates, no schedules |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `009` as `ansible-01` |
| Galaxy PXE | `galaxy-pxe.service`; enabled and active since 2026-08-01; `/usr/bin/python3 /usr/local/lib/galaxy-pxe/galaxy_pxe.py` from `/etc/systemd/system/galaxy-pxe.service`; HTTP on `0.0.0.0:8080` with `--base-url http://192.168.40.36:8080`; machine registry `/etc/galaxy-pxe/machines.json`, state `/var/lib/galaxy-pxe/state.json`, assets `/srv/galaxy-pxe`; `ProtectSystem=strict` with `/var/lib/galaxy-pxe` the one writable path. Platform record at [Galaxy PXE](../../../Platforms/Galaxy%20PXE/README.md) |
| tftpd-hpa | 5.2+20240610-3 from APT; `tftpd-hpa.service` enabled and active; UDP 69; root `/srv/tftp`; serves the UEFI boot chain Galaxy PXE hands out |
| Containers | Docker is not installed |

## ubuntu-dev

This is the Ubuntu development workstation on VM 105, and it is where I now develop. I added it to this inventory on 2026-08-13; it had been running since 2026-08-12 with no record here.

It took CLI Proxy API from `debian-dev` on 2026-08-13 and hosted it until I moved the deployment to `docker-main` on 2026-08-19. After the new HTTPS and authenticated model paths passed, I removed the old container, Compose network, project files, credential state, logs, plugins, and migration cache from this VM.

The login account is `ai-agent`, under the single-account exception the Linux Host Baseline Standard gives this workstation role, as it did on `debian-dev`. I applied the Linux Host Baseline Standard on 2026-08-13: the sudo grant moved out of `/etc/sudoers` into a `0440` drop-in, SSH took the six hardening settings, root is locked, the clock and locale are `America/New_York` and `en_US.UTF-8`, and cloud-init is disabled. It joined fleet monitoring the same day as Wazuh agent `020` and node_exporter target.

Node.js is installed per-user through nvm rather than system-wide. It resolves in an interactive shell but not in a non-interactive one, so scripts, cron jobs, and remote commands do not find `node` on PATH.

| Workload | Details |
| --- | --- |
| GNOME desktop | Ubuntu GNOME; GNOME Shell 50.1, GDM 50.1 |
| Docker | Docker CE 29.7.2 with Compose v5.5.0 on 2026-09-06; installed 2026-08-13 |
| VS Code | 1.136.1 on 2026-09-06 |
| Node.js | 24.19.0 via nvm, user scope |
| GitHub CLI | 2.98.0 on 2026-09-06, authenticated as `Duresa7` |
| Wazuh agent | 4.14.8 since 2026-10-05, manager ID `020`, manager `192.168.72.2`; version held in apt |
| node_exporter | `prometheus-node-exporter` 1.10.2, `192.168.50.179:9100` since 2026-11-17 |
| SSH | key-based login; host signing key registered on GitHub for verified commits |

## Dockhand management

[Dockhand 1.0.51](../../../Platforms/Dockhand/README.md) runs on `docker-main` at `https://dockhand.alphasecunited.com`, again since 2026-12-15 after a day on `docker-blue`; it replaced Dockge on 2026-09-15. It manages `docker-main` through the local Docker socket and six hosts through Hawser Edge agents: `docker-blue`'s agent runs 0.2.54 since 2026-12-15, and the other five read 0.2.50 after the 2026-10-05 updater run. `app-01` runs no Hawser agent, so Coolify's containers stay outside Dockhand. On 2026-09-16 the fleet held 64 running containers in 42 Compose projects, all imported for UI editing. Dockhand rewrote 11 of those 42 host files into its own JSON form when it imported them, so the tracked copies under each platform's `Configuration/` are the authored reference. [Replacement record](../../../Platforms/Dockhand/Documentation/Change%20Records/Dockge%20Replacement%20-%202026-09-15.md), [registry and agent cutover](../../../Platforms/Dockhand/Documentation/Change%20Records/Registry%20and%20Agent%20Cutover%20-%202026-09-15.md).

## docker-main

Ten containers run since 2026-12-15: Immich's four, Dockhand, Forgejo, BookOrbit's two, CLI Proxy API and cAdvisor. Those four apps came back that day after a day on `docker-blue`, and the Hawser agent left because Dockhand reaches this host through its own socket again ([move back](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md)). On 2026-12-14 I moved BookOrbit, Forgejo, Dockhand and CLI Proxy API to `docker-blue` and deleted App Portal; earlier the same day I retired Sure, Ollama, Open WebUI and the stopped documentation site. 17 containers were running on 2026-11-01 after I retired Homarr.

| Workload | Details |
| --- | --- |
| Immich | Server and machine learning v4.0.0 since 2026-12-19 (`v4-cuda` for machine learning, `v2` model revision, OCR `PP-OCRv6_medium`); PostgreSQL 19.0 with VectorChord 1.5.0 (`19-vectorchord1.5.0-upgrade`) and Valkey 9; NVENC transcoding and CUDA machine learning on the GTX 1080 Ti since 2026-09-05; TCP 2283 |
| Dockhand | v1.0.51 (`fnsys/dockhand:v1.0.51`, digest-pinned) since 2026-10-05; hub for all seven environments; `192.168.40.35:3003`; NPM host 31 |
| Forgejo | 16.0.7 from `codeberg.org/forgejo/forgejo:16`, HTTP 3000 and SSH 222; also the private registry for the `homelab-images` custom images |
| BookOrbit | v3.2.0 since 2026-10-05 (digest-pinned), with PostgreSQL 18; TCP 6060; library at `/data/booklore/books` on `hddpool-1` |
| CLI Proxy API | v8.1.23-homelab.3 since 2026-12-15, my own image with my management panel compiled in, built here that day after the service came back from a day on `docker-blue`, with its build tree at `/opt/src/cliproxyapi-custom`; Dockhand does not manage it; Compose under `/opt/docker/cli-proxy-api`; TCP 8317 plus five auxiliary listeners; published internally as `https://aiproxy.alphasecunited.com` |
| cAdvisor | `ghcr.io/google/cadvisor:latest` on TCP 9101 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `021`, enrolled 2026-09-06 after the old agent was found pointing at the manager's pre-migration address. [Re-enrollment record](../../../Platforms/Wazuh/Documentation/Change%20Records/docker-main%20Agent%20Re-enrollment%20-%202026-09-06.md) |
| Host services | node_exporter on 9100 (systemd), `wazuh-agent`, `php8.2-fpm` |
| Project directories | Compose projects live under `/opt/docker`. I removed five container-less leftover projects there on 2026-09-06; see [Documentation Staleness Audit - 2026-09-06](../../Maintenance/Documentation%20Staleness%20Audit%20-%202026-09-06.md) |

## monitor-01

| Workload | Details |
| --- | --- |
| Prometheus | 3.15.0 on TCP 9090; `restart: always`; 15-day retention; 50 of 50 targets up on 2026-10-05 across six jobs: blackbox 22, cAdvisor 8, node 17, NUT 1, Proxmox 1, self-scrape 1. Prometheus holds no alert rules |
| Grafana | 13.2.3 on TCP 3000; 23 alert rules in `alphasec-united-alerts.yaml` and one contact point, `discord-bot`; 27 dashboards in the [Prometheus platform](../../../Platforms/Prometheus/README.md) configuration |
| Proxmox exporter | 3.10.1 on TCP 9221, using `pve-exporter@pve!monitor01` with `PVEAuditor` |
| blackbox exporter | 0.28.0 on TCP 9115; probes the internal NPM names plus the alert bot's health endpoint |
| NUT exporter | `hon95/prometheus-nut-exporter:latest` on TCP 9995; scrapes UPS-02 on grey-server; UPS-01 has had no data path since 2026-08-28 |
| Loki and Alloy | Loki 3.7.11 with 30-day retention and Alloy 1.23.0 shipping every container's log on the host, both on the Compose network with no published port, since 2026-12-21 ([record](../../../Platforms/Prometheus/Documentation/Change%20Records/BuildMed%20Monitoring%2C%20Loki%20and%20Build%20Machine%20Exporters%20-%202026-12-21.md)) |
| BuildMed monitoring | Folder `BuildMed` in Grafana 13.4.0 since 2026-12-21: four dashboards, five rules routed to the BuildMed Discord's `#devops`, and `windows_exporter` 0.32.2 scraped on Jedi PC and Andor ([record](../../../Platforms/Prometheus/Documentation/Change%20Records/BuildMed%20Monitoring%2C%20Loki%20and%20Build%20Machine%20Exporters%20-%202026-12-21.md)) |
| Discord alert bot | `forgejo.alphasecunited.com/homelab-images/alert-bot:stable`, container created 2026-09-16; receives Grafana webhooks on TCP 8080 over the Compose network and posts to one Discord channel. Source in [Discord Alert Bot](../../../Platforms/Discord%20Alert%20Bot/README.md) |
| node_exporter | Debian `prometheus-node-exporter` 1.9.0-1+b4 on TCP 9100, systemd |
| cAdvisor | 0.60.6 on TCP 9101 |
| PeaNUT | 6.0.0; UPS dashboard on `192.168.73.2:8090`; its configuration lists NUT servers red-server and grey-server on TCP 3493 |
| Hawser | 0.2.50 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `010` as `monitor-01` |
| Network | Static 192.168.73.2/24 on `MONITOR-A`, VLAN 73; UniFi DHCP serves .6 through .254 |

The [Uptime dashboard](../../../Platforms/Prometheus/Documentation/Change%20Records/Uptime%20Dashboard%20-%202026-09-15.md) went live on 2026-09-15 with 29 service checks. `edge-uptime.timer` on edge-01 reports the Cloudflare connection count and the Caddy and Coolify origin responses through the node_exporter textfile collector.

## docker-blue

Five containers run since 2026-12-15: RustDesk's two, cAdvisor, and the Hawser agent with its stopped updater. Dockhand, Forgejo, BookOrbit and CLI Proxy API ran here from 2026-12-14 until they went back to `docker-main` on 2026-12-15 ([move back](../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-blue%20Apps%20Moved%20Back%20to%20docker-main%20-%202026-12-15.md)). The root disk is 30G since 2026-12-14, 3.4G used after the apps left. cloudflared and the Discord alert bot do not run here.

| Workload | Details |
| --- | --- |
| RustDesk | `hbbs` and `hbbr` 1.1.16 from `rustdesk/rustdesk-server:latest`; [platform record](../../../Platforms/RustDesk/README.md) |
| Hawser | Edge agent 0.2.54 since 2026-12-15, `/opt/docker/hawser/compose.yaml`, with a stopped `hawser-updater`; Dockhand environment 2 |
| cAdvisor | `ghcr.io/google/cadvisor:latest` 0.60.6 |
| Docker runtime | Docker Engine 29.9.3 and containerd 2.4.2 after the 2026-11-06 fleet update; runc 1.5.1 was last recorded on 2026-09-06 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `007` as `docker-blue` |

## docker-network

| Workload | Details |
| --- | --- |
| Nginx Proxy Manager | 2.15.1, pinned by tag and excluded from Dockhand updates since 2026-09-25; Compose under `/opt/docker/nginx-proxy-manager`; 22 live proxy hosts on 2026-12-09; one Let's Encrypt certificate for `*.alphasecunited.com` and the apex, valid to 2026-12-08, used by every live host. [Platform record](../../../Platforms/Nginx%20Proxy%20Manager/README.md) |
| Shared proxy network | External Docker network `proxy`, subnet `172.31.85.0/24`; Nginx Proxy Manager uses `172.31.85.10` |
| cAdvisor, Hawser | Running; cAdvisor 0.60.6, Hawser 0.2.50 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `011` as `docker-network` |

## app-01

I stopped VM 116 on 2026-10-09 and disabled automatic startup. The installed workloads below are offline; the same-day running-state checks describe the period before shutdown. [Deployment and verification](../../../Platforms/Minecraft/Documentation/Change%20Records/Deployment%20-%202026-10-09.md).

| Workload | Details |
| --- | --- |
| Coolify | 4.4.3, verified 2026-10-09 from the running image tag, `COOLIFY_VERSION`, and `/var/www/html/config/constants.php` (the image label `v4.5.1-33486634677` is not the app version); Sentinel 1.0.2, PostgreSQL 15.19, Redis 7.4.11. No separate realtime container; Coolify itself publishes ports 6001-6002. [Live verification](../../../Platforms/Coolify/README.md#containers-verified-2026-10-09) |
| Traefik | Coolify ingress proxy `traefik:v3.7`, label v3.7.12 |
| cAdvisor | 0.60.6 since 2026-10-05 |
| Generated apps | None on 2026-10-09; the complete Docker inventory held six running, healthy platform and monitoring containers and no stopped containers |
| node_exporter | `node_exporter.service` active on 2026-10-09 |
| Hawser | Not installed; Coolify manages this host |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `004` as `app-01` |

## edge-01

| Workload | Details |
| --- | --- |
| Caddy | 2.6.2, unit active on 2026-09-25 |
| cloudflared | 2026.10.0, installed by the 2026-10-05 package run and running since I restarted the unit the same night; four tunnel connections registered. [Tunnel record](../../../Infrastructure/Network/Cloudflare/Configuration/edge-01.md) |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `005` as `edge-01` |
| Containers | Docker is not installed |

## security-01

| Workload | Details |
| --- | --- |
| Wazuh | Manager, indexer and dashboard; `wazuh-control info` reports v4.14.8 on 2026-10-02; all three services active |
| node_exporter | 1.9.0 on 9100 |
| cAdvisor | `ghcr.io/google/cadvisor:latest` on 9101 from `/opt/docker/cadvisor` |
| Hawser | 0.2.50 |
| Network | Static `192.168.72.2/24` on Security-A, VLAN 72 |

## alpha-prod-01

Eight containers were running on 2026-09-25. On 2026-10-09 I verified eight running containers, now including Minecraft and excluding the retired WUD stack, plus the stopped Hawser updater. Since 2026-10-11 the VM has 8 GiB maximum and minimum RAM, six vCPUs and a 60 GiB disk.

| Workload | Details |
| --- | --- |
| Minecraft | Vanilla Java Edition 26.3, protocol 777, `itzg/minecraft-server:stable-java25`; TCP 25565; 4 GiB maximum heap, 5 GiB container limit since 2026-10-11; world under `/opt/docker/minecraft/data`; managed as `minecraft` in Dockhand environment 6; `allow-flight=true` since 2026-11-01. LAN, loopback and the retained public Playit tunnel verified on 2026-10-09. `minecraft.alphasecunited.com` resolves through Cloudflare; SRV login transport verified, custom hostname server-list ping rejected. [Platform record](../../../Platforms/Minecraft/README.md) |
| TeamSpeak | `ts-valorant-02` and `ts-valorant-03`, both TeamSpeak 3 Server 3.13.8, recreated 2026-09-18. [Teamspeak Hosting](../../../Platforms/Teamspeak%20Hosting/README.md) |
| TS3 Manager | `joni1802/ts3-manager` on TCP 9000, NPM host 22 |
| TeamSpeak reachability collector | `teamspeak-monitor` from `forgejo.alphasecunited.com/homelab-images/teamspeak-monitor:stable`; reads each server's public SRV record every cycle and feeds the reachability dashboard |
| Playit agent | `ghcr.io/playit-cloud/playit-agent:latest`, image label 1.0; three tunnels since 2026-10-09, serving both TeamSpeak instances and Minecraft |
| cAdvisor, Hawser | cAdvisor 0.60.6, Hawser 0.2.50 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `006` as `alpha-prod-01` |

## splunk-siem

| Workload | Details |
| --- | --- |
| Splunk Enterprise | 10.4.0, build f798d4d49089; the VM has been shut down on `red-server` since 2026-12-15. 65 apps under `/opt/splunk/etc/apps`, 36 of them disabled, including `unifi_insights`, `wazuh_insights`, `ocsf_cim_addon_for_splunk`, `Splunk_ML_Toolkit` and `cefutils`. [Platform record](../../../Platforms/Splunk/README.md) |
| Enterprise Security | 8.5.1, installed with its apps disabled since 2026-12-15 |
| SC4S | Podman container `SC4S` from `ghcr.io/splunk/splunk-connect-for-syslog/container3:latest`, healthy; `sc4s.service` active; receives CEF on TCP and UDP 1514 and forwards to Splunk HEC over HTTPS 8088 |
| Other | `unifi-flow-collector` and `/opt/unifi-flow-collector` removed on 2026-12-15 ([record](../../../Platforms/Splunk/Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md)) |
| Wazuh agent | None |
| Network | Static `192.168.72.3/24` on Security-A, VLAN 72 |

## media-01

Ten containers were running after WUD retirement on 2026-09-27: eight in the `media-stack` Compose project at `/opt/media-stack/compose.yml`, plus `cadvisor` and `hawser` under `/opt/docker/`. The earlier 2026-09-24 count was 11, including WUD.

| Workload | Details |
| --- | --- |
| Jellyfin | 12.2.0 (`/System/Info/Public`, 2026-10-05), server name `Jelly-Media`, TCP 8096; Movies, TV Shows and Anime libraries; Intel Quick Sync render device. [Media Stack](../../../Platforms/Media%20Stack/README.md) |
| Seerr | v3.5.0 from `ghcr.io/seerr-team/seerr:latest`; the container is still named `jellyseerr`; TCP 5055 |
| Arr services | Sonarr 4.0.20.3014 (TCP 8989), Radarr 6.4.4.10685 (TCP 7878), Prowlarr 2.6.5.5623 (TCP 9696), all LinuxServer images |
| FlareSolverr | v3.5.2 |
| Download path | qBittorrent 5.2.3 (libtorrent 2.0.14) in the `qmcgaw/gluetun:latest` network namespace, UI on TCP 8080; Gluetun carries no version label (image built 2026-09-23, revision 1267bae) |
| cAdvisor, Hawser | cAdvisor 0.60.6 on 9101, Hawser 0.2.50 |
| Wazuh agent | 4.14.8-1 since 2026-10-05, held; manager ID `008` as `media-01` |
| Storage | `/` is the 100G `local-lvm` root volume (98G usable, 15% used); `/data` is the red-server HDD bind mount, `/dev/sda1` ext4, 916G usable with 541G used (60%) on 2026-09-24 |
| Network | Static `192.168.40.42` on VLAN 40; no gateway inbound port forward |

## Galaxy Proxmox node monitoring

| Node | Exporter | Service | Endpoint | State |
|---|---|---|---|---|
| grey-server | Manual `node_exporter` 1.9.0 | `node_exporter.service` | `192.168.70.10:9100` | Enabled, active, Prometheus `UP` |
| purple-server | Debian `prometheus-node-exporter` 1.9.0-1+b4 | `prometheus-node-exporter.service` | `192.168.70.11:9100` | Enabled, active, Prometheus `UP` |
| blue-server | Debian `prometheus-node-exporter` 1.9.0-1+b4 | `prometheus-node-exporter.service` | `192.168.70.12:9100` | Enabled, active, Prometheus `UP` |
| red-server | Debian `prometheus-node-exporter` 1.9.0-1+b4 | `prometheus-node-exporter.service` | `192.168.70.13:9100` | Enabled, active, Prometheus `UP` |
| green-server | Debian `prometheus-node-exporter` 1.9.0-1+b4 | `prometheus-node-exporter.service` | `192.168.70.14:9100` | Enabled, active, Prometheus `UP` |

## Wazuh agent coverage

On 2026-10-06 at 12:05 AM Eastern, after the agent upgrade, `agent_control -l` on `security-01` listed the manager (`000`) and 15 remote agents. `splunk-siem` and the Windows guests run no agent. I removed `debian-dev`'s agent `019` on 2026-08-14 and `game-01`'s agent `018` on 2026-09-12. The version column is the 2026-10-05 package reading after the [fleet update](../../Maintenance/Fleet%20Update%20-%202026-10-05.md); every host holds the package at 4.14.8-1, the manager's own version.

| Host | Manager ID | Version (2026-10-05) | Group | State (2026-10-06) |
|---|---:|---|---|---|
| app-01 | 004 | 4.14.8 | default | Active |
| edge-01 | 005 | 4.14.8 | default, edge | Active |
| alpha-prod-01 | 006 | 4.14.8 | default | Active |
| docker-blue | 007 | 4.14.8 | default | Active |
| media-01 | 008 | 4.14.8 | default | Active |
| ansible-01 | 009 | 4.14.8 | default | Active |
| monitor-01 | 010 | 4.14.8 | default | Active |
| docker-network | 011 | 4.14.8 | default | Active |
| grey-server | 013 | 4.14.8 | default, proxmox | Active |
| purple-server | 014 | 4.14.8 | default, proxmox | Active |
| blue-server | 015 | 4.14.8 | default, proxmox | Active |
| red-server | 016 | 4.14.8 | default, proxmox | Active |
| green-server | 017 | 4.14.8 | default, proxmox | Active |
| ubuntu-dev | 020 | 4.14.8 | workstation | Active |
| docker-main | 021 | 4.14.8 | default | Active |

## Guest exporter coverage

Added 2026-07-25, completed 2026-07-28. Every running Linux guest now exports on 9100, all at `node_exporter` 1.9.0 except `ubuntu-dev`, added 2026-08-13, where Ubuntu 26.04 ships 1.10.2. `docker-main` and `splunk-siem` run the upstream binary because their distributions can't supply that version: bookworm offers only 1.5.0-1+b6, and Rocky 10.2 offers none. Rollout is owned by [monitoring-exporters](../../../Platforms/Ansible/Source/monitoring-exporters/README.md). The cAdvisor container counts below are a Prometheus readback of `container_last_seen` on 2026-09-07, 70 containers across the nine cAdvisor hosts.

| Guest | Install method | Service | Endpoint | cAdvisor |
|---|---|---|---|---|
| docker-main | Upstream binary (Debian 12 bookworm) | `node_exporter.service` | `192.168.40.35:9100` | 9101, 15 containers, `overlay2` |
| docker-network | Debian package | `prometheus-node-exporter.service` | `192.168.85.2:9100` | 9101, 6 containers, `overlayfs` |
| docker-blue | Debian package | `prometheus-node-exporter.service` | `192.168.40.39:9100` | 9101, 9 containers, `overlayfs` |
| media-01 | Debian package | `prometheus-node-exporter.service` | `192.168.40.42:9100` | 9101, 11 containers, `overlayfs` |
| alpha-prod-01 | Debian package | `prometheus-node-exporter.service` | `192.168.80.118:9100` | 9101, 8 containers, `overlayfs` |
| ansible-01 | Debian package | `prometheus-node-exporter.service` | `192.168.40.36:9100` | No containers |
| splunk-siem | Upstream binary (Rocky Linux 10.2) | `node_exporter.service` | `192.168.72.3:9100` | Podman, not applicable |
| app-01 | Pre-existing manual binary, left alone | `node_exporter.service` | `192.168.80.10:9100` | 9101, 7 containers, `overlayfs` |
| monitor-01 | Debian package | `prometheus-node-exporter.service` | `192.168.73.2:9100` | 9101, 9 containers, `overlayfs` |
| edge-01 | Manual binary | `node_exporter.service` | `192.168.30.10:9100` | No containers |
| ubuntu-dev | Ubuntu package | `prometheus-node-exporter.service` | `192.168.50.179:9100` | Not installed |

`security-01` also carries cAdvisor on 9101 with two containers; its row is in the guest table above.

`app-01` had been serving on 9100 since before this change and simply wasn't scraped. cAdvisor covered `docker-main` alone from 2026-07-25 to 2026-07-26, because v0.52.1 registers no containers under Docker 29's `overlayfs` driver. v0.60.5 from `ghcr.io/google/cadvisor` handles the containerd snapshotter. A Prometheus query on 2026-07-28 returned 53 named containers across all eight Docker hosts; eight are the cAdvisor containers. See [the troubleshooting record](../../../Platforms/Prometheus/Documentation/Troubleshooting/cAdvisor%20Registers%20No%20Containers%20Under%20the%20Docker%2029%20overlayfs%20Driver%20-%202026-07-25.md).

## Galaxy UPS telemetry

| Node | NUT version | Device | Endpoint | State |
| --- | --- | --- | --- | --- |
| red-server | 2.8.1-5 | `ups01`, APC Back-UPS Pro BR1500MS2 (UPS-01) | None | Disabled 2026-08-31: the `[ups01]` stanza is commented out in `/etc/nut/ups.conf`, `nut-server` is inactive, and `upsc -l` lists nothing. UPS-01's data cable has been disconnected since 2026-08-28. Re-read 2026-09-06 |
| grey-server | 2.8.1-5 | `ups02`, APC Back-UPS RS 1500MS2 (UPS-02) | `192.168.70.10:3493` | Driver and server active; `nut-monitor` disabled; `upsc -l` returns `ups02`. Re-read 2026-09-06 |
