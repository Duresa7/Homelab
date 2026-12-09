# Trust Zone Redesign: Pass 3, SSH Keys

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, 06:55 to 07:20 EST  
**Status:** Applied on every host that was running. Hosts that were off, the Macs, HQ-WS001 and the removal of `ubuntu-dev`'s `dkadi` account are open items, listed at the end.  
**Plan:** [Trust Zone and SSH Access Redesign](../Change%20Plans/Trust%20Zone%20and%20SSH%20Access%20Redesign.md), pass 3  
**Previous record:** [Pass 2](Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md)  
**Affected systems:** ssh-mcp on `docker-blue`; `authorized_keys` on the five Proxmox nodes, 10 Linux guests, `ubuntu-dev`, Andor-ParrotOS-PC and HQ-DC01; the `host-access-baseline` and `ssh-key-automation` projects on `ansible-01`; sshd on 10 Linux hosts; the Proxmox Datacenter firewall; Group Policy in `ad.alphasecunited.com`

Pass 3 changed no UniFi setting. Every host change ran through Executor's SSH tools or Ansible on `ansible-01`, except the edits on `ubuntu-dev` itself, which ran locally. Each edited key file has a copy beside it, named `authorized_keys.bak-2026-11-17-pass3`, `-step4`, `-step5` or `-step6` after the step that took it.

## What changed, in short

- ssh-mcp has its own key, `ssh-mcp@docker-blue`, restricted to `192.168.40.39` and the Docker bridge range. 18 of its 26 profiles use it. The other 8 hosts were off.
- `ai-agent@ubuntu-dev` works only from `192.168.40.179`, and only where `ubuntu-dev` itself logs in. It is gone from the accounts only ssh-mcp used.
- The four human keys work only from `192.168.50.0/24` and the WireGuard range `10.6.0.0/24`.
- `ansible-control` carries `from="192.168.40.36"` everywhere it is.
- Agent and X11 forwarding are off on the baseline guests; `ubuntu-dev` keeps X11.
- `cluster.fw` lost a rule that matched nothing and `docker-main`'s API grant.
- sshd on the identity machines accepts only the five approved sources, through the GPO `C-SRV-SSH-Scope`.

## Step 1: who used the old key

ssh-mcp presented `ai-agent@ubuntu-dev` (`SHA256:2L4jdm…`) on all 26 profiles, from `/keys/id_ed25519`. `ubuntu-dev` presents the same key when it logs in directly. The sshd logs since 2026-10-01 separate the two by source address:

