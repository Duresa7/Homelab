# Self-hosted Executor

**Created:** 2026-08-30  
**Last updated:** 2026-12-09

**Retired on 2026-12-09.** I ran Executor myself on `docker-blue` from 2026-08-30 until 2026-12-09, first Executor 1 and then the Executor 2 beta, and deleted it when I moved to Executor Cloud: [Retirement and Move to Executor Cloud](Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md). The current platform is [Executor](../../../Platforms/Executor/README.md).

The server ran from `/opt/docker/executor-v2` on `docker-blue`, behind `https://executor.alphasecunited.com` through NPM proxy hosts 37 and 38. Its last apps were `wazuh`, `cloudflare` and `sure`; `ssh` and `unifi` went on 2026-12-06 with [ssh-mcp](../SSH%20MCP/README.md) and the UniFi MCP. Everything in this folder describes that server.

## Retirement

- [Retirement and move to Executor Cloud - 2026-12-09](Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md)

## Executor 2, 2026-10-31 to 2026-12-09

- [Executor 2 migration - 2026-10-31](Documentation/Change%20Records/Executor%202%20Migration%20-%202026-10-31.md)
- [Official app catalog - 2026-10-31](Documentation/Change%20Records/Official%20App%20Catalog%20-%202026-10-31.md)
- [App page domain - 2026-11-02](Documentation/Change%20Records/App%20Page%20Domain%20-%202026-11-02.md)
- [Safari 17 URL.parse polyfill - 2026-11-02](Documentation/Change%20Records/Safari%2017%20URL.parse%20Polyfill%20-%202026-11-02.md)
- [Update to 2.0.0-beta.37 - 2026-11-05](Documentation/Change%20Records/Update%20to%202.0.0-beta.37%20-%202026-11-05.md)
- [Update to 2.0.0-beta.41 - 2026-11-11](Documentation/Change%20Records/Update%20to%202.0.0-beta.41%20-%202026-11-11.md)
- [Bearer app redeploy on framework 0.0.1-beta.122 - 2026-11-13](Documentation/Change%20Records/Bearer%20App%20Redeploy%20on%20Framework%200.0.1-beta.122%20-%202026-11-13.md)
- [Runbook](Documentation/Runbook.md)
- [Compose reference](Configuration/docker-compose.yml) and the [Compose backup from 2026-11-02](../../Backups/docker-blue-executor-v2-docker-compose-2026-11-02.yml)
- [Bearer app deploy script](Scripts/deploy-bearer-apps.mjs) and [its app table](Scripts/bearer-apps.config.mjs)
- [Troubleshooting](Documentation/Troubleshooting/README.md), which covers Executor 1 and 2

## Executor 1, 2026-08-30 to 2026-10-31

- [Initial deployment](Documentation/Change%20Records/Initial%20Deployment%20-%202026-08-30.md)
- [Docker MCP Gateway integration](Documentation/Change%20Records/Docker%20MCP%20Gateway%20Integration%20-%202026-08-31.md)
- [MCP integration separation](Documentation/Change%20Records/MCP%20Integration%20Separation%20-%202026-08-31.md)
- [Agent client cutover](Documentation/Change%20Records/Agent%20Client%20Cutover%20-%202026-08-31.md)
- [Connection metadata cleanup](Documentation/Change%20Records/Connection%20Metadata%20Cleanup%20-%202026-09-01.md)
- [Wazuh MCP Server and Executor integration](../Wazuh/Documentation/Change%20Records/MCP%20Server%20and%20Executor%20Integration%20-%202026-09-03.md)
- [Cloudflare Account MCP integration](Documentation/Change%20Records/Cloudflare%20Account%20MCP%20Integration%20-%202026-09-06.md)
- [Integration search tools](Documentation/Change%20Records/Integration%20Search%20Tools%20-%202026-09-06.md)
- [Update to 1.6.8](Documentation/Change%20Records/Update%20to%201.6.8%20-%202026-09-06.md)
- [Brandfetch MCP integration](Documentation/Change%20Records/Brandfetch%20MCP%20Integration%20-%202026-09-14.md) and [compatibility assessment](Documentation/Brandfetch%20MCP%20Compatibility%20-%202026-09-14.md)
- [Draw.io MCP integration](Documentation/Change%20Records/Draw.io%20MCP%20Integration%20-%202026-09-14.md) and [compatibility assessment](Documentation/Draw.io%20MCP%20Compatibility%20-%202026-09-14.md)
- [Rolling image recreation](Documentation/Change%20Records/Rolling%20Image%20Recreation%20-%202026-10-05.md) and the [lost data directory incident](../../Security/Incidents/Executor/Rolling%20Image%20Lost%20Data%20Directory%20Access%20-%202026-10-05.md)

## Upstream

- [Self-host with Docker](https://executor.sh/docs/run/self-host)
- [Releases](https://github.com/UsefulSoftwareCo/executor/releases)
