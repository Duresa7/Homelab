# Completed Work

**Created:** 2026-08-09  
**Last updated:** 2026-11-17

This is my public history of work closed from [TODO.md](TODO.md): one line per item, newest first, with a link to the record that holds the detail. Active priorities, scheduled work, and system backlogs stay in that file.

## Completed

- [x] 2026-11-17: [E2B retired](Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md) ahead of its 2026-11-25 review. VM 113 `e2b-01`, its volumes, NPM hosts 39 to 42 and certificate 3, four DNS names, Wazuh agent `022`, the ssh-mcp profile and the Ansible entries removed; records archived.
- [x] 2026-11-12: [NetBird retired](Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md). Control plane, data, routing-peer client, proxy host, DNS name, probe and fleet-update entry removed from the lab; remote access is the UniFi WireGuard server alone.
- [x] 2026-11-12: [Container image updates](Operations/Maintenance/Container%20Image%20Updates%20-%202026-11-12.md) on seven Docker hosts: Immich v3.4.1, CLI Proxy API, two Postgres minors, the media-01 services, the alpha-prod-01 game services and Hawser everywhere, all healthy afterwards.
- [x] 2026-10-15: [Minecraft DNS pinned to `192.168.80.1`](Platforms/Minecraft/Documentation/Change%20Records/Pinned%20DNS%20Resolver%20-%202026-10-15.md). The container no longer depends on Alpha's resolver file being ready at boot, after the race hit it twice that day. A test reboot of `alpha-prod-01` lost the race again and Minecraft still resolved its authentication names.
- [x] 2026-10-15: [Stale UniFi challenge record deleted](Infrastructure/Network/Cloudflare/Documentation/Change%20Records/UniFi%20DDNS%20Token%20Separation%20-%202026-10-13.md#open). UniFi's certificate manager left the `_acme-challenge.unifi.duresakadi.com` TXT record behind after its 2026-10-13 renewal ([incident](Security/Incidents/UniFi/Dynamic%20DNS%20Never%20Updated%20the%20Console%20Name%20-%202026-10-13.md)). The check after the next renewal stays in [TODO.md](TODO.md).

- [x] 2026-10-15: [`nic0` offloads disabled on Purple, Green and Red](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/nic0%20Offloads%20Disabled%20on%20Purple,%20Green%20and%20Red%20-%202026-10-15.md). A `post-up` line turns TSO, GSO and GRO off at every boot, the community workaround for the [I219 transmit hang](Security/Incidents/Galaxy/Purple%20Server%20NIC%20Transmit%20Hang%20-%202026-10-14.md). All three nodes kept it through a reboot the same morning.

- [x] 2026-09-26: [Retired Homelab Dashboard](Archive/Platforms/Homelab%20Dashboard/Documentation/Change%20Records/Retirement%20-%202026-09-26.md), removed its deployment and access, and cleared its unreachable alert.

- [x] 2026-09-24: [ObiPC sign-in review](Security/Assessments/ObiPC%20Sign-In%20Review%20-%202026-09-24.md). ObiPC was unreachable over SSH, so I checked both domain controllers for its sign-in events instead.
- [x] 2026-09-24: [CT 107 and CT 108 HA removal](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/CT%20107%20and%20CT%20108%20HA%20Removal%20-%202026-09-24.md). Galaxy has no HA resources; `ha-manager config` is empty.
- [x] 2026-09-23: [win11-dev Grey migration](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Grey%20Migration%20-%202026-09-23.md). VM 103 moved from `green-server` to `grey-server` with its 120 GiB system disk, EFI and TPM volumes.
- [x] 2026-09-23: [IK-user account disabled](Platforms/Active%20Directory/Documentation/Change%20Records/IK-user%20Account%20Disabled%20-%202026-09-23.md). Both domain controllers returned `Enabled=false` at 8:25 PM EDT.
- [x] 2026-09-23: [ObiPC event review](Security/Assessments/ObiPC%20Event%20Review%20-%202026-09-23.md). A read-only review of the day's Windows events found operational errors and application-control blocks, not another incident.
- [x] 2026-09-21: [win11-dev completion](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/win11-dev%20Completion%20-%202026-09-21.md). VM 103 became a standalone Windows 11 Pro workstation with Windows and SSH only.
- [x] 2026-09-21: [Executor 1.6.10](Platforms/Executor/README.md). The running image matched the upstream 1.6.10 digest; the 60-second tool timeout remains ([troubleshooting](Archive/Platforms/Executor/Documentation/Troubleshooting/Active%20Work%20Timeout%20in%201.6.10%20-%202026-09-21.md)).
- [x] 2026-09-20: [App Portal 0.6.0, the agent and the game catalog](Platforms/App%20Portal/Documentation/Change%20Records/Version%200.6.0,%20the%20Agent%20and%20the%20Game%20Catalog%20-%202026-09-20.md). An MSI with a `LocalSystem` agent replaced the zip updater on both PCs.
- [x] 2026-09-20: [ObiPC publisher allows](Platforms/Active%20Directory/Documentation/Change%20Records/ObiPC%20Publisher%20Allows%20-%202026-09-20.md). Seven AppLocker publisher rules in `C-WKS-ObiPC-AppControl`, Exe rules 48 to 55.
- [x] 2026-09-20: [LDAPS on the domain controllers](Platforms/Active%20Directory/Documentation/Change%20Records/LDAPS%20on%20the%20Domain%20Controllers%20-%202026-09-20.md). Each controller got a certificate it trusts, so TLS on 636 stopped resetting.
- [x] 2026-09-19: [App Portal server deployment on docker-main](Platforms/App%20Portal/Documentation/Change%20Records/Server%20Deployment%20on%20docker-main%20-%202026-09-19.md). A self-service catalog for ObiPC in place of routing every install through me.
- [x] 2026-09-18: [ObiPC rebuild and rejoin](Platforms/Active%20Directory/Documentation/Change%20Records/ObiPC%20Rebuild%20and%20Rejoin%20-%202026-09-18.md) and [recovery and settings lockdown](Platforms/Active%20Directory/Documentation/Change%20Records/ObiPC%20Recovery%20and%20Settings%20Lockdown%20-%202026-09-18.md), after the [recovery-menu wipe](Security/Incidents/Active%20Directory/ObiPC%20Wiped%20from%20the%20Recovery%20Menu%20-%202026-09-18.md).
- [x] 2026-09-18: [Coolify update to 4.3.23](Platforms/Coolify/Documentation/Change%20Records/Update%20to%204.3.23%20-%202026-09-18.md). Updated from 4.3.21 with the official upgrade script.
- [x] 2026-09-18: [Dockhand image cleanup and schedules](Platforms/Dockhand/Documentation/Change%20Records/Image%20Cleanup%20and%20Schedules%20-%202026-09-18.md).
- [x] 2026-09-16: [Portainer retirement](Archive/Platforms/Portainer/Documentation/Change%20Records/Retirement%20-%202026-09-16.md).
- [x] 2026-09-15: [Dockhand custom-image and agent update workflows](Platforms/Dockhand/Documentation/Change%20Records/Registry%20and%20Agent%20Cutover%20-%202026-09-15.md).
- [x] 2026-09-12: [Game 01 retirement](Archive/Platforms/Game%20Servers/Documentation/Change%20Records/Game%2001%20Retirement%20-%202026-09-12.md).
- [x] 2026-09-11: Restored `app-01` Wazuh manager connectivity: I repaired the manager hash-refresh restart and verified `app-01` connected after its Purple migration ([record](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/app-01%2064%20GiB%20Boot%20Disk%20Replacement%20-%202026-09-11.md)).
- [x] 2026-09-07: [Coolify moved off root SSH on app-01](Platforms/Coolify/Documentation/Change%20Records/Non-Root%20Server%20Account%20and%20Root%20SSH%20Disabled%20-%202026-09-07.md).
- [x] 2026-09-07: [Fleet access model verified and credential item collapsed](Operations/Maintenance/Fleet%20Access%20Model%20Verified%20and%20Credential%20Item%20Collapsed%20-%202026-09-07.md). Every guest matched the 2026-08-15 model, which closed the fleet access priority; the same night I aligned [PermitRootLogin on purple-server and blue-server](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/PermitRootLogin%20Aligned%20on%20purple-server%20and%20blue-server%20-%202026-09-07.md).
- [x] 2026-09-07: [NOPASSWD drop-ins removed on docker-network, monitor-01 and media-01](Operations/Maintenance/NOPASSWD%20Drop-ins%20Removed%20on%20docker-network,%20monitor-01%20and%20media-01%20-%202026-09-07.md), the last three in the fleet, an hour after `game-01`.
- [x] 2026-09-07: [NOPASSWD drop-ins removed on game-01](Archive/Operations/Maintenance/NOPASSWD%20Drop-ins%20Removed%20on%20game-01%20-%202026-09-07.md).
- [x] 2026-09-06: [Documentation staleness audit](Operations/Maintenance/Documentation%20Staleness%20Audit%20-%202026-09-06.md) and its follow-ups.
- [x] 2026-09-05: [Open WebUI internal HTTPS](Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/Open%20WebUI%20Internal%20HTTPS%20-%202026-09-05.md).
- [x] 2026-09-04: [Qwen 3.5 2B model replacement](Platforms/Ollama/Documentation/Change%20Records/Qwen%203.5%202B%20Model%20Replacement%20-%202026-09-04.md).
- [x] 2026-09-04: [GTX 1080 Ti and Ollama deployment](Platforms/Ollama/Documentation/Change%20Records/GTX%201080%20Ti%20and%20Llama%20Deployment%20-%202026-09-04.md).
- [x] 2026-09-03: SSH Manager MCP moved into one persistent service behind mcp-proxy ([troubleshooting](Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Troubleshooting/Managed%20SSH%20Manager%20Containers%20Accumulated%20Under%20long-lived%20-%202026-09-03.md), [cutover](Archive/Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/SSH%20Manager%20Shared%20Server%20Cutover%20-%202026-09-03.md)).
- [x] 2026-09-03: Second wave of Discord alerts: nine Grafana rules joined the fifteen ([rules record](Platforms/Prometheus/Documentation/Change%20Records/Certificate,%20Drive%20Health%20and%20Update%20Alert%20Rules%20-%202026-09-02.md)), and nine Splunk searches now post UniFi and Wazuh security events ([Splunk record](Platforms/Splunk/Enterprise/Documentation/Change%20Records/Discord%20Delivery%20for%20UniFi%20and%20Wazuh%20Alerts%20-%202026-09-03.md)).
- [x] 2026-09-02: [openipmi masked on four Lenovo nodes](Operations/Maintenance/openipmi%20Masked%20on%20Four%20Lenovo%20Nodes%20-%202026-09-02.md).
- [x] 2026-09-02: UniFi Threat Management no longer blocks the automation hosts' SSH bursts: I excluded the `ET SCAN Potential SSH Scan OUTBOUND` signature instead of one host at a time ([Discord alert bot record](Platforms/Discord%20Alert%20Bot/Documentation/Change%20Records/Deployment%20-%202026-09-02.md)).
- [x] 2026-09-02: [Discord alert bot](Platforms/Discord%20Alert%20Bot/Documentation/Change%20Records/Deployment%20-%202026-09-02.md).
- [x] 2026-09-01: [Executor agent client cutover](Archive/Platforms/Executor/Documentation/Change%20Records/Agent%20Client%20Cutover%20-%202026-08-31.md).
- [x] 2026-09-01: I added the credential-handling rule in my tooling: a question about a credential file is answered from non-secret metadata, never by printing its contents. This closed the follow-up from the [Splunk administrator credential incident](Security/Incidents/Splunk/Administrator%20Credential%20Printed%20to%20an%20Agent%20Session%20-%202026-08-29.md).
- [x] 2026-08-20: [supabase-01 retirement](Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Supabase%2001%20Retirement%20-%202026-08-20.md).
- [x] 2026-08-19: [Kasm Workspaces decommission](Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md).
- [x] 2026-08-19: [CLI Proxy API relocation to docker-main](Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Relocation%20to%20docker-main%20-%202026-08-19.md).
- [x] 2026-08-09: [Better Realism shutdown and Vanilla Minecraft deployment](Archive/Platforms/Game%20Servers/Documentation/Change%20Records/Better%20Realism%20Shutdown%20and%20Vanilla%20Minecraft%20Deployment%20-%202026-08-09.md).
- [x] 2026-08-09: [Better Realism MC and Playit publication](Archive/Platforms/Game%20Servers/Documentation/Change%20Records/Better%20Realism%20MC%20and%20Playit%20Publication%20-%202026-08-09.md).
- [x] 2026-08-09: [ai-bravo-02 retirement](Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/AI%20Bravo%2002%20Retirement%20-%202026-08-09.md).
- [x] 2026-08-03: Governance and structure rewrite. I replaced the documentation standard, dropped the tier system, retired 1,010 of 1,262 Markdown placeholder substitutions while retaining 252 legitimate reader or withheld-value substitutions, gave incidents one naming convention, centralised 47 diagrams under `Assets/`, and took `Governance/` out of the published tree. The record is local-only with the rest of that folder.
- [x] 2026-08-08: [debian-dev workstation baseline and toolchain build](Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/debian-dev%20Workstation%20Baseline%20and%20Toolchain%20Build%20-%202026-08-08.md).
- [x] 2026-08-08: Refreshed the deployed documentation site's host pages against live cluster state. The deployed pages had held the 2026-08-03 capture, so they published `fedora-dev` after that VM was deleted, omitted `game-01`, and showed `debian-dev` as stopped at its old size. I rebuilt the fleet snapshot from the Proxmox API across all five nodes, since the `capture-fleet.sh` the generator's comment names does not exist, and regenerated: 17 active guests and 2 templates. I also corrected the generator itself, which had drifted from reality in its hand-maintained parts: it still listed Syncthing on `docker-main` a fortnight after that service was destroyed, carried an old NetBird version, had no entry for `game-01`, and mapped no zone name for VLAN 30 after `edge-01` moved to DMZ. The capture date is now one constant rather than four hardcoded copies. The image rebuilt and the container returned healthy, `/healthz` returned `ok`, the `game-01` page returned HTTP `200`, the `fedora-dev` route returned `404`, and Nginx logged no error.
- [x] 2026-08-07: [Game servers platform on game-01](Archive/Platforms/Game%20Servers/Documentation/Deployment.md).
- [x] 2026-08-06: [Syncthing decommission](Archive/Platforms/Syncthing/Documentation/Change%20Records/Syncthing%20Decommission%20-%202026-08-06.md).
- [x] 2026-08-03: [Wazuh agent fleet deployment](Platforms/Wazuh/Documentation/Change%20Records/Agent%20Fleet%20Deployment%20-%202026-08-03.md).
- [x] 2026-08-02: Internal documentation site on `docker-main`. An unprivileged Nginx container serves static HTML with a read-only root filesystem and every Linux capability dropped.
- [x] 2026-08-01: [Galaxy cluster PVE 9.2.6 upgrade and SSH host key seeding](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/PVE%209.2.6%20Upgrade%20and%20SSH%20Host%20Key%20Seeding%20-%202026-08-01.md).
- [x] 2026-07-31: [Galaxy artifact cleanup and Green SSH parity](Operations/Maintenance/Galaxy%20Artifact%20Cleanup%20and%20Green%20SSH%20Parity%20-%202026-07-31.md).
- [x] 2026-07-31: [Blue duplicate VG incident](Security/Incidents/Galaxy/Blue%20Server%20Duplicate%20VG%20-%202026-07-30.md).
- [x] 2026-07-30: [Semaphore and Ansible project parity](Platforms/Ansible/Documentation/Change%20Records/Semaphore%20and%20Ansible%20Project%20Parity%20-%202026-07-30.md).
- [x] 2026-07-29: [Fleet artifact sweep](Operations/Maintenance/Fleet%20Artifact%20Sweep%20Execution%20-%202026-07-29.md).
- [x] 2026-07-29: [Fleet maintenance](Platforms/Ansible/Documentation/Change%20Records/Fleet%20Maintenance%20-%202026-07-28.md).
- [x] 2026-07-28: [Kasm workspace build-out](Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspace%20Build-Out%20-%202026-07-28.md).
- [x] 2026-07-28: [Kasm session isolation](Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Session%20Isolation%20-%202026-07-28.md).
- [x] 2026-07-28: [Portainer Edge Agent fleet expansion](Archive/Platforms/Portainer/Documentation/Change%20Records/Portainer%20Edge%20Agent%20Fleet%20Expansion%20-%202026-07-28.md).
- [x] 2026-07-28: [TS3 Manager internal HTTPS](Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/TS3%20Manager%20Internal%20HTTPS%20-%202026-07-28.md).
- [x] 2026-07-28: [Kasm Workspaces internal HTTPS](Archive/Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/Kasm%20Workspaces%20Internal%20HTTPS%20-%202026-07-28.md).
- [x] 2026-07-28: [TeamSpeak reachability monitoring](Platforms/Teamspeak%20Hosting/Documentation/Change%20Records/TeamSpeak%20Reachability%20Monitoring%20-%202026-07-28.md).
- [x] 2026-07-28: [Termix decommission](Archive/Platforms/Termix/Documentation/Change%20Records/Termix%20Decommission%20-%202026-07-28.md).
- [x] 2026-07-27: [UniFi zone and object consolidation](Infrastructure/Network/UniFi/Documentation/Change%20Records/Zone%20and%20Object%20Consolidation%20-%202026-07-27.md).
- [x] 2026-07-27: [Active Directory decommission](Archive/Platforms/Windows%20Servers/README.md).
- [x] 2026-07-27: Kept Galaxy VM 111 `fedora-dev`, recorded in [the 2026-07-27 VM snapshot](Archive/Operations/Inventory/Galaxy/Snapshots/VMs%20-%202026-07-27.md). I reversed that later and deleted the VM, confirmed against the cluster on 2026-08-08.
- [x] 2026-07-27: Counted Grafana SQLite locks on `monitor-01`: one successful `SQLITE_BUSY` retry and zero `level=error` lines in 24 hours ([issue 4](Platforms/Prometheus/Documentation/Troubleshooting/Grafana%20SQLite%20Locks%20Under%20Its%20Own%20Housekeeping%20-%202026-07-26.md)).
- [x] 2026-07-27: [MGMT-A final lockdown](Infrastructure/Network/UniFi/Documentation/Change%20Records/MGMT-A%20Final%20Lockdown%20-%202026-07-27.md).
- [x] 2026-07-27: Moved the three pre-scrub Git history bundles and the private redaction value map to `D:\Documents\Redaction Map`, which closed the last follow-up of the [preview server incident](Security/Incidents/Preview%20Server/LAN-Exposed%20Repository%20Root%20-%202026-07-25.md).
- [x] 2026-07-26: [PeaNUT relocation to monitor-01](Platforms/PeaNUT/Documentation/Change%20Records/Relocation%20to%20monitor-01%20-%202026-07-26.md).
- [x] 2026-07-26: [Monitoring relocation to monitor-01](Platforms/Prometheus/Documentation/Change%20Records/Monitoring%20Relocation%20to%20monitor-01%20-%202026-07-26.md).
- [x] 2026-07-25: [Fleet metrics expansion and Grafana overview](Platforms/Prometheus/Documentation/Change%20Records/Fleet%20Metrics%20Expansion%20and%20Grafana%20Overview%20-%202026-07-25.md).
- [x] 2026-07-25: [Dedicated Ansible account and fleet expansion](Platforms/Ansible/Documentation/Change%20Records/Dedicated%20Ansible%20Account%20and%20Fleet%20Expansion%20-%202026-07-25.md).
- [x] 2026-07-25: [Purple boot NVMe replacement](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Purple%20Boot%20NVMe%20Replacement%20-%202026-07-25.md).
- [x] 2026-07-25: Closed the [Internal HTTPS Service Onboarding](Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md) acceptance checks.
- [x] 2026-07-25: Closed the TeamSpeak credential remediation. The values exposed in the deployment record were redacted and rotated on 2026-07-17; I confirmed the replacements authenticate and the superseded values don't. I'm not rewriting the private repository's Git history, since rotation already invalidated what it holds.
- [x] 2026-07-24: [Kasm Workspaces deployed on `kasm-01`](Archive/Platforms/Kasm%20Workspaces/Documentation/Deployment.md).
- [x] 2026-07-23: Kasm lab torn down for a from-scratch rebuild: the [UniFi lab network](Archive/Infrastructure/Network/UniFi/Documentation/Change%20Records/Kasm%20Lab%20Network%20Simplification%20-%202026-07-23.md) went from seven VLANs to three, and the [Proxmox teardown](Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Kasm%20Lab%20Proxmox%20Teardown%20-%202026-07-23.md) destroyed the ten Kasm VMs.
- [x] 2026-07-22: [Grafana plaintext administrator credential incident](Security/Incidents/Grafana/Plaintext%20Administrator%20Credential%20-%202026-07-22.md).
- [x] 2026-07-22: [PeaNUT UPS dashboard deployment](Platforms/PeaNUT/Documentation/Change%20Records/UPS%20Dashboard%20Deployment%20-%202026-07-22.md).
- [x] 2026-07-22: [Syncthing Obsidian vault deployment](Archive/Platforms/Syncthing/Documentation/Deployment.md).
- [x] 2026-07-22: [Media Stack HDD data migration](Platforms/Media%20Stack/Documentation/Change%20Records/HDD%20Data%20Migration%20-%202026-07-22.md).
- [x] 2026-07-21: [Media Stack end-to-end acquisition test](Platforms/Media%20Stack/Documentation/Change%20Records/Application%20Onboarding%20-%202026-07-17.md).
- [x] 2026-07-20: [Ansible fleet update automation](Platforms/Ansible/Documentation/Change%20Records/Fleet%20Update%20Automation%20-%202026-07-20.md).
- [x] 2026-07-17: [Media Stack application onboarding](Platforms/Media%20Stack/Documentation/Change%20Records/Application%20Onboarding%20-%202026-07-17.md).
- [x] 2026-07-14: [SSH authorized-key baseline cleanup](Operations/Maintenance/SSH%20Authorized%20Key%20Cleanup%20-%202026-07-14.md).
- [x] 2026-07-14: [Termix SSH host onboarding](Archive/Platforms/Termix/Documentation/Change%20Records/Termix%20SSH%20Host%20Onboarding%20-%202026-07-14.md).
- [x] 2026-07-14: [Ansible and Semaphore upgrade](Platforms/Ansible/Documentation/Change%20Records/Core%20and%20Semaphore%20Upgrade%20-%202026-07-14.md).
- [x] 2026-07-14: [Ansible SSH identity automation](Platforms/Ansible/Documentation/Change%20Records/SSH%20Identity%20Automation%20-%202026-07-14.md).
- [x] 2026-07-13: [Galaxy datacenter firewall IPSet restructure](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Datacenter%20Firewall%20IPSet%20Restructure%20-%202026-07-13.md).
- [x] 2026-07-13: [Wazuh endpoint re-enrollment](Platforms/Wazuh/Documentation/Change%20Records/Endpoint%20Re-enrollment%20-%202026-07-13.md).
- [x] 2026-07-13: [Wazuh endpoint agent removal](Platforms/Wazuh/Documentation/Change%20Records/Endpoint%20Agent%20Removal%20-%202026-07-13.md).
- [x] 2026-07-13: [Security monitoring baseline cleanup](Platforms/Prometheus/Documentation/Change%20Records/Security%20Monitoring%20Baseline%20Cleanup%20-%202026-07-13.md).
- [x] 2026-07-12: [Security-A migration of Wazuh/monitoring and the SIEM on Splunk Enterprise from MGMT-A to VLAN 72](Infrastructure/Network/UniFi/Documentation/Change%20Records/Security-A%20Migration%20-%202026-07-12.md), including verified UniFi CEF ingestion at the new SIEM address.
- [x] 2026-07-12: [NetBird/NPM operational follow-ups and hardening descope](Archive/Platforms/Netbird/Documentation/Change%20Records/NPM%20Operational%20Follow-ups%20and%20Hardening%20Descope%20-%202026-07-12.md).
- [x] 2026-07-12: [NetBird first peer and routed VPN path into Access-A](Archive/Platforms/Netbird/Documentation/Change%20Records/First%20Peer%20and%20Routed%20VPN%20Path%20-%202026-07-12.md).
- [x] 2026-07-11: [NetBird and Nginx Proxy Manager HTTPS access stack on `docker-network`](Archive/Platforms/Netbird/Documentation/Deployment.md).
- [x] 2026-07-10: [Galaxy docker-network LXC and Access-A egress foundation](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Docker-Network%20LXC%20Deployment%20-%202026-07-10.md).
- [x] 2026-07-10: [Galaxy Cluster-Net Corosync link addition](Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Cluster-Net%20Corosync%20Link%20Addition%20-%202026-07-10.md).
- [x] 2026-07-09: Enterprise workspace restructure.
- [x] 2026-07-09: TNIO and Windows working-tree organization.