| Account | From `ubuntu-dev` (`.40.179`) | From ssh-mcp (`.40.39`) |
|---|---|---|
| root on the nodes (`grey-server`) | 746 | 63 |
| `ansible` on `ansible-01` | 471 | 31 |
| `dkadi` on `docker-blue`, `ansible-01`, `monitor-01` | Yes | Yes |
| `ai-agent` on the guests | Yes | No |
| root on `docker-main`; `dkadi` on `media-01`, `docker-network`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem`, Andor-ParrotOS-PC; `ai-agent` on `ubuntu-dev`; `Administrator` on HQ-DC01 | No | Yes |

The last row is where the key came out in step 4.

## Step 2: the two Ansible projects

**`host-access-baseline`.** `ai-agent-account.yml` writes its key with `exclusive: true`, and its validator rejected any `from=`. It now takes the restriction from a new variable, `ai_agent_key_options: 'from="192.168.40.179"'`, asserts that it is a single `from="…"` list, and passes it as `key_options`; the key line itself stays bare. The validator checks both. I shipped the two changed files to `~/host-access-baseline` on `ansible-01` as a patch. The copies there match the repository (`f0c179b9…`, `1e530dc4…` by MD5), and the validator passed with 12 `ai-agent` hosts. Check mode showed one change per host. The real run, logged to `~/ai-agent-pass3-2026-11-17.log`, changed one line on each of nine guests, with `app-01`, `hermes-01` and `e2b-01` excluded because they are stopped. Fresh logins as `ai-agent` from `ubuntu-dev` still work.

**`ssh-key-automation`.** It already supported `authorized_key_options`. On `ansible-01`:

- New identity `ssh-mcp`, mode 0600, option `from="192.168.40.39,172.16.0.0/12"`, 17 target hosts.
- `ubuntu-dev`: option `from="192.168.40.179"`, and its hosts cut from 18 to 8: the five nodes, `docker-blue`, `monitor-01` and `ansible-01`.
- `jedi-pc`, `mac`, `parrot-os-mac`, `andor-parrotos-pc`: option `from="192.168.50.0/24,10.6.0.0/24"`.

The validator passed with 7 identities and 18 hosts after each edit. The previous identity files are in `~/identities-bak-2026-11-17/` and `~/ubuntu-dev.yml.bak-2026-11-17`.

`172.16.0.0/12` covers the Compose bridge. The `docker_blue` profile connects from the container to its own host, and that login arrives from `172.19.0.2`, not from `192.168.40.39`.

## Step 3: ssh-mcp's own key

The new key is `/opt/docker/ssh-mcp/keys/ssh-mcp-docker-blue`, ED25519, comment `ssh-mcp@docker-blue`, `SHA256:5fpN5ohzWrZ8…`, 0400 and owned by the container user. The old `id_ed25519` stays beside it for the hosts that are off.

Onboarding through `ssh-key-automation` added the key to nine guests and `docker-main`. On `grey-server` it failed with `[Errno 1] Operation not permitted: '/etc/pve/priv/authorized_keys'`, the same Proxmox cluster filesystem error as on 2026-09-27. The key had been written: all five nodes read one 13-line file holding it once. I added it by hand to `ai-agent` on `ubuntu-dev`, `dkadi` on Andor-ParrotOS-PC, `ansible` on `ansible-01` and `administrators_authorized_keys` on HQ-DC01. The Windows file keeps its two-entry ACL, SYSTEM and Administrators, with no byte-order mark and LF line endings.

From `docker-blue`, `ssh -i keys/ssh-mcp-docker-blue -o IdentitiesOnly=yes` logged in to all 18 running targets. Then I switched `keyRef` on those 18 profiles in `config/config.toml`. My first `awk` also stripped the quotes from all 26 `name` lines. The diff count (44 lines, not 18) showed it before ssh-mcp read the file, so I regenerated it from the backup. The second diff was exactly the 18 `keyRef` lines, and `tomllib` parsed 26 profiles with 18 on the new key. A detached `docker restart ssh-mcp` followed. `/health` answered `configured: true`, and all 18 profiles returned the expected account. The 8 others failed exactly as before: `app_01`, `hermes_01`, `e2b_01`, `hq_dc02`, `hq_mgt01` and `obipc` with no route, `macbook_pro` and `surface_pro` with timeouts. The sshd logs on `grey-server`, `media-01`, `ubuntu-dev`, Andor-ParrotOS-PC and `ansible-01` show the logins as `SHA256:5fpN5o…` from `192.168.40.39`.

The tracked [config.toml](../../../../../Archive/Platforms/SSH%20MCP/Configuration/config.toml) and `/opt/docker/ssh-mcp/config.unpinned.toml` got the same 18-line change and match by MD5 (`0929627e…`), so a reinstall keeps it. Backups on the host: `config/config.toml.bak-2026-11-17-pass3`, `config.unpinned.toml.bak-2026-11-17-pass3`.

## Step 4: the `ubuntu-dev` key

Restricted to `from="192.168.40.179"` and kept on: root on the five nodes (the shared file), `dkadi` on `docker-blue`, `monitor-01` and `ansible-01`, and the `ai-agent` account on all nine running guests (step 2).

Removed from: root on `docker-main`; `dkadi` on `media-01`, `docker-network`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem` and Andor-ParrotOS-PC; `ai-agent` on `ubuntu-dev`; `Administrator` on HQ-DC01, where its only logins in 30 days came from `192.168.40.39`; `ansible` on `ansible-01` (step 6); `dkadi` on `ubuntu-dev` (step 6).

