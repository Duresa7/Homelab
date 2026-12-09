# Executor

**Created:** 2026-08-30  
**Last updated:** 2026-12-09

I use Executor Cloud. Agents on `ubuntu-dev` reach it with the `executor` command-line tool, not through an MCP server. The self-hosted server I ran before it is [archived](../../Archive/Platforms/Executor/README.md).

## Current State

| Item | Value |
|---|---|
| Service | Executor Cloud, host `https://api.executor.sh` |
| Organization | `AlphaSec United`, slug `alphasec-united` |
| CLI | `executor` 2.0.0-beta.83 on `ubuntu-dev`, installed with `npm i -g executor@beta` into the `ai-agent` nvm Node prefix. `~/.local/bin/executor` links to it, so shells that never load nvm find it too; it then runs on the system Node 22 |
| Sign-in | `executor login` as `ai-agent`, approved with a device code; access to all apps, approvals in automatic mode. The session is in the GNOME keyring, so a shell needs the user session's D-Bus address (`/run/user/1000/bus`) to use it |
| Apps on 2026-12-09 | `cloudflare` 7 tools, `discord` 31, `book-digest` 15, and `unifi` 79, my own app for UniFi Network through Ubiquiti's cloud connector ([UniFi Network App](Documentation/Change%20Records/UniFi%20Network%20App%20-%202026-12-09.md); source in [Apps/unifi](Apps/unifi/index.ts)) |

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

Agents call the CLI from the shell; no client on `ubuntu-dev` has an Executor MCP entry, and Claude Code's allow rule is `Bash(executor:*)`. `executor mcp` can serve Cloud over stdio to an MCP client if I ever want one.

## Records

- [UniFi Network app - 2026-12-09](Documentation/Change%20Records/UniFi%20Network%20App%20-%202026-12-09.md)
- [Move to Executor Cloud - 2026-12-09](../../Archive/Platforms/Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md), with the self-hosted server's retirement
- [Self-hosted Executor, 2026-08-30 to 2026-12-09](../../Archive/Platforms/Executor/README.md)
- [Access Paths](../../Architecture/Access-Paths.md): agent access alongside the other paths into the lab

## Upstream

- [The CLI](https://executor.sh/docs/run/cli)
- [The MCP endpoint](https://executor.sh/docs/mcp)
- [Releases](https://github.com/UsefulSoftwareCo/executor/releases)
