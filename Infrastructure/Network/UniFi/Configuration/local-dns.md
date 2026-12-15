# UniFi Local DNS

**Created:** 2026-07-11  
**Last updated:** 2026-12-15

The UniFi gateway answers these names for the LAN. Public authoritative DNS stays in Cloudflare and holds none of them. 18 records point at Nginx Proxy Manager on `docker-network` (`192.168.85.2`), and five name the Galaxy nodes on MGMT-A. The record for Windows Admin Center on `HQ-MGT01` went on 2026-12-15.

**Last verified against the controller:** 2026-11-16, on UniFi Network 11.0.102. `unifi_list_dns_records` returned 34 static records, and every one matched this table on name, type, value, TTL and enabled state. The table had still carried `netbird`, deleted on 2026-11-12, which was the 35th row. Network 11 re-keyed the 30 records created before the upgrade to UUIDs, so the Record ID column now holds the new IDs and the 24-character IDs in older change records no longer match. The four E2B records already had UUIDs and kept them.

- 2026-09-27: I removed the `wud.alphasecunited.com` record with WUD retirement. The controller now holds 30 static records.

## Recent changes

- 2026-12-15: I deleted `hq-mgt01.ad.alphasecunited.com` when I destroyed `HQ-MGT01`. Its live ID was `e17868bf-dbbd-4fde-8dc8-6354d952136c`; the `7c12e005-...` this page carried returned 404. The delete reported the connector's body error, and a read of all records then listed 23 without it. [HQ-DC02 and HQ-MGT01 Retirement](../../../Compute/Galaxy/Documentation/Change%20Records/HQ-DC02%20and%20HQ-MGT01%20Retirement%20-%202026-12-15.md).
- 2026-12-14: I deleted `appportal` (`d87964d1-1e7f-4b5d-b8d8-0ad936525677`) when I deleted App Portal. The delete reported the connector's body error, a read then timed out with 408, and a second read listed 24 records without it. BookOrbit, Forgejo, CLI Proxy API and Dockhand moved to `docker-blue` the same day; their records keep pointing at NPM and did not change. [docker-main Apps Moved to docker-blue](../../../Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
- 2026-12-14: I deleted `sure` (`c3ac09bc-e8b4-40b2-a7af-30b825a873dc`), `openwebui` (`11ae5880-cb24-43b9-a3e0-8dda5f5c613c`) and `mesh` (`728083d9-103e-4f63-85b7-e48f0d059016`) when I retired those apps. Each delete reported the connector's body error after HTTP 200; the readback listed 25 records, 19 pointing at NPM, without them. [App Retirements](../../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md).
- 2026-12-09: I deleted `executor.alphasecunited.com` and `book-digest.executor.apps.alphasecunited.com` through the Network API after retiring the self-hosted Executor; the controller then listed 28 records. [Retired MCP Leftovers Cleanup](../../../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).
- 2026-11-17: I deleted `e2b`, `api.e2b`, `sandbox.e2b` and `desktop.e2b.alphasecunited.com` when I retired E2B; the controller then listed 30 records. [E2B Retirement](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md).
- 2026-11-16: Readback after the Network 11.0.102 upgrade. I removed the stale `netbird` row and replaced the re-keyed record IDs. No record changed on the controller.

- 2026-11-11: I added `desktop.e2b.alphasecunited.com` (`16d6e343-18a2-4cec-b806-a041542cc524`), A to `192.168.85.2`, the E2B Desktop viewer on NPM host 42. [Extra Templates and Disk Growth](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Extra%20Templates%20and%20Disk%20Growth%20-%202026-11-11.md).

- 2026-11-11: I added `e2b.alphasecunited.com` (`fa4e90f0-8ec5-4ab1-89af-7428e900102a`), `api.e2b.alphasecunited.com` (`0f41c33c-c3da-4416-80f0-974d524a74c1`) and `sandbox.e2b.alphasecunited.com` (`7e423abc-2a58-4e08-bff5-18674fe56a32`) for the E2B Embed trial, A records to `192.168.85.2`. Each resolves there from `ubuntu-dev`. E2B clients also need `E2B_SANDBOX_URL`, because the SDK otherwise addresses `<port>-<sandbox id>.e2b.alphasecunited.com` and these records cannot hold a wildcard. [Embed Trial Deployment](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md).

- 2026-11-02: I added `book-digest.executor.apps.alphasecunited.com`, record `6ae87f44e2482aecb9604963`, the first Executor 2 app page. It resolves to `192.168.85.2`, where NPM wildcard host 38 forwards it to Executor. [App page domain](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md).

- 2026-11-01: I deleted `dashboard.alphasecunited.com`, record `6ab90b1425574794b9328224`, when I retired Homarr. Neither the gateway at `192.168.1.1` nor `1.1.1.1` answers for the name. [Retirement](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Retirement%20-%202026-11-01.md).

