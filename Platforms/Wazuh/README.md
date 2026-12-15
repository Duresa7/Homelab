# Wazuh

**Created:** 2026-07-13  
**Last updated:** 2026-12-14

I run Wazuh 4.14.10 as an all-in-one install (manager, indexer and dashboard) on VM 200 `security-01` at `192.168.72.2` on Security-A, VLAN 72. On 2026-11-06 `wazuh-control info` reported v4.14.10 and `agent_control -l` listed 15 agents Active, with `app-01` disconnected while its VM is stopped. On 2026-11-26 the Tailscale subnet routers enrolled as `024 ts-router-01` and `025 ts-router-02`, after which 18 entries read Active, the manager included ([Full Rollout and Subnet Routers](../Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md#11-node_exporter-and-wazuh)). Every Proxmox node and every running Linux guest carries an agent except `splunk-siem`, which has none. `kali-pen` is stopped and not enrolled, and there are no Windows agents. Alerts forward to Splunk. I retired the Wazuh MCP Server, which had given Executor a read-only path to the manager and indexer, on 2026-12-09.

**Owner:** Homelab security monitoring

| Item | Value |
|---|---|
| Host | VM 200 `security-01` on `green-server` since the [2026-11-11 move](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md), Ubuntu 24.04.4 LTS, 4 vCPU, 8 GiB memory since the [2026-11-04 reduction](Documentation/Change%20Records/security-01%20Memory%20Reduction%20-%202026-11-04.md), 64 GiB on `ssd-lvm1` since the [2026-11-11 disk shrink](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Disk%20Shrink%20-%202026-11-11.md) (`qm config 200`, 2026-11-11) |
| Packages | `wazuh-manager`, `wazuh-indexer`, `wazuh-dashboard` 4.14.10-1 since the [2026-11-06 fleet update](../../Operations/Maintenance/Fleet%20Update%20-%202026-11-06.md); the Wazuh repository stays enabled on this host, so an OS update moves all three together |
| Agents | 15 active on 2026-10-06, plus `022` (`e2b-01`, 4.14.10-1) enrolled `Active` on 2026-11-11 and removed with `manage_agents -r 022` on 2026-11-17 ([e2b-01 Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/e2b-01%20Provisioning%20-%202026-11-11.md)), and `023` (`docker-admin`, 4.14.10-1) enrolled `Active` on 2026-11-19 ([docker-admin Provisioning](../../Archive/Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-admin%20Provisioning%20-%202026-11-19.md)) and removed with `manage_agents -r 023` on 2026-12-14 ([Guest Retirements](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md)). The 15: IDs `004` to `011`, `013` to `017`, `020` (`ubuntu-dev`) and `021` (`docker-main`). All 15 run 4.14.8-1, held, since the [2026-10-05 fleet update](../../Operations/Maintenance/Fleet%20Update%20-%202026-10-05.md) released the holds and moved them from 4.14.6-1 (`edge-01` from 4.14.5-1); the per-host table is in the [configuration reference](Configuration/README.md#endpoint-installation-state) |
| Agent groups | `default` on every agent; `edge` on `edge-01`, `proxmox` on the five nodes, `workstation` on `ubuntu-dev` |
| Detection | File integrity monitoring per group ([widened 2026-08-29](Documentation/Change%20Records/File%20Integrity%20Monitoring%20Widening%20-%202026-08-29.md)), local rule 100200 against a weekly MalwareBazaar hash list, and the VirusTotal integration ([Malware Detection - 2026-08-29](Documentation/Change%20Records/Malware%20Detection%20-%202026-08-29.md)) |
| Indexer retention | ISM policy `wazuh-retention-15d` deletes `wazuh-alerts-*`, `wazuh-archives-*`, `wazuh-monitoring-*` and `wazuh-statistics-*` indices 15 days after creation ([Indexer 15-Day Retention - 2026-11-12](Documentation/Change%20Records/Indexer%2015-Day%20Retention%20-%202026-11-12.md)); `wazuh-states-*` is not covered |
| Splunk forwarding | A Universal Forwarder on `security-01` ships `/var/ossec/logs/alerts/alerts.json` to `splunk-siem` `192.168.72.3:9997`, index `wazuh`, 30-day retention ([Alert Forwarding to Splunk - 2026-08-29](Documentation/Change%20Records/Alert%20Forwarding%20to%20Splunk%20-%202026-08-29.md)); four Wazuh saved searches in Splunk post to Discord |
| MCP | None. Wazuh MCP Server 4.3.0 and its `wazuh-mcp-api` and `wazuh-mcp-indexer` accounts were removed on 2026-12-09 ([MCP Server Retirement - 2026-12-09](../../Archive/Platforms/Wazuh/Documentation/Change%20Records/MCP%20Server%20Retirement%20-%202026-12-09.md)) |

On 2026-09-11 the weekly hash refresh terminated the manager's processes. I restored the manager, and the refresh now restarts it through systemd. The [incident record](../../Security/Incidents/Wazuh/Manager%20Processes%20Terminated%20by%20Hash%20Refresh%20-%202026-09-11.md) holds the cause, verification and monitoring follow-up.

## Layout

- `Configuration/`: reference to the live endpoints, paths, agent state, agent group fragments, detection rules, the indexer retention policy and the Splunk forwarder files.
- `Source/agent-deployment/`: idempotent Ansible deployment for the Linux fleet.
- `Scripts/`: the weekly known-bad hash list refresh and its systemd timer.
- `Documentation/Runbook.md`: health checks, enrollment and recovery.
- `Documentation/Change Plans/`: the 4.14.7 upgrade plan, executed 2026-08-04.
- `Documentation/Change Records/`: dated endpoint and manager changes.
- `Documentation/Troubleshooting/`: issue index and one dated record per operational problem.
- `Documentation/TODO.md`: open Wazuh work.
- `Evidence/`: step-based verification transcripts for bounded changes.

## Dependencies

| Depends on | What for |
|---|---|
| Galaxy, `grey-server` | VM 200 compute and `ssd-lvm1` storage, VLAN tag 72, QEMU guest agent, VM firewall |
| UniFi | Gateway and DNS `192.168.72.1`; zone policies that allow agents to TCP 1514 and 1515, and NPM `192.168.85.2` to the dashboard on 443. No WAN-inbound policy or port forward exists for Wazuh |
| Internet egress | Wazuh package repository (disabled on agents after install), abuse.ch MalwareBazaar for the weekly hash list, the VirusTotal API |
| `splunk-siem` | Receiving port 9997 for the forwarded alerts |
| Nginx Proxy Manager | `wazuh.alphasecunited.com` with the wildcard certificate |

## Service Endpoints

| Service | Endpoint | Use |
|---|---|---|
| Wazuh dashboard | `https://wazuh.alphasecunited.com/`; direct fallback `https://192.168.72.2/` | Human web interface through internal NPM |
| Wazuh API | `https://192.168.72.2:55000/` | Authenticated API |
| Agent events | `192.168.72.2:1514/tcp` | Enrolled agent traffic |
| Agent enrollment | `192.168.72.2:1515/tcp` | New agent registration |

NPM presents the Let's Encrypt wildcard certificate to internal dashboard clients and connects to Wazuh's existing HTTPS 443 listener. The direct dashboard still uses its current self-signed certificate. An HTTP `302` from the dashboard and HTTP `401` from the unauthenticated API root are expected healthy responses. The API and agent ports aren't published through NPM. See [Internal HTTPS Service Onboarding - 2026-07-22](../Nginx%20Proxy%20Manager/Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md).

## Agent History

Enrollment history is in [Endpoint Agent Removal - 2026-07-13](Documentation/Change%20Records/Endpoint%20Agent%20Removal%20-%202026-07-13.md), [Endpoint Re-enrollment - 2026-07-13](Documentation/Change%20Records/Endpoint%20Re-enrollment%20-%202026-07-13.md), [Agent Fleet Deployment - 2026-08-03](Documentation/Change%20Records/Agent%20Fleet%20Deployment%20-%202026-08-03.md) and [docker-main Agent Re-enrollment - 2026-09-06](Documentation/Change%20Records/docker-main%20Agent%20Re-enrollment%20-%202026-09-06.md). I removed the Kasm identity 012 on 2026-08-19, `debian-dev` identity 019 on 2026-08-14 and `game-01` identity 018 on 2026-09-12.

The retired Executor integration and its two upstream compatibility patches are documented in [MCP Server and Executor Integration - 2026-09-03](../../Archive/Platforms/Wazuh/Documentation/Change%20Records/MCP%20Server%20and%20Executor%20Integration%20-%202026-09-03.md); its removal is in [MCP Server Retirement - 2026-12-09](../../Archive/Platforms/Wazuh/Documentation/Change%20Records/MCP%20Server%20Retirement%20-%202026-12-09.md).
