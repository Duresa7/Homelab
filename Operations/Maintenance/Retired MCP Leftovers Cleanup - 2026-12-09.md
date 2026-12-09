# Retired MCP Leftovers Cleanup

**Created:** 2026-12-09  
**Last updated:** 2026-12-09

**Change date:** 2026-12-09  
**Status:** Complete  
**Scope:** what was left of ssh-mcp, the UniFi MCP (both retired 2026-12-06), the self-hosted Executor and the Wazuh MCP Server (both retired 2026-12-09) in UniFi, Dockhand, Forgejo and my password manager

## Outcome

Nothing those four services used is left in UniFi, Dockhand or Forgejo, and their stored credentials are archived. The retirement records are [ssh-mcp](../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Retirement%20-%202026-12-06.md), [UniFi MCP](../../Platforms/Docker%20MCP%20Gateway/Documentation/Change%20Records/UniFi%20MCP%20Retirement%20-%202026-12-06.md), [Executor](../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md) and [Wazuh MCP Server](../../Archive/Platforms/Wazuh/Documentation/Change%20Records/MCP%20Server%20Retirement%20-%202026-12-09.md).

## 1. UniFi

I used the new Executor `unifi` app, which calls the official Network API through Ubiquiti's cloud connector: [UniFi Network App](../../Platforms/Executor/Documentation/Change%20Records/UniFi%20Network%20App%20-%202026-12-09.md). Before each delete I read the object back and checked it.

| Object | Check before deleting |
|---|---|
| Firewall policy `Allow docker-blue to security-01 3000` | ALLOW from `192.168.40.39` to `192.168.72.2`, port 3000 only |
| DNS record `executor.alphasecunited.com` | A record to `192.168.85.2`, user-defined |
| DNS record `book-digest.executor.apps.alphasecunited.com` | A record to `192.168.85.2`, user-defined |

Each delete came back as a tool failure: UniFi answered HTTP 200, but Executor could not read the response body in time. A readback afterwards showed all three gone. DNS records went from 30 to 28. Firewall policies went from 366 to 364, the policy and its generated return rule, and user-defined policies from 68 to 67.

The first read in the same run had already timed out with HTTP 408 from the connector, so that run stopped before any delete. I repeated the read on its own and then deleted each object with a separate call.

## 2. Dockhand

Through Dockhand's API (`POST /api/auth/login` with my standard application account, then `GET /api/stacks/{name}/delete-preview` and `DELETE /api/stacks/{name}?files=true&volumes=false&force=true`) I removed four imported stacks:

| Environment | Stack |
|---|---|
| `docker-blue` (2) | `docker-mcp-gateway`, `executor-v2`, `ssh-mcp` |
| `security-01` (7) | `wazuh-mcp-server` |

Every preview listed no named volumes. Each listed only Dockhand's own copy of the stack under `/opt/docker/dockhand/stacks/imported/` on `docker-main`. Every delete returned `{"success": true}`, and a relist no longer showed the stacks. `docker_blue` now holds `cadvisor`, `hawser`, `meshcentral` and `rustdesk`, and their containers kept running.

`ssh-mcp` was not on the open list. It was the same kind of leftover, from 2026-12-06.

## 3. Forgejo

With the `Forgejo Registry Publisher - Dockhand Images` token, I deleted every version of two container packages in `homelab-images` through `DELETE /api/v1/packages/homelab-images/container/<name>/<version>`. Each returned 204:

- `unifi-network-mcp`: `stable` and two digests
- `wazuh-mcp-server`: `stable` and two digests

The organization now lists `alert-bot`, `docusaurus` and `teamspeak-monitor`. Forgejo frees the blobs in its own cleanup.

## 4. Password manager

I archived seven items, so they can still be restored:

- `SSH MCP Bearer Token - docker-blue`
- `UniFi MCP Gateway Bearer Token - docker-blue`
- `Unifi-MCP`
- `Executor API Token - ubuntu-dev agents`
- `Executor API Token - Copilot CLI ubuntu-dev`
- `Wazuh MCP Server credentials`
- `You API - Wazuh MCP`

The tokens and accounts they held are gone, so archiving them closes nothing still live.

## 5. Cloudflare token

The account token `executor-mcp` was for Executor's Cloudflare Account MCP on the self-hosted server. Cloudflare has used OAuth through Executor's catalog app since 2026-11-01, and Cloudflare last saw the token used on 2026-10-16, but it still held every account and zone permission group. Through the Executor Cloud `cloudflare` app I read the token back by ID, confirmed its name, and deleted it with `DELETE /accounts/{account_id}/tokens/{id}`. The account then listed five tokens: `edge-01 GitHub Webhook Ranges`, `npm-docker-network`, `Proxmox ACME`, `UniFi Cert V2` and `UniFi DDNS`. I then archived `Cloudflare API - executor-mcp` in my password manager.

## 6. UniFi controller

I removed the local admin login and the local API key the old UniFi MCP used, in the UniFi interface; the Network API does not manage either.