- 2026-10-31: I added `executor.alphasecunited.com` for Executor 2 through NPM, record `6ae628c8e2482aecb95a2c9b`, and deleted Executor 1's `mcp.alphasecunited.com`, record `6a94416df9e5db24858d3005`. The gateway resolver at `192.168.40.1` no longer answers for the old name. [Executor 2 Migration](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md).

- 2026-10-05: I added `sure.alphasecunited.com` for Sure through NPM, record `6ac3e46b25574794b94ddd9b`. Before the change the controller listed 30 records with 24 pointing at NPM. [Sure deployment](../../../../Archive/Platforms/Sure/Documentation/Change%20Records/Deployment%20-%202026-10-05.md).

- 2026-09-27: I added `wud.alphasecunited.com` for Homarr's authenticated WUD connection, record `6ab91af825574794b932b0d5`. [Integration record](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Media%20and%20Infrastructure%20Integrations%20-%202026-09-27.md).

- 2026-09-27: I recreated `dashboard.alphasecunited.com` for Homarr through NPM, record `6ab90b1425574794b9328224`. [Homarr deployment](../../../../Archive/Platforms/Homarr/Documentation/Change%20Records/Deployment%20-%202026-09-27.md).

- 2026-09-24: no `weebarr.alphasecunited.com` record. I added it on 2026-09-21 and have no record of its removal. [Weebarr Retirement](../../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Retirement%20-%202026-09-25.md).
- 2026-09-19: I added `appportal.alphasecunited.com`. [Internal HTTPS record](../../../../Archive/Platforms/App%20Portal/Documentation/Change%20Records/Internal%20HTTPS,%20ObiPC%20Enrollment%20and%20the%20First%20Self-Update%20-%202026-09-19.md).
- 2026-09-16: I removed `portainer.alphasecunited.com` and added the missing `hq-mgt01.ad.alphasecunited.com` row. [Policy and DNS Readback](../Documentation/Change%20Records/Policy%20and%20DNS%20Readback%20-%202026-09-16.md).

## Host Records

