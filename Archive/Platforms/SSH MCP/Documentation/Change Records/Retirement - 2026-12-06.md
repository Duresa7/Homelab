# ssh-mcp Retirement

**Created:** 2026-12-06  
**Last updated:** 2026-12-09

**Change date:** 2026-12-06  
**Status:** Complete. ssh-mcp, its Executor app and its key are gone; every host it reached is reachable from `ubuntu-dev` over plain SSH  
**Scope:** the `ssh-mcp` container and `/opt/docker/ssh-mcp` on `docker-blue`, the Executor `ssh` app, the `ssh-mcp@docker-blue` public key on every host that held it, and the `ssh-mcp` identity in `ssh-key-automation`

## Outcome

I retired ssh-mcp. Agent work on the lab now runs from `ubuntu-dev` as `ssh dkadi@<host>`, with passwordless sudo, which I set up the same day across every Linux node and guest: [dkadi Passwordless Sudo and Node Accounts](../../../../../Platforms/Ansible/Documentation/Change%20Records/dkadi%20Passwordless%20Sudo%20and%20Node%20Accounts%20-%202026-12-06.md). ssh-mcp's stored sudo passwords had been the only thing that got agent work to root on most guests, and with `NOPASSWD` in place they no longer did anything.

## 1. Key removal

On every running Linux host I removed each `authorized_keys` line whose comment was `ssh-mcp@docker-blue`, writing the file back in place so owner and mode stayed the same:

| Host | File | Lines after |
|---|---|---|
| grey-server, shared by all five nodes | `/etc/pve/priv/authorized_keys` | 10 |
| docker-main | `/root/.ssh/authorized_keys` | 3 |
| ansible-01 | `/home/ansible/.ssh/authorized_keys` | 1, the controller key |
| alpha-prod-01, app-01, docker-admin, docker-blue, docker-network, edge-01, media-01, monitor-01, security-01, splunk-siem, ts-router-01, ts-router-02 | `/home/dkadi/.ssh/authorized_keys` | 4 |
| ubuntu-dev | `/home/ai-agent/.ssh/authorized_keys` | 4 |

On the three running Windows hosts I removed the same line from `C:\ProgramData\ssh\administrators_authorized_keys`, rewriting the existing file so its ACL stayed: HQ-DC01 went from 5 keys to 4, Andor from 4 to 3, and Jedi PC from 6 to 5. HQ-DC02 and HQ-MGT01 were off; their profiles used the `ai-agent@ubuntu-dev` key and never received ssh-mcp's.

On `ansible-01` I moved `ssh-key-automation`'s `identities/ssh-mcp.yml` to `identities/Archive/ssh-mcp.retired-20261206.yml`.

## 2. Executor app

`tools.executor.apps.get` on `app_b51b927d-e42b-4d7a-b4b6-dde73e2351ae` returned slug `ssh` with the `192.168.40.39:8813` endpoint, and `tools.executor.apps.remove` on it returned that ID. A `search` for `ssh run-command` afterwards listed no `tools.ssh` paths. I removed the `ssh` entry from [bearer-apps.config.mjs](../../../Executor/Scripts/bearer-apps.config.mjs) so a redeploy does not recreate it.

## 3. Service

On `docker-blue`, `docker ps` showed `ssh-mcp Up 9 days (healthy)` on `homelab/ssh-mcp:2.22.0`. `docker compose down` removed the container and the `ssh-mcp_default` network. I shredded the two private keys and `ssh-mcp.env`, which held the bearer token and 13 sudo passwords, then deleted `/opt/docker/ssh-mcp` and the image. Afterwards `docker ps -a` listed no `ssh-mcp`, the directory no longer existed, and a connection from `ubuntu-dev` to `192.168.40.39:8813` was refused.

The tracked [Configuration](../../Configuration/), [Scripts](../../Scripts/) and [Tests](../../Tests/) stay as the reference for what ran.

## Verification

From `ubuntu-dev` after all three steps, `ssh dkadi@<host>` with `sudo -k -n id -un` returned `root` on all 19 Linux hosts, and each `dkadi` file listed exactly `jedi-pc`, `mac-air3-dkadi`, `andor` and `ai-agent@ubuntu-dev`. `whoami` over SSH returned `alphasec\administrator` on HQ-DC01, `andor\dures` on Andor and `jedi-pc\dures` on Jedi PC.

## Open

- Done 2026-12-09: `SSH MCP Bearer Token - docker-blue` is archived, the Executor app account went with the self-hosted Executor, and Dockhand's leftover `ssh-mcp` stack is removed. [Retired MCP Leftovers Cleanup](../../../../../Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md).
- Hermes Agent's `homelab-ops` skill on `hermes-01` still names ssh-mcp profiles. hermes-01 is being discontinued.
