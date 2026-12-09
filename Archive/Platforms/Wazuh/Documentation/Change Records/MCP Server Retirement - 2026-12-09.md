# MCP Server Retirement

**Created:** 2026-12-09  
**Last updated:** 2026-12-09

**Change date:** 2026-12-09  
**Status:** Complete on `security-01`. The leftovers were cleaned up the same day: [Retired MCP Leftovers Cleanup](../../../../../Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md)  
**Scope:** Wazuh MCP Server 4.3.0 on `security-01`, its Wazuh Manager API and Indexer accounts, and its Executor app

## Outcome

I retired the Wazuh MCP Server. Its only client was the `wazuh` app on the self-hosted Executor, which I retired the same day: [Executor Retirement and Move to Executor Cloud](../../../Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md). Executor Cloud cannot reach `192.168.72.2`, and I don't need Wazuh through Executor any more. Wazuh itself, the manager, the indexer and the dashboard, is unchanged.

## 1. Accounts

I removed the read-only accounts the MCP server used, before removing the server.

- **Indexer:** with the indexer admin certificate, I deleted role mapping `wazuh_mcp_readonly`, role `wazuh_mcp_readonly` and internal user `wazuh-mcp-indexer`. Each returned `200`, and a read of each afterwards returned `404`.
- **Manager API:** with the dashboard's API credentials, I deleted user `wazuh-mcp-api`, ID 100. The API then listed two users, `wazuh` and `wazuh-wui`.

## 2. Server

`docker compose down --remove-orphans --rmi all` in `/opt/docker/wazuh-mcp-server` removed the `wazuh-mcp-server` container and its image, `forgejo.alphasecunited.com/homelab-images/wazuh-mcp-server:stable`. The container used host networking, so there was no network to remove. I shredded `.env`, which held the two account passwords and the MCP bearer key, and deleted `/opt/docker/wazuh-mcp-server`.

Afterwards nothing listened on port 3000. `wazuh-manager`, `wazuh-indexer` and `wazuh-dashboard` all read `active`.

## Open items

- **UniFi firewall:** done 2026-12-09. `Allow docker-blue to security-01 3000` is deleted.
- **Forgejo:** done 2026-12-09. `homelab-images/wazuh-mcp-server` is deleted, every version.
- **Dockhand:** done 2026-12-09. The imported `wazuh-mcp-server` stack is removed.
- **Password manager:** done 2026-12-09. `Wazuh MCP Server credentials` and `You API - Wazuh MCP` are archived.
- **Reference files:** [Configuration/MCP Server](../../Configuration/MCP%20Server/README.md) stays as a record of the build, not a deployment.
