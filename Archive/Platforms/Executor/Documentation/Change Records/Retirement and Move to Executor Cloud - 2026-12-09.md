# Retirement and Move to Executor Cloud

**Created:** 2026-12-09  
**Last updated:** 2026-12-09

**Change date:** 2026-12-09  
**Status:** Complete on `docker-blue`, NPM, `monitor-01`, `ansible-01` and `ubuntu-dev`. The leftovers were cleaned up the same day: [Retired MCP Leftovers Cleanup](../../../../../Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md)  
**Scope:** the self-hosted Executor 2 server on `docker-blue`, its NPM proxy hosts, certificate and monitoring, its MCP client entries on `ubuntu-dev`, and the Executor CLI that replaces them

## Outcome

I retired the self-hosted Executor and moved to Executor Cloud. Agents on `ubuntu-dev` now reach Executor through the `executor` command-line tool, signed in to Cloud, instead of an MCP endpoint at `https://executor.alphasecunited.com/mcp`.

The self-hosted server had three apps left after ssh-mcp and the UniFi MCP went on 2026-12-06: `wazuh`, `cloudflare` and `sure`. I don't need Wazuh through Executor, so I retired the Wazuh MCP Server the same day: [Wazuh MCP Server Retirement](../../../Wazuh/Documentation/Change%20Records/MCP%20Server%20Retirement%20-%202026-12-09.md). Cloud already has `cloudflare`. Sure was never connected on the self-hosted server and is not in Cloud.

## 1. Executor CLI on ubuntu-dev

I installed the CLI with `npm i -g executor@beta` as `ai-agent`. It went into the nvm Node 24.19.0 prefix as `executor` 2.0.0-beta.83, and its first run downloaded the native runtime. I signed in with `executor login --host https://api.executor.sh`, which prints a device link and code that I approved in a browser.

nvm only loads in interactive shells, so I linked `~/.local/bin/executor` to the npm launcher; shells without nvm then run it on the system Node 22.22.1. The sign-in is stored in the GNOME keyring: a shell with no D-Bus session address got `NotSignedIn`, and the same shell given `/run/user/1000/bus` read it.

`executor whoami` then reported:

| Field | Value |
|---|---|
| Host | `https://api.executor.sh` |
| Organization | `AlphaSec United`, slug `alphasec-united` |
| Access | All apps |
| Approvals | Automatic |

`executor search` listed 53 tools: `book-digest` 15, `cloudflare` 7 and `discord` 31.

## 2. MCP client entries

I removed the `executor` server that pointed at `https://executor.alphasecunited.com/mcp` from each client, after copying every file to a scratch backup:

| Client | File | Change |
|---|---|---|
| Claude Code | `~/.claude.json` and `~/.claude_alt/.claude.json` | `mcpServers.executor` removed with `claude mcp remove executor -s user`, once per profile |
| Claude Code | `~/.claude/settings.json` and `~/.claude_alt/settings.json` | Allow rule `mcp__executor__*` replaced with `Bash(executor:*)` |
| Codex | `~/.codex/config.toml` | `[mcp_servers.executor]` table removed. `~/.codex_alt/config.toml` and `~/.codex_personal/config.toml` are still symlinks to it |
| Copilot CLI | `~/.copilot/mcp-config.json` | `executor` entry and its fixed `Authorization` header removed; the file stays mode `0600` |

A search of all four files for `alphasecunited.com/mcp` afterwards found nothing.

## 3. Server on docker-blue

`docker compose down --remove-orphans` in `/opt/docker/executor-v2` removed the `executor-v2` container and the `executor-v2_default` network. Three untagged `ghcr.io/usefulsoftwareco/executor-selfhost` images were left; I removed all three. I shredded `analytics-secret.key`, `auth-secret.key` and `encryption.key` from `data/`, then deleted `/opt/docker/executor-v2`, 1.3 GiB including the database and traces. Afterwards no container or network named `executor` existed, and nothing listened on `192.168.40.39:4400`.

## 4. Nginx Proxy Manager

Through the NPM API I deleted proxy host 37 (`executor.alphasecunited.com`), proxy host 38 (`*.executor.apps.alphasecunited.com`) and certificate 2, which only host 38 used. Certificate 1 is shared with other hosts and stays. NPM then held 22 proxy hosts, none forwarding to port 4400, and `https://sure.alphasecunited.com/` still answered through NPM.

## 5. Monitoring

- **Prometheus:** I removed the `https://executor.alphasecunited.com/` blackbox target from [prometheus.yml](../../../../../Platforms/Prometheus/Configuration/prometheus-config/prometheus.yml), installed it on `monitor-01` and sent `HUP`. The target API listed 52 active targets, all up, none for Executor.
- **Grafana:** the Uptime dashboard still had an Executor row that probed Executor 1's old `mcp.alphasecunited.com`. I removed `'mcp': 'Executor'` from [uptime.py](../../../../../Platforms/Prometheus/Tools/uptime.py) and rebuilt. The Uptime dashboard dropped from 26 service checks to 25, and Homelab Overview and Services Uptime now count 19 HTTP services instead of 20. I installed the three files on `monitor-01`.

## 6. Fleet updates

The `fleet-updates` inventory listed `executor-v2` as a Compose project on `docker-blue`, so the next update run would have failed on the missing directory. I removed it from [hosts.yml](../../../../../Platforms/Ansible/Source/fleet-updates/inventory/hosts.yml) and [validate_project.py](../../../../../Platforms/Ansible/Source/fleet-updates/tests/validate_project.py), and lowered the expected count from 20 to 19. The live copies on `ansible-01` matched the repository before the edit. After I installed both files, the validator reported `Validation passed: 13 OS-update hosts, 6 compose hosts, 19 projects.` in both places.

## Open items

- **UniFi DNS:** done 2026-12-09. `executor.alphasecunited.com` and `book-digest.executor.apps.alphasecunited.com` are deleted.
- **UniFi firewall:** nothing to delete. `Allow NPM to docker-blue Executor` is not in the policy inventory read on 2026-11-17, so it most likely went in that day's deletion of 64 disabled policies.
- **Dockhand:** done 2026-12-09. The imported `executor-v2` stack is removed.
- **Password manager:** done 2026-12-09. `Executor API Token - ubuntu-dev agents` and `Executor API Token - Copilot CLI ubuntu-dev` are archived.
- **Bearer-app scripts:** [deploy-bearer-apps.mjs](../../Scripts/deploy-bearer-apps.mjs) and [bearer-apps.config.mjs](../../Scripts/bearer-apps.config.mjs) targeted the self-hosted server. They stay as reference only.
