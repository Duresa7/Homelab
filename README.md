# AlphaSec United Homelab

**Created:** 2026-07-09  
**Last updated:** 2026-12-15

This is my homelab, AlphaSec United (`alphasecunited.com`): a five-node Proxmox VE cluster behind a zone-segmented UniFi network, running an Active Directory forest, a Wazuh and Splunk security stack, Prometheus and Grafana monitoring, and self-hosted services such as Immich, Jellyfin, Forgejo, Minecraft, and TeamSpeak.

![Proxmox VE](https://img.shields.io/badge/Proxmox_VE-5--node_cluster-E57000?logo=proxmox&logoColor=white)
![UniFi](https://img.shields.io/badge/UniFi-16_routed_LANs,_12_zones-0559C9?logo=ubiquiti&logoColor=white)
![Splunk](https://img.shields.io/badge/Splunk-Enterprise_10.4_+_ES-000000?logo=splunk&logoColor=white)
![Wazuh](https://img.shields.io/badge/Wazuh-15_active_remote_agents-3585BB)
![Prometheus](https://img.shields.io/badge/Prometheus-49_targets,_6_jobs-E6522C?logo=prometheus&logoColor=white)
![Cloudflare](https://img.shields.io/badge/Cloudflare-DNS_+_Tunnel-F38020?logo=cloudflare&logoColor=white)
![Ansible](https://img.shields.io/badge/Ansible-23_Semaphore_templates-EE0000?logo=ansible&logoColor=white)

[![Homelab overview: Cloudflare and the internet edge in front of the UniFi gateway and its 12 firewall zones, the five Galaxy Proxmox nodes with their 18 guests, and the security, monitoring, identity, and access flows between them](Assets/Diagrams/homelab-overview.svg)](Assets/Diagrams/homelab-overview.svg)

## At a glance

| Area | Current state | Checked |
|---|---|---|
| Cluster | Five Proxmox VE 9.2.26 nodes (grey, purple, blue, red, green) on kernel 7.0.14-28-pve, five of five votes, no shared storage, no HA resources | 2026-11-06 |
| Guests | 15 (7 VMs, 8 LXCs), no templates; 13 running; `app-01` and `splunk-siem` stopped | 2026-12-15 |
| Network | UniFi Network 10.6.106 on the Ahsoka gateway, three switches, one access point; 23 networks, 16 routed LANs in 12 zones | 2026-09-24 |
| Identity | Forest `ad.alphasecunited.com` on `HQ-DC01` (Windows Server 2025) alone since `HQ-DC02` and `HQ-MGT01`, with Windows Admin Center and the Entra Cloud Sync agent, were destroyed | 2026-12-15 |
| Security | Wazuh 4.14.8 with 15 active remote agents (2026-10-02); Splunk Enterprise 10.4.0 shut down on `red-server` since 2026-12-15 | 2026-12-15 |
| Monitoring | Prometheus 3.15.0 with 50 targets in 6 jobs, all up; Grafana 13.2.3 with 23 alert rules posting to one Discord channel | 2026-10-05 |
| Access | Public services through a Cloudflare Tunnel to `edge-01`; 22 internal HTTPS names on Nginx Proxy Manager 2.15.1 (2026-12-09) with DNS-01 certificates; the UniFi `Management Access` WireGuard server for remote access, since I retired NetBird on 2026-11-12 | 2026-11-12 |
| Automation | Ansible 14.2.0 and Semaphore 2.19.12 (3 projects, 23 templates) and Dockhand 1.0.51 with Hawser 0.2.50 agents on six hosts (2026-10-05); agents on `ubuntu-dev` use the `executor` CLI with Executor Cloud and plain SSH as `dkadi`, since I retired ssh-mcp and the UniFi MCP on 2026-12-06 and the self-hosted Executor and Wazuh MCP Server on 2026-12-09 | 2026-12-09 |
| Workstations | Jedi PC, my admin workstation, on Secure VLAN 50; ObiPC, a domain-joined Windows 11 PC on Secure Client VLAN 60, reachable over SSH again on 2026-09-27 after being unreachable on 2026-09-24; [physical-access exercise reviewed](Security/Incidents/Active%20Directory/ObiPC%20Physical%20Access%20Simulation%20-%202026-09-27.md) | 2026-09-27 |

The current guest list is in the [Galaxy inventory](Operations/Inventory/Galaxy/Galaxy%20Inventory.md).

## Where things live

| Folder | What it holds |
|---|---|
| [Guides](Guides/README.md) | Step-by-step builds for readers |
| [Architecture](Architecture/README.md) | Designs that span several systems |
| [Infrastructure](Infrastructure/README.md) | Network, Proxmox cluster, physical hardware |
| [Platforms](Platforms/README.md) | One folder per deployed service |
| [Engineering](Engineering/README.md) | Shared tooling not run as a service |
| [Operations](Operations/README.md) | Inventories and cross-system maintenance |
| [Security](Security/README.md) | Incident reports and security assessments |
| [Backups](Backups/README.md) | Redacted config copies taken before edits |
| [Archive](Archive/README.md) | Retired systems and superseded records |
| [Assets](Assets/Diagrams/README.md) | The eighteen diagrams and the generator that builds them |

## Start here

1. [Galaxy Proxmox Cluster](Guides/Galaxy-Proxmox-Cluster.md): the five nodes and both Corosync links.
2. [UniFi Network](Guides/UniFi-Network.md): VLANs, zones, and the policy order that holds them apart.
3. [Linux Host Baseline](Guides/Linux-Host-Baseline.md): what every Linux guest gets before it carries a workload.
4. [Active Directory](Guides/Active-Directory.md): two domain controllers, tiered OUs, and Windows LAPS.
5. [Wazuh Alerts in Splunk](Guides/Wazuh-Alerts-in-Splunk.md): endpoint alerts, malware detection, and one Splunk dashboard.

## Open work

The full list is in [TODO.md](TODO.md); closed work is in [COMPLETED.md](COMPLETED.md).

- Decide how many of the 16 routed LANs UniFi Threat Management inspects ([Notify and Block record](Infrastructure/Network/UniFi/Documentation/Change%20Records/Detection%20Mode%20to%20Notify%20and%20Block%20-%202026-08-31.md)).
