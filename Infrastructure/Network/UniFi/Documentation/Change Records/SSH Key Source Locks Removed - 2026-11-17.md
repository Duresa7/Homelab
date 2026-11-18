# SSH Key Source Locks Removed

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, evening  
**Status:** Applied on every running host. The hosts that were off are open items.  
**Previous records:** [Pass 3](Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md), [ubuntu-dev SSH Key Parity With Jedi PC](ubuntu-dev%20SSH%20Key%20Parity%20With%20Jedi%20PC%20-%202026-11-17.md)  
**Affected systems:** `ssh-key-automation` and `host-access-baseline` on `ansible-01`; `authorized_keys` on the five nodes, 9 running Linux guests and `ubuntu-dev`; `administrators_authorized_keys` on HQ-DC01

## Decision

I don't want SSH keys locked to source addresses. Pass 3 had added a `from="..."` option to every key that morning:

| Key | Lock it carried |
|---|---|
| `jedi-pc`, `mac-air3-dkadi`, `parrot-os-mac`, `andor-parrotos-pc` | `192.168.50.0/24,10.6.0.0/24` |
| `ai-agent@ubuntu-dev` | `192.168.50.179` |
| `ssh-mcp@docker-blue` | `192.168.40.39,172.16.0.0/12` |
| `ansible-control` | `192.168.40.36` |

All of them go. The UniFi zones still decide who can reach port 22, and the [ubuntu-dev SSH Key Parity](ubuntu-dev%20SSH%20Key%20Parity%20With%20Jedi%20PC%20-%202026-11-17.md) record already gives `ubuntu-dev` Jedi PC's hosts. `ansible-control` keeps `no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty`, which limit what a session can do rather than where it comes from. A copied key now works from any machine the firewall lets reach port 22.

## Backups

On `ansible-01`:

- `~/identities-bak-2026-11-17-nolock/`
- `~/ai-agent-account.yml.bak-2026-11-17-nolock`
- `~/hab-validate_project.py.bak-2026-11-17-nolock`
- `~/authorized-keys-snapshot-2026-11-17-nolock.txt`, every `authorized_keys` file on the 15 running inventory hosts before the change, 114 `from=` lines in all.

On the hosts edited by hand: `authorized_keys.bak-2026-11-17-nolock` beside the file for `ai-agent` and `dkadi` on `ubuntu-dev`, and `administrators_authorized_keys.bak-2026-11-17-nolock` on HQ-DC01.

## Changes

| Where | Change |
|---|---|
| `ssh-key-automation` identities | Deleted `authorized_key_options` from six identities. In `ansible-control` it now holds the four non-address options only. Added `monitor-01` and `ansible-01` to `ansible-control`'s `target_hosts`, where its key already sat by hand, so the project manages it there. The validator passed: 7 identities, 17 hosts |
| `ssh-identity-onboard.yml`, once per identity | Rewrote each key line without its lock: 10 changes for each human key and for `ubuntu-dev`, 9 for `ssh-mcp`, 8 for `ansible-control`, then 2 more for `ansible-control` on `monitor-01` and `ansible-01`. `app-01` and `hermes-01` were off. `grey-server` reported the usual `Operation not permitted` on `/etc/pve/priv/authorized_keys` and wrote the file anyway, as in pass 3 |
| `host-access-baseline` | `ai_agent_key_options` is now `""`, the play passes it with `default(omit, true)`, and the assert and validator check requiring a `from=` are gone. Shipped as a patch; the `ansible-01` copies match the repository (`e71daeb8…`, `b41219f4…` by MD5) and the validator passed. `ai-agent-account.yml` changed one line on each of the 9 running guests |
| `ubuntu-dev` | Removed the `from=` prefix from all five lines in `ai-agent`'s file and all four in `dkadi`'s |
| HQ-DC01 | Removed the prefix from all five lines in `administrators_authorized_keys`. The file is still UTF-8 without a byte-order mark, LF line endings, ACL SYSTEM and Administrators |

## Tests

- A scan of every `authorized_keys` on the 15 running inventory hosts found `from=` only in the three files listed under Open items.
- `ansible all -m ping` first answered on 14 hosts. `alpha-prod-01` timed out from `ansible-01` while `ubuntu-dev` reached it and logged in as `dkadi`. UniFi intrusion prevention had logged "Threat Detected and Blocked" from `ansible-01` to `192.168.80.118`, `192.168.80.10` and `192.168.80.22`: the playbook runs kept retrying the two powered-off hosts on port 22, which reads as a scan. It is the same block the [Trust Zone Cleanup](Trust%20Zone%20Cleanup%20-%202026-11-17.md) recorded for `docker-blue`. After the suppression below, all 15 answered.
- ssh-mcp still logs in to HQ-DC01, and `ubuntu-dev` reached `alpha-prod-01` on its own key after the change.

