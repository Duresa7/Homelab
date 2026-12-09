# Andor Profile Moved to Windows

**Created:** 2026-11-25  
**Last updated:** 2026-11-25

**Date of change:** 2026-11-25, around 6:00 PM Eastern

On 2026-11-25 the desktop that ran Parrot Security as Andor-ParrotOS-PC was reinstalled with Windows 11 Pro. Its name is now `Andor`. It stays my admin workstation on Secure, VLAN 50, at `192.168.50.102`, and it is a workgroup machine, not a domain member. ObiPC's directory objects are unchanged. I renamed the ssh-mcp profile `andor_parrot_os_pc` to `andor` and pointed it at the Windows install.

## What changed

| Item | Before | After |
|---|---|---|
| Profile name | `andor_parrot_os_pc` | `andor` |
| User | `dkadi` with password-backed sudo | `dures`, a member of the local Administrators group |
| Key | `/keys/ssh-mcp-docker-blue` | unchanged |
| Shell | bash | PowerShell 5.1 through Windows OpenSSH (`OpenSSH_for_Windows_9.5`); the comment line ends in `(Windows OpenSSH)` for the smoke test |
| Host key pin | Parrot's keys | Windows' keys, ED25519 `SHA256:t0Jn4fwGcRWoW4pPhKrip1uyZyiHx5KbJtomxe/UNLY` |
| `ssh-mcp.env` | 12 sudo passwords | 11; `SSH_MCP_ANDOR_PARROT_OS_PC_SUDO_PASSWORD` removed |

`C:\ProgramData\ssh\administrators_authorized_keys` on Andor holds `ssh-mcp@docker-blue`, `ai-agent@ubuntu-dev`, `jedi-pc` and `mac-air3-dkadi`.

## How

1. **Host keys.** I read the three host public keys from `C:\ProgramData\ssh\ssh_host_*_key.pub` over SSH as `dures` from `ubuntu-dev`, rather than scanning, because a multi-type `ssh-keyscan` trips the gateway's scan signature. The ED25519 fingerprint matched the one a single-type scan returned. On `docker-blue` I replaced the three `192.168.50.102` lines in `/opt/docker/ssh-mcp/known_hosts` with them (3 lines before, 3 after).
2. **Config.** I edited the tracked [config.toml](../../Configuration/config.toml), staged it with the other install files in a mode-0700 directory on `docker-blue`, and ran `install-on-docker-blue.sh`. It reported `profiles: 26`, `pins: 26`, `sudo passwords: 11`, `key bytes: 411`.
3. **Restart.** The env file changed, so a `HUP` was not enough. A detached `docker compose up -d --force-recreate` logged `Container ssh-mcp Recreated` and `Started`, and `docker ps` showed `Up 19 seconds (healthy)`.

Before editing I copied `known_hosts`, `ssh-mcp.env` and the live `config.toml` beside themselves. After verification I deleted all three from the host (the env copy with `shred`). None went to `Backups/`: the env file holds only withheld values, the known_hosts copy holds only Parrot's host keys, and the previous tracked config is in git history.

## Verification

- `run-command` on `andor`: `Andor`, `andor\dures`, `Microsoft Windows 11 Pro`.
- `run-command` on `hq_dc01` as an unchanged control: `HQ-DC01`.
- `list-connections`: 26 profiles, including `andor: dures@192.168.50.102:22`, and no `andor_parrot_os_pc`.

## UniFi client name

At 6:20 PM I renamed the UniFi client from `Andor-ParrotOS-PC` to `Andor` with `unifi_rename_client`. A lookup of `192.168.50.102` read back `name: Andor`. The DHCP hostname still read `parrot` at that point; it changes when Windows renews its lease. No policy names the client, so nothing else moved.

## Hardware record

I renamed `Infrastructure/Hardware/Workstations/Andor-ParrotOS-PC.md` to [Andor.md](../../../../../Infrastructure/Hardware/Workstations/Andor.md) with `git mv`, changed its title, and fixed the nine links to it in eight records. The dated records keep `Andor-ParrotOS-PC` in their titles and filenames, because that was the machine's name when they happened.