The old ssh-mcp key now fails from `docker-blue` on every target, including root on `grey-server`, where the line is still present but restricted to `ubuntu-dev`.

## Step 5: the human keys

`jedi-pc`, `mac-air3-dkadi`, `parrot-os-mac` and `andor-parrotos-pc` now start with `from="192.168.50.0/24,10.6.0.0/24"`:

- On 15 hosts through `ssh-key-automation`: the five nodes, `docker-main`, `docker-network`, `docker-blue`, `media-01`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem`, `monitor-01` and `ansible-01`. Every run ended with the `grey-server` error and wrote the file anyway.
- By hand: `ai-agent` and `dkadi` on `ubuntu-dev`, `dkadi` on Andor-ParrotOS-PC, and HQ-DC01.

The `parrot-os-mac` key belongs to the MacBook Pro, which stays on Trusted by the pass 1 decision. That key now works from nowhere until the laptop joins `Alphasecunited` or uses the VPN.

## Step 6: audit findings

| Finding | What I did | Evidence first |
|---|---|---|
| Three unrestricted keys in `ansible`'s file on `ansible-01` | The file holds `ansible-control` and `ssh-mcp@docker-blue` only | `jedi-pc` and `mac-air3-dkadi` never logged in there. The 471 `ubuntu-dev` logins end; the `ansible_01` profile covers that path |
| `ansible-control` without `from=` on `ubuntu-dev` | `from="192.168.40.36"` on it in both `ai-agent`'s and `dkadi`'s files | |
| Not in the audit: `ansible-control` without `from=` in the nodes' shared file | `from="192.168.40.36"` added | Its 4 logins since 2026-10-01 all came from `192.168.40.36` |
| Unused root keys on `docker-blue` and `edge-01` | Each `/root/.ssh/authorized_keys` moved to `authorized_keys.bak-2026-11-17-step6`, mode 0600 | No root login on either since 2026-10-01 |
| `ubuntu-dev`'s `dkadi` account | **Kept.** Its keys are restricted like everywhere else, `ansible-control` carries `from="192.168.40.36"`, and `ai-agent@ubuntu-dev` is out of it | It is in use: `~/School`, `.lab4rc` and `.week5rc` were changed up to 2026-11-15, and the MacBook held a three-hour session as `dkadi` that day. Removing it needs my decision |
| `/etc/ssh/sshd_config.d/99-hardening.conf.bak-2026-10-20` on `ubuntu-dev` | Copied to [Backups](../../../../../Backups/ubuntu-dev-99-hardening.conf.bak-2026-10-20) (`0876f94b…` both sides) and deleted; `sshd -t` passes | It held no secret, only the older `AllowUsers ai-agent` |

## Step 7: forwarding

The fleet had no common baseline drop-in: most guests carry their settings in the main `sshd_config`, and five hosts each have a differently named drop-in. sshd keeps the first value it reads, and drop-ins load in name order, so on `splunk-siem` `50-redhat.conf` would beat a `99-` file. I wrote `/etc/ssh/sshd_config.d/10-no-forwarding.conf` instead:

```text
AllowAgentForwarding no
X11Forwarding no
```

It went on `alpha-prod-01`, `docker-blue`, `docker-network`, `edge-01`, `media-01`, `monitor-01`, `security-01`, `splunk-siem` and `ansible-01`. `ubuntu-dev` got only the first line, so X11 stays on there under its [2026-10-12 record](../../../../Compute/Galaxy/Documentation/Change%20Records/ubuntu-dev%20X11%20Forwarding%20Enabled%20-%202026-10-12.md). Each host passed `sshd -t` and restarted sshd, and `sshd -T` reads the intended values. New logins from `ubuntu-dev` reached all nine guests afterwards.

First I checked for use. None of the ten hosts held a forwarded agent socket or an X11 display listener. No client config sets `ForwardAgent`; the only `ForwardX11` setting is `splunk-siem`'s stock `ForwardX11Trusted`. The logs since 2026-10-01 show no forwarding.

The nodes, `docker-main` and Andor-ParrotOS-PC are outside the baseline model and were not changed.

## Step 8: Proxmox

`cluster.fw` lost two lines and went from 49 (`b597aebc…`, SHA-256) to 47 (`1d4428e4…`):

- `IN ACCEPT -source 10.6.0.0/24 -dest 192.168.80.0/24 -log nolog # WG VPN - Server`, which a node never matches.
- `192.168.40.35 # docker-main dashboard` from `pve_svc_clients`. No container on `docker-main` refers to the API and no 8006 connection was open. From `docker-main`, 8006 on `grey-server` times out at UniFi anyway.

