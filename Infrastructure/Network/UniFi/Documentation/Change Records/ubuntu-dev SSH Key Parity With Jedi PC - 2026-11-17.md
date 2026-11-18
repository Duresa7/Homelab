# ubuntu-dev SSH Key Parity With Jedi PC

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, evening  
**Status:** Applied on every running host. Andor-ParrotOS-PC was finished by hand the same evening.  
**Previous records:** [Pass 3](Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md), [ubuntu-dev Move to Secure](ubuntu-dev%20Move%20to%20Secure%20-%202026-11-17.md)  
**Affected systems:** `ssh-key-automation` on `ansible-01`; `authorized_keys` on seven Linux guests; `administrators_authorized_keys` on HQ-DC01

## Decision

`ubuntu-dev` is an admin device on Secure (VLAN 50), and I want it treated like Jedi PC: its key should open every host Jedi PC's key opens. Pass 3 had cut `ai-agent@ubuntu-dev` back to the five nodes, `docker-blue`, `monitor-01`, `ansible-01` and the `ai-agent` accounts, and left the rest to ssh-mcp.

The key keeps its `from="192.168.50.179"` restriction. Jedi PC's key carries `from="192.168.50.0/24,10.6.0.0/24"` because Jedi PC can also come in over the VPN; `ubuntu-dev` has one fixed address, so the narrower lock costs nothing.

Later the same evening I removed that lock too, along with every other key's ([SSH Key Source Locks Removed](SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)).

This undoes part of the 2026-11-13 audit's first finding, which pass 3 had closed: the key the agents on `ubuntu-dev` use again reaches `root` on `docker-main` and `Administrator` on HQ-DC01. A copy of it still fails from any other address.

## Changes

| Item | Change |
|---|---|
| `identities/ubuntu-dev.yml` on `ansible-01` | `target_hosts` set to Jedi PC's 17 hosts: added `docker-main`, `docker-network`, `alpha-prod-01`, `app-01`, `edge-01`, `security-01`, `splunk-siem`, `media-01` and `hermes-01`. Backup `~/ubuntu-dev.yml.bak-2026-11-17-jedi-parity`. The validator passed: 7 identities, 17 hosts |
| `ssh-identity-onboard.yml -e ssh_identity=ubuntu-dev` | Check mode showed one change on each of seven hosts. The real run, logged to `~/ubuntu-dev-jedi-parity-2026-11-17.log`, added the key to root on `docker-main` and `dkadi` on `docker-network`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem` and `media-01`. `app-01` and `hermes-01` were off and unreachable |
| HQ-DC01 | Appended the key with `from="192.168.50.179"` to `administrators_authorized_keys`, which now has five lines. Backup `administrators_authorized_keys.bak-2026-11-17-ubuntu-dev` beside it. The ACL is still SYSTEM and Administrators, and the line was written as UTF-8 without a byte-order mark, ending in LF |

The `ssh-key-automation` identity files are not tracked in this repository (`identities/PUBLICATION-NOTICE.md`), so the change lives only on `ansible-01`.

## Tests

From `ubuntu-dev`, with `-o IdentitiesOnly=yes` and the tests spaced 1.2 seconds apart:

| Target | Result |
|---|---|
| `docker-main` | `root@docker-main` |
| `docker-network`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem`, `media-01` | `dkadi` on each |
| HQ-DC01 | `alphasec\administrator` |

## Open items

- ~~**Andor-ParrotOS-PC:** ssh-mcp refuses any write to an `authorized_keys` file.~~ Done by hand the same evening, without a source lock, after I decided keys carry none ([SSH Key Source Locks Removed](SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)). `ubuntu-dev` logs in there as `dkadi`.
- **`app-01` and `hermes-01`:** rerun the onboarding playbook when they are next on.

## Rollback

On `ansible-01`, restore `~/ubuntu-dev.yml.bak-2026-11-17-jedi-parity` and remove the key line by hand on the seven guests. `ssh-key-retire.yml` does not fit, because it retires a key only after a staged replacement. On HQ-DC01, restore `administrators_authorized_keys.bak-2026-11-17-ubuntu-dev` over the live file and check the ACL.