| Hostname | Type | Value | TTL | Enabled | Record ID | Purpose |
|---|---|---|---:|---|---|---|
| `jellyfin.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `b8c13f78-05ee-463b-a06f-ff6763d82f8f` | Jellyfin through NPM |
| `seerr.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `ece1224e-f632-4365-9ae9-8acd71e99c0e` | Seerr through NPM |
| `sonarr.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `71344047-8a7c-4bd2-ac5c-8b56ad539513` | Sonarr through NPM |
| `radarr.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `5e1fd0ef-093a-480e-8f2a-e7a2c5ce7278` | Radarr through NPM |
| `prowlarr.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `c12d772b-4ca7-4c28-947d-9ccd78092912` | Prowlarr through NPM |
| `qbittorrent.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `9d358357-db1d-4bfe-b27d-a8a88c412558` | qBittorrent through NPM |
| `semaphore.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `89e061ae-0a31-42e1-bcfa-ff79192a9997` | Semaphore through NPM |
| `immich.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `fb02cc81-1dc7-41e0-a1b5-40fa8df20ee2` | Immich through NPM |
| `booklore.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `5b650cee-07f8-4274-a63b-67e173b866dc` | BookOrbit through NPM; legacy BookLore address retained |
| `forgejo.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `a5ab77cd-d9fd-4b09-a88c-66914fb54d05` | Forgejo through NPM |
| `peanut.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `1a325505-6367-47f4-a496-3830a7750c1b` | PeaNUT through NPM |
| `wazuh.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `2890155c-65bc-41f3-a958-f75f81758882` | Wazuh dashboard through NPM |
| `grafana.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `af7a625b-de13-4af0-805a-5197f057cea3` | Grafana through NPM |
| `splunk.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `51709497-87d4-4d5e-bfdd-6ee4da8af8f4` | Splunk Web through NPM |
| `prometheus.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `7f58d7e8-de44-40e8-85df-5db552588ba6` | Prometheus through NPM |
| `ts3-manager.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `fc88af5c-c1bb-4d64-a7f9-68bf1a7edf8c` | TS3 Manager through NPM |
| `aiproxy.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `ae0c9def-f37a-40d1-b585-8646b83aefae` | CLI Proxy API on `docker-blue` through NPM |
| `dockhand.alphasecunited.com` | A | `192.168.85.2` | 300 | Yes | `02405eb4-b5c3-470e-9a9b-473152083d24` | Dockhand on `docker-main` through NPM proxy host 31 |
| `grey.alphasecunited.com` | A | `192.168.70.10` | Controller default | Yes | `b61fba3f-6d36-44cc-ac90-e1a8766e0223` | Proxmox GUI on `grey-server` |
| `purple.alphasecunited.com` | A | `192.168.70.11` | Controller default | Yes | `1cfaef49-edf0-4728-8a78-e41745263277` | Proxmox GUI on `purple-server` |
| `blue.alphasecunited.com` | A | `192.168.70.12` | Controller default | Yes | `cc463797-ffc8-4792-ac3d-aebc493213e5` | Proxmox GUI on `blue-server` |
| `red.alphasecunited.com` | A | `192.168.70.13` | Controller default | Yes | `4a2c8ae0-ddd5-4b36-a4a3-054399524cb1` | Proxmox GUI on `red-server` |
| `green.alphasecunited.com` | A | `192.168.70.14` | Controller default | Yes | `9b907d96-e3a3-495a-a161-40113480bca4` | Proxmox GUI on `green-server` |

## Records

| Date | Change | Record |
| --- | --- | --- |
| 2026-12-14 | `appportal` removed | [docker-main Apps Moved to docker-blue](../../../Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md) |
| 2026-12-14 | `sure`, `openwebui` and `mesh` removed | [App Retirements](../../../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md) |
| 2026-11-12 | `netbird` removed | [NetBird Retirement](../../../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md) |
| 2026-11-11 | `desktop.e2b` added | [Extra Templates and Disk Growth](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Extra%20Templates%20and%20Disk%20Growth%20-%202026-11-11.md) |
| 2026-11-11 | `e2b`, `api.e2b` and `sandbox.e2b` added | [Embed Trial Deployment](../../../../Archive/Platforms/E2B/Documentation/Change%20Records/Embed%20Trial%20Deployment%20-%202026-11-11.md) |
| 2026-11-02 | `book-digest.executor.apps` added | [App page domain](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md) |
| 2026-10-31 | `executor` added; `mcp` removed | [Executor 2 Migration](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md) |
| 2026-09-21 | `weebarr` added; absent by 2026-09-24 | [Weebarr Deployment](../../../../Archive/Platforms/Weebarr/Documentation/Change%20Records/Deployment%20-%202026-09-21.md) |
| 2026-09-15 | Dockge record replaced by `dockhand` | [Dockge Replacement](../../../../Platforms/Dockhand/Documentation/Change%20Records/Dockge%20Replacement%20-%202026-09-15.md) |
| 2026-09-13 | `mesh` added | [MeshCentral Internal HTTPS](../../../../Archive/Platforms/MeshCentral/Documentation/Change%20Records/Internal%20HTTPS%20Through%20Nginx%20Proxy%20Manager%20-%202026-09-13.md) |
| 2026-09-12 | `hq-mgt01.ad` added | [WAC Deployment](../../../../Archive/Platforms/Windows%20Admin%20Center/Documentation/Change%20Records/Deployment%20-%202026-09-12.md) |
| 2026-09-12 | `games` and `wings` removed | [Game 01 Retirement](../../../../Archive/Platforms/Game%20Servers/Documentation/Change%20Records/Game%2001%20Retirement%20-%202026-09-12.md) |
| 2026-09-04 | `openwebui` added | [Open WebUI Internal HTTPS](../../../../Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/Open%20WebUI%20Internal%20HTTPS%20-%202026-09-05.md) |
| 2026-08-30 | `mcp` added | [Executor Initial Deployment](../../../../Archive/Platforms/Executor/Documentation/Change%20Records/Initial%20Deployment%20-%202026-08-30.md) |
| 2026-08-19 | Kasm record deleted | [Kasm Workspaces Decommission](../../../../Archive/Platforms/Kasm%20Workspaces/Documentation/Change%20Records/Kasm%20Workspaces%20Decommission%20-%202026-08-19.md) |
| 2026-08-10 | `aiproxy` added | [CLI Proxy API Internal HTTPS](../../../../Platforms/CLI%20Proxy%20API/Documentation/Change%20Records/Internal%20HTTPS%20-%202026-08-10.md) |
| 2026-07-28 | `ts3-manager` added | [TS3 Manager Internal HTTPS](../../../../Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/TS3%20Manager%20Internal%20HTTPS%20-%202026-07-28.md) |
| 2026-07-22 | First 19 application records | [Internal HTTPS Service Onboarding](../../../../Platforms/Nginx%20Proxy%20Manager/Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md) |
| 2026-07-11 | `netbird`, the first record | [NetBird deployment](../../../../Archive/Platforms/Netbird/Documentation/Deployment.md) |

On 2026-07-11 the `docker-network` LXC resolved `netbird` through its gateway resolver `192.168.85.1`, and a Windows client in Internal resolved the same record:

![Enabled UniFi internal DNS record showing the address and 300-second TTL](../../../../Archive/Platforms/Netbird/Evidence/Docker-Network%20Access%20Stack%20Deployment%20-%202026-07-10/Screenshots/S06-UniFi-Internal-DNS-Record-2026-07-11.jpg)
