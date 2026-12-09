# Executor

**Created:** 2026-08-30  
**Last updated:** 2026-12-09

I use Executor Cloud. Agents on `ubuntu-dev` reach it with the `executor` command-line tool, not through an MCP server. I ran Executor myself on `docker-blue` from 2026-08-30 until 2026-12-09, first Executor 1 and then the Executor 2 beta, and retired it when I moved to Cloud: [Retirement and Move to Executor Cloud](Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md).

## Current State

| Item | Value |
|---|---|
| Service | Executor Cloud, host `https://api.executor.sh` |
| Organization | `AlphaSec United`, slug `alphasec-united` |
| CLI | `executor` 2.0.0-beta.83 on `ubuntu-dev`, installed with `npm i -g executor@beta` into the `ai-agent` nvm Node prefix. `~/.local/bin/executor` links to it, so shells that never load nvm find it too; it then runs on the system Node 22 |
| Sign-in | `executor login` as `ai-agent`, approved with a device code; access to all apps, approvals in automatic mode. The session is in the GNOME keyring, so a shell needs the user session's D-Bus address (`/run/user/1000/bus`) to use it |
| Apps on 2026-12-09 | `cloudflare` 7 tools, `discord` 31, `book-digest` 15, and `unifi` 79, my own app for UniFi Network through Ubiquiti's cloud connector ([UniFi Network App](Documentation/Change%20Records/UniFi%20Network%20App%20-%202026-12-09.md); source in [Apps/unifi](Apps/unifi/index.ts)) |
| Self-hosted server | Deleted from `docker-blue` on 2026-12-09, with its NPM proxy hosts 37 and 38 |

## Using it

Each app's tools have paths such as `tools.cloudflare.mcp.docs`. Every command prints JSON; a failure exits 1 with the error on stderr.

| Task | Command |
|---|---|
| Find a tool | `executor search "<intent>"`, or `--namespace <slug>` for one app |
| Read its full signature | `executor describe <path...>` |
| Run one tool | `executor call <path> --input '<json>'` |
| Chain or filter results | `executor execute --code '<js>'` |
| Continue a paused call | `executor resume <request-id>`; never run the call again |
| Check the sign-in | `executor whoami` |
| Sign in again | `executor login` |

## Clients

No client on `ubuntu-dev` has an Executor MCP entry since 2026-12-09. I removed the self-hosted endpoint from Claude Code (both profiles), Codex and Copilot CLI, and Claude Code's allow rule is now `Bash(executor:*)`. Agents call the CLI from the shell instead. `executor mcp` can still serve Cloud over stdio to an MCP client if I ever want one.

## Self-hosted Executor, 2026-08-30 to 2026-12-09

The server ran from `/opt/docker/executor-v2` on `docker-blue`, behind `https://executor.alphasecunited.com` through NPM. Its last apps were `wazuh`, `cloudflare` and `sure`; `ssh` and `unifi` went on 2026-12-06 with ssh-mcp and the UniFi MCP. The records below, the [Compose reference](Configuration/docker-compose.yml) and the [bearer app scripts](Scripts/deploy-bearer-apps.mjs) describe that server and are kept as history.

## Records

- [UniFi Network app - 2026-12-09](Documentation/Change%20Records/UniFi%20Network%20App%20-%202026-12-09.md)
- [Retirement and move to Executor Cloud - 2026-12-09](Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md)

Self-hosted Executor 2, 2026-10-31 to 2026-12-09:

- [Executor 2 migration - 2026-10-31](Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md)
- [Official app catalog - 2026-10-31](Documentation/Change%20Records/Official%20App%20Catalog%20-%202026-10-31.md)
- [App page domain - 2026-11-02](Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md)
- [Safari 17 URL.parse polyfill - 2026-11-02](Documentation/Change%20Records/Safari%2017%20URL.parse%20Polyfill%20-%202026-11-02.md)
- [Update to 2.0.0-beta.37 - 2026-11-05](Documentation/Change%20Records/Update%20to%202.0.0-beta.37%20-%202026-11-05.md)
- [Update to 2.0.0-beta.41 - 2026-11-11](Documentation/Change%20Records/Update%20to%202.0.0-beta.41%20-%202026-11-11.md)
- [Bearer app redeploy on framework 0.0.1-beta.122 - 2026-11-13](Documentation/Change%20Records/Bearer%20App%20Redeploy%20on%20Framework%200.0.1-beta.122%20-%202026-11-13.md)
- [Runbook](Documentation/Runbook.md)
- [Compose reference](Configuration/docker-compose.yml)
- [Bearer app deploy script](Scripts/deploy-bearer-apps.mjs) and [its app table](Scripts/bearer-apps.config.mjs)
- [Troubleshooting](Documentation/Troubleshooting/README.md), which covers Executor 1
- [Access Paths](../../Architecture/Access-Paths.md): agent access alongside the other paths into the lab

Executor 1, 2026-08-30 to 2026-10-31:

- [Initial deployment](Documentation/Change%20Records/Initial%20Deployment%20-%202026-08-30.md)
- [Docker MCP Gateway integration](Documentation/Change%20Records/Docker%20MCP%20Gateway%20Integration%20-%202026-08-31.md)
- [MCP integration separation](Documentation/Change%20Records/MCP%20Integration%20Separation%20-%202026-08-31.md)
- [Agent client cutover](Documentation/Change%20Records/Agent%20Client%20Cutover%20-%202026-08-31.md)
- [Connection metadata cleanup](Documentation/Change%20Records/Connection%20Metadata%20Cleanup%20-%202026-09-01.md)
- [Cloudflare Account MCP integration](Documentation/Change%20Records/Cloudflare%20Account%20MCP%20Integration%20-%202026-09-06.md)
- [Integration search tools](Documentation/Change%20Records/Integration%20Search%20Tools%20-%202026-09-06.md)
- [Update to 1.6.8](Documentation/Change%20Records/Update%20to%201.6.8%20-%202026-09-06.md)
- [Brandfetch MCP integration](Documentation/Change%20Records/Brandfetch%20MCP%20Integration%20-%202026-09-14.md) and [compatibility assessment](Documentation/Brandfetch%20MCP%20Compatibility%20-%202026-09-14.md)
- [Draw.io MCP integration](Documentation/Change%20Records/Draw.io%20MCP%20Integration%20-%202026-09-14.md) and [compatibility assessment](Documentation/Draw.io%20MCP%20Compatibility%20-%202026-09-14.md)
- [Rolling image recreation](Documentation/Change%20Records/Rolling%20Image%20Recreation%20-%202026-10-05.md)
- [Wazuh MCP Server and Executor integration](../Wazuh/Documentation/Change%20Records/MCP%20Server%20and%20Executor%20Integration%20-%202026-09-03.md)

## Upstream

- [The CLI](https://executor.sh/docs/run/cli)
- [Self-host with Docker](https://executor.sh/docs/run/self-host), for the retired server
- [The MCP endpoint](https://executor.sh/docs/mcp)
- [Releases](https://github.com/UsefulSoftwareCo/executor/releases)
