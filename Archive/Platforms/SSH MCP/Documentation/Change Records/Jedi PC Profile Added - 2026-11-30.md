# Jedi PC Profile Added

**Created:** 2026-11-30  
**Last updated:** 2026-11-30

**Date of change:** 2026-11-30, around 5:00 PM Eastern

I added an ssh-mcp profile for [Jedi PC](../../../../../Infrastructure/Hardware/Workstations/Jedi%20PC.md), my main Windows 11 Pro desktop on Secure, VLAN 50, at `192.168.50.241`. Jedi PC is a workgroup machine. I also removed the retired `andor-parrotos-pc` key from it, which the 2026-11-25 removal had missed because that sweep covered only the Ansible-managed hosts and `ubuntu-dev`.

## Profile

| Item | Value |
|---|---|
| Name | `jedi_pc` |
| User | `dures`, a member of the local Administrators group |
| Key | `/keys/ssh-mcp-docker-blue`, ssh-mcp's own key, like `andor` |
| Shell | `cmd.exe`, the Windows OpenSSH default, because `HKLM\SOFTWARE\OpenSSH\DefaultShell` is unset. PowerShell commands need `powershell -NoProfile -Command ...`. Every other Windows profile lands in PowerShell 5.1 |
| Server | `OpenSSH_for_Windows_9.5` |
| Host key pin | ED25519 `SHA256:/cnGWmshh7AIhBHp2WQ8uRPelNjLk9/inInR8T/QFGk` |
| Sudo password | none, so `ssh-mcp.env` did not change |

`C:\ProgramData\ssh\administrators_authorized_keys` on Jedi PC already held `ssh-mcp@docker-blue` and `ai-agent@ubuntu-dev`, and is limited to SYSTEM and Administrators.

## How

1. **Host keys.** I logged in from `ubuntu-dev` as `dures` with its own key. The ED25519 and RSA keys in `C:\ProgramData\ssh\ssh_host_*_key.pub` matched the fingerprints `ubuntu-dev` recorded on first contact, so I copied all three key types from that `known_hosts` entry. On `docker-blue` I appended them to `/opt/docker/ssh-mcp/known_hosts`: 95 lines before, 98 after.
2. **Config.** The live `config.unpinned.toml`, `Dockerfile` and `docker-compose.yml` were identical to the tracked copies. I added the block to the tracked [config.toml](../../Configuration/config.toml), staged the install files in a mode-0700 directory on `docker-blue` and ran `install-on-docker-blue.sh`. It reported `profiles: 29`, `pins: 29`, `sudo passwords: 13`, `key bytes: 411`.
3. **Reload.** `HUP` logged `Profiles: added jedi_pc.` My first version pointed at `/keys/id_ed25519`, the old `ai-agent@ubuntu-dev` key. I moved it to ssh-mcp's own key and ran the install again, and the reload logged `Profiles: changed jedi_pc (keyRef).`

Before editing I copied `known_hosts` and the live config beside themselves. After verification I deleted both copies and the staging directory. Neither went to `Backups/`: the known_hosts copy holds only host keys, and the previous config is in git history.

## Parrot key removal

`administrators_authorized_keys` on Jedi PC still authorized `andor-parrotos-pc`. I rewrote the file without that line, in place so its ACL stayed: 7 keys before, 6 after (`mac-air3-dkadi`, `ansible-control`, `jedi-pc`, `termix`, `ai-agent@ubuntu-dev`, `ssh-mcp@docker-blue`). Afterwards `icacls` still read SYSTEM and Administrators with full control, and both remaining agent keys logged in.

## Verification

- `run-command` on `jedi_pc` with ssh-mcp's key: `Jedi-PC`, `jedi-pc\dures`, and `Microsoft Windows 11 Pro` through `powershell -Command`.
- `run-command` on `andor` as a control: `Andor`.
- `list-connections`: 29 profiles, including `jedi_pc: dures@192.168.50.241:22`.

## Open

- Jedi PC's default SSH shell is still `cmd.exe`. Setting `DefaultShell` to `powershell.exe` would match the other Windows profiles, but it also changes what my other SSH clients land in, so I have not changed it.
- The Tailscale policy still gives `tag:dev` no SSH to Jedi PC over the tailnet. This profile uses the LAN.