`pve-firewall compile` exited 0. All five nodes read `1d4428e4…` and report `enabled/running`. The live `pve_svc_clients` set holds only `192.168.73.2`, and no rule names `192.168.80.0/24`. `monitor-01` still gets HTTP 200 on 8006 from all five nodes. The pre-change file is [grey-server-pve-cluster.fw-2026-11-17-pass3](../../../../../Backups/grey-server-pve-cluster.fw-2026-11-17-pass3). Both host copies, the pass 1 one and this one, matched their `Backups/` files by hash and are deleted from `grey-server`, as the plan says.

## Step 9: Windows

New GPO `C-SRV-SSH-Scope`, linked to `OU=Domain Controllers` and `OU=Servers/Management`, which holds HQ-MGT01 only. It holds one inbound rule, `C-SRV-SSH-Scope-In-TCP`: allow TCP 22 to `%SystemRoot%\system32\OpenSSH\sshd.exe` on every profile from `192.168.50.0/24`, `10.6.0.0/24`, `192.168.40.39`, `192.168.40.179` and `192.168.40.36`.

On HQ-DC01, after `gpupdate`, the rule showed in the active store from Group Policy. Then I disabled the local `OpenSSH-Server-In-TCP` rule, which allowed any address, with a SYSTEM task armed to re-enable it five minutes later. A fresh login from `docker-blue` worked and port 22 opened from Andor-ParrotOS-PC and `ubuntu-dev`, so I removed the task. `ansible-01` cannot open the port, because UniFi's C14 admits only `ubuntu-dev` and `docker-blue`; that is unchanged. `monitor-01` times out, as expected.

HQ-DC02 and HQ-MGT01 are off. They pick up the GPO rule at their next start, but their local allow-any rule stays on until someone disables it.

## Tests

| From | Test | Result |
|---|---|---|
| Andor-ParrotOS-PC, own key | SSH to `grey-server`, `green-server`, `docker-main`, `media-01`, `edge-01`, `alpha-prod-01`, `security-01`, `splunk-siem`, `monitor-01`, `docker-network`, `docker-blue`, `ansible-01`, `ai-agent@ubuntu-dev` | All 13 log in |
| `docker-blue`, old key | `ai-agent` and `dkadi` on `media-01`, root on `grey-server` and `docker-main`, `monitor-01`, `ansible@ansible-01`, `ubuntu-dev`, HQ-DC01, Andor | All refused |
| `docker-blue`, ssh-mcp | All 26 profiles | 18 work on the new key; the 8 off hosts fail as before |
| `ubuntu-dev` | root on `grey-server` and `blue-server`; `dkadi` on `docker-blue`, `monitor-01` and `ansible-01`; `ai-agent` on nine guests | Log in |
| `ubuntu-dev` | `dkadi` on `media-01` and `edge-01`, root on `docker-main`, `ansible@ansible-01` | Refused |
| `ubuntu-dev` | 8006 on `grey-server` and `red-server`, HQ-DC01 3389; Executor | Open; works |
| `ubuntu-dev` | `192.168.50.102:22`, `192.168.50.241:22` | Time out |
| `ansible-01` | `ansible all -m ping` in both projects | Every running host; `app-01`, `hermes-01`, `e2b-01` unreachable (stopped) |
| `monitor-01` | Prometheus targets | 47 of 49 up; the two down are on `app-01` |
| `monitor-01` | ssh-mcp `:8813` and UniFi MCP `:8811` without a token | Both 401 |
| `edge-01` | `192.168.40.35:22`, `192.168.85.2:443`, `192.168.50.102:22`; Wazuh 1514 | Time out; 1514 opens |
| `docker-main` | `192.168.80.118:22`, `192.168.30.10:22` | Time out |
| `alpha-prod-01` | `192.168.40.35:22`, `192.168.50.102:22` | Time out |
| Wazuh | Agent list | All active except `app-01` and `e2b-01`, both stopped |

