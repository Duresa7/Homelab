# UniFi MCP Retirement

**Created:** 2026-12-06  
**Last updated:** 2026-12-09

**Change date:** 2026-12-06  
**Status:** Complete on `docker-blue`, Executor and `ansible-01`. The controller-side login, the stored credentials, the private image and the Dockhand entry are open below  
**Scope:** the `docker-mcp-gateway` Compose project on `docker-blue` (containers `docker-mcp-gateway` and `mcp-unifi-network`), the Executor `unifi` app, and the `fleet-updates` inventory entry for that project

## Outcome

I retired the UniFi MCP. Nothing in the lab reaches the UniFi controller through an MCP any more; changes to UniFi go through the controller's own interface. The gateway served UniFi alone since SSH Manager left it on 2026-10-31, so the whole stack went. ssh-mcp was retired the same day: [ssh-mcp Retirement](../../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Retirement%20-%202026-12-06.md).

## 1. Executor app

`tools.executor.apps.get` on `app_955ef9be-057a-4db3-820a-b1bdcdf7cd3b` returned slug `unifi` with the `192.168.40.39:8811` endpoint. `tools.executor.apps.remove` returned that ID, and a `search` for `unifi list networks` afterwards listed no `tools.unifi` paths. I removed the `unifi` entry from [bearer-apps.config.mjs](../../../../Archive/Platforms/Executor/Scripts/bearer-apps.config.mjs) so a redeploy does not recreate it.

## 2. Service

On `docker-blue`, `/opt/docker/mcp-gateway/unifi-network.env` held three settings: `UNIFI_NETWORK_USERNAME`, `UNIFI_NETWORK_PASSWORD` and `UNIFI_NETWORK_API_KEY`. `docker compose down` removed `mcp-unifi-network`, the gateway container and the `docker-mcp-gateway_default` network. I shredded `.env` (the bearer token) and `unifi-network.env`, deleted `/opt/docker/mcp-gateway`, and removed both images, `docker/mcp-gateway:v0.43.3` (`sha256:e3ee1381…`) and `forgejo.alphasecunited.com/homelab-images/unifi-network-mcp:stable`. Afterwards `docker ps -a` listed neither container, the directory no longer existed, and nothing listened on port 8811.

The tracked [docker-compose.yml](../../Configuration/docker-compose.yml) stays as the reference for what ran.

## 3. Fleet updates

The `fleet-updates` inventory listed `docker-mcp-gateway` as a Compose project on `docker-blue`, so the next update run would have failed on the missing directory. I removed it from [hosts.yml](../../../Ansible/Source/fleet-updates/inventory/hosts.yml) and from the project list in [validate_project.py](../../../Ansible/Source/fleet-updates/tests/validate_project.py), and lowered the expected count from 21 projects to 20. I installed both files on `ansible-01` after checking the live copies matched the repository apart from those lines. The validator reported `Validation passed: 13 OS-update hosts, 6 compose hosts, 20 projects.` in both places.

## Open

- Done 2026-12-09: I removed the local login and the API key the MCP used from the UniFi controller.
- Done 2026-12-09: `UniFi MCP Gateway Bearer Token - docker-blue` and `Unifi-MCP` are archived, and the Executor app account went with the self-hosted Executor. [Retired MCP Leftovers Cleanup](../../../../Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).
- Done 2026-12-09: the Forgejo image `homelab-images/unifi-network-mcp` and the Dockhand stack `docker-mcp-gateway` are deleted.