## Finished by hand

ssh-mcp refuses any write to an `authorized_keys` file, so I made these three edits myself from Jedi PC, each with a `.bak-2026-11-17-nolock` copy first:

- **The nodes' shared file**, `/etc/pve/priv/authorized_keys`: removed `from="192.168.40.36"` from `ansible-control`. No identity manages that line, because `ansible-control` lands as `ansible` everywhere else and as `root` here. The backup is `/root/pve-authorized_keys.bak-2026-11-17-nolock` on `grey-server`.
- **`ansible` on `ansible-01`**: removed `from="192.168.40.39,172.16.0.0/12"` from `ssh-mcp@docker-blue`, which pass 3 had added by hand. The file stays `ansible`, mode 600.
- **`dkadi` on Andor-ParrotOS-PC**: removed the locks from the three human keys and `ssh-mcp@docker-blue`, and added `ai-agent@ubuntu-dev` without one. The file stays `dkadi`, mode 600, five keys.

Checked afterwards: no `from=` in any of the three files, `ansible-01` pinged all five nodes, ssh-mcp still logs in to `ansible-01` and Andor-ParrotOS-PC, and `ubuntu-dev` logged in to Andor-ParrotOS-PC as `dkadi` on its own key.

## Open items

- `app-01` and `hermes-01`: rerun both playbooks when they are next on.
- The Macs, ObiPC, HQ-WS001 and HQ-MGT01 keep whatever pass 3 left until each is next on.
- The Group Policy rule `C-SRV-SSH-Scope` still limits `sshd` on the identity machines to a list of source addresses. That is a host firewall rule, not a key lock, so I left it.

## Attempted IPS allow list

I asked for an IPS allow list for `ansible-01`, `docker-blue` and `ubuntu-dev` so their bursts of SSH stop tripping intrusion prevention. A firewall policy cannot do it, because IPS inspects traffic the policies have already allowed. The UniFi MCP's threat-management tool sets only mode, categories and networks.

- Backup first: `unifi-11.0.102-ips-allowlist-2026-11-17.unf`, 19:02 EST, 258,944 bytes, SHA-256 `4120ad494c5636181ede199749ce475d82f5dc8801b9f8b5a50f9e5197efc2ab`, on `docker-blue` in `~/backups/unifi/`, mode 0600.
- A `PUT` to `/proxy/network/api/s/default/set/setting/ips/<id>` with the older `suppression.whitelist` format answered `rc: ok`, but the readback showed `suppression: null`. Network 11.0.102 drops that field, so no allow list exists.
- The same `PUT` re-saved the whole setting and added the `emerging-p2p` category, which had been off. I set the categories back to the original 33 with `unifi_update_threat_management_settings`, and the tool verified the change. Mode, networks and the rest were unchanged.
- I deleted the helper scripts from `docker-blue`.

Don't retry that endpoint. The allow list has to be set in the UniFi app, under CyberSecure's intrusion prevention settings.

## IPS suppression

An allow list would have stopped IPS from inspecting those hosts at all, so I chose a signature suppression instead and added it in the UniFi app shortly before 19:27 EST: `Scanning Activity` (Emerging Scan), tracked by source, for `192.168.40.36`, `192.168.40.39` and `192.168.50.179`. The flow log had shown this one signature behind all 89 blocked flows from `ansible-01` in the previous three hours, 73 of them to the powered-off `app-01` and `hermes-01`.

The legacy `setting/ips` object still reads `suppression: null`, so 11.0.102 keeps suppressions somewhere the UniFi MCP does not read. Checked by behaviour instead, from 19:27 EST:

| Test | Result |
|---|---|
| `ansible all -m ping`, all 15 running hosts, three runs back to back, 15 forks | 15 of 15 each time, `alpha-prod-01` included |
| 45 TCP opens to port 22 from `ubuntu-dev` within a few seconds | 45 open |
| UniFi IPS events and blocked flows from `192.168.40.36` and `192.168.50.179` since the start | None |

IPS mode and the 33 categories are unchanged. Playbook runs should still leave out hosts that are off, since retries against them are what looked like a scan.

## Rollback

On `ansible-01`, copy `~/identities-bak-2026-11-17-nolock/*.yml` back into `identities/`, restore the two `host-access-baseline` files from their backups, and rerun `ssh-identity-onboard.yml` for each identity and `ai-agent-account.yml`. On `ubuntu-dev` and HQ-DC01, restore the `.bak-2026-11-17-nolock` files.