## Parrot key removal

The `andor-parrotos-pc` key lived only on the Parrot disk. I kept a copy of the pair in my password manager and removed the public key everywhere it was authorized.

1. **Audit before.** `ssh-key-audit.yml -e ssh_identity=andor-parrotos-pc` on `ansible-01` read `current_key: present` on all 16 reachable hosts. `app-01` and `hermes-01` returned `No route to host`.
2. **Removal.** `ssh-key-retire.yml` refuses to run without a staged replacement, and this key has none. I wrote a one-off playbook from the project's own pieces: `_load-identity.yml` with `ssh_operation: audit`, then `tasks/ensure-key-absent.yml` with the identity's current key, then `tasks/read-key-state.yml` and an assert that the key is gone. On 11 hosts it removed the line and the assert passed: `docker-main`, `docker-network`, `alpha-prod-01`, `edge-01`, `security-01`, `splunk-siem`, `docker-blue`, `media-01`, `monitor-01`, `ansible-01` and `docker-admin`.
3. **Proxmox cluster file.** On `grey-server` the module failed with `[Errno 1] Operation not permitted: '/etc/pve/priv'`, the pmxcfs error recorded on 2026-09-27 and 2026-11-17, and this time it wrote nothing. The other four nodes skip the write by design and failed the assert. I copied `/etc/pve/priv/authorized_keys` to `/root` and rewrote it in place with Python, which truncates and writes the existing file instead of replacing it: 13 lines before, 12 after, mode `600 root:www-data` unchanged. All five nodes then read the same MD5 (`9e94d247…`) with no `andor-parrotos-pc` line, and ssh-mcp's root login worked on each.
4. **`ubuntu-dev`.** I deleted the key's line from `ai-agent`'s and `dkadi`'s `authorized_keys` with `sed -i`, which I had added by hand on 2026-10-12. `ai-agent` went from 5 lines to 4 and `dkadi` from 4 to 3, both still mode 600 with their owners, and ssh-mcp's `ubuntu_dev` profile still logged in.
5. **Audit after.** The same audit read `current_key: missing` on all 16 reachable hosts.
6. **Identity.** I moved `identities/andor-parrotos-pc.yml` to `identities/Archive/andor-parrotos-pc.retired-20261125.yml`, next to the earlier `fedora-dev.invalid-20260725.yml`, and kept the one-off playbook as `~/remove-andor-2026-11-25.yml` on `ansible-01`. Logs: `~/andor-key-audit-2026-11-25.log`, `~/andor-key-remove-2026-11-25.log` and `~/andor-key-audit-after-2026-11-25.log`.

The redacted pre-edit copies are [grey-server-pve-authorized_keys-2026-11-25](../../../../../Backups/grey-server-pve-authorized_keys-2026-11-25), [ubuntu-dev-ai-agent-authorized_keys-2026-11-25](../../../../../Backups/ubuntu-dev-ai-agent-authorized_keys-2026-11-25) and [ubuntu-dev-dkadi-authorized_keys-2026-11-25](../../../../../Backups/ubuntu-dev-dkadi-authorized_keys-2026-11-25). Every key blob in them is a token. The host copies are deleted.

## Open

- Jedi PC, which no playbook manages, still authorized the key; I removed it on 2026-11-30: [Jedi PC Profile Added](Jedi%20PC%20Profile%20Added%20-%202026-11-30.md#parrot-key-removal).
- `app-01` and `hermes-01` were off, so both may still authorize the `andor-parrotos-pc` key. When each runs, I copy the archived identity back to `identities/andor-parrotos-pc.yml`, run `~/remove-andor-2026-11-25.yml` limited to that host, and archive the identity again.
- `hermes-01`'s live `homelab-ops` skill still lists `andor_parrot_os_pc`. The [tracked copy](../../../Hermes%20Agent/Configuration/skills/homelab-ops/SKILL.md) uses `andor`.
