# Retirement

**Created:** 2026-12-14  
**Last updated:** 2026-12-14

**Status:** Complete  
**Date:** 2026-12-14

I retired Hermes Agent by destroying VM 112 `hermes-01` on `red-server`, its only host. The VM had been stopped since before its [2026-11-11 move](../../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Moves%20to%20Green%20and%20Red%20-%202026-11-11.md) to Red, and its lab access and MCP endpoint were already gone ([ssh-mcp Retirement](../../../SSH%20MCP/Documentation/Change%20Records/Retirement%20-%202026-12-06.md), [Executor Retirement](../../../Executor/Documentation/Change%20Records/Retirement%20and%20Move%20to%20Executor%20Cloud%20-%202026-12-09.md)). I kept no backup of the VM. Its install directory, `~/.hermes` data, `.env` secrets and Executor OAuth tokens were on the destroyed disk; the tracked configuration stays in this archived folder.

The removal and its verification are in [Guest Retirements](../../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Guest%20Retirements%20-%202026-12-14.md): `qm destroy 112 --purge 1 --destroy-unreferenced-disks 1` removed both volumes, and I took `hermes-01` out of the Ansible inventories and validators and out of the NPM HTTPS firewall policy it shared with `alpha-prod-01`.

## Open items

- The **Horus AS** bot user is still registered in Discord with its token. I still need to remove it from `Home Base` and delete or reset its application in the Discord developer portal.
- The Anthropic and OpenAI API keys that were in `hermes-01`'s `.env` should be revoked, since no host uses them now.