Not run: the household, phone and Fire TV rows (dropped by decision), Jedi PC (Andor-ParrotOS-PC stood in for the admin network), and the VPN row.

## Open items

- **Hosts that were off** keep the old key, unrestricted human keys and the old `keyRef` until each next runs: `app-01`, `hermes-01`, `e2b-01`, HQ-DC02, HQ-MGT01, ObiPC, the MacBook Pro and the Surface Pro. For each: add `ssh-mcp@docker-blue`, test it, switch the profile, and apply steps 4 and 5. The three Linux guests also need the `host-access-baseline` run and `10-no-forwarding.conf`. HQ-DC02 and HQ-MGT01 need their local `OpenSSH-Server-In-TCP` rule disabled once the GPO rule shows.
- **HQ-WS001** has been off since 2026-11-11 and has no ssh-mcp profile. Its `administrators_authorized_keys` still needs the step 5 restriction.
- **The Macs** need the step 5 restriction on any `authorized_keys` they hold. Neither has an ssh-mcp profile on its current address.
- **`ubuntu-dev`'s `dkadi` account** stays until I decide what happens to the coursework in it.
- **The new ssh-mcp key** exists only on `docker-blue`. The install script only recreates `id_ed25519`, so losing the host means generating and onboarding a new key.
- **`ensure-key-present-posix.yml`** still fails after writing the Proxmox cluster file; it did so six times today. See the [Ansible TODO](../../../../../Platforms/Ansible/Documentation/TODO.md).
- **Host backups to clear** once this pass has held for a week:
  - the `authorized_keys.bak-2026-11-17-*` files;
  - `/root/pve-authorized_keys.bak-2026-11-17-step6` on `grey-server`;
  - the two `config*.bak-2026-11-17-pass3` files on `docker-blue`;
  - `ai-agent-account.yml.bak-2026-11-17`, `validate_project.py.bak-2026-11-17`, `ubuntu-dev.yml.bak-2026-11-17` and `identities-bak-2026-11-17/` in `ansible`'s home on `ansible-01`;
  - `C:\ProgramData\ssh\administrators_authorized_keys.bak-2026-11-17-pass3` and `-step5` on HQ-DC01.

## Rollback

- **ssh-mcp:** copy `config/config.toml.bak-2026-11-17-pass3` over `config/config.toml` and restart the container. The old key now works only on the hosts that were off, so a rollback also needs the `-pass3` key-file backups restored.
- **Key files:** each `authorized_keys.bak-2026-11-17-<step>` is the file before that step. The nodes' shared file has `/root/pve-authorized_keys.bak-2026-11-17-step6` for step 6 only; earlier steps changed lines through the role, which the identity file backups on `ansible-01` reverse.
- **Root keys on `docker-blue` and `edge-01`:** rename the `-step6` file back.
- **Forwarding:** delete `10-no-forwarding.conf`, run `sshd -t`, and restart sshd.
- **`cluster.fw`:** copy the `Backups/` file back to `/etc/pve/firewall/cluster.fw` and run `pve-firewall compile`.
- **Windows:** `Enable-NetFirewallRule -Name OpenSSH-Server-In-TCP` on HQ-DC01, then unlink or delete `C-SRV-SSH-Scope`.
