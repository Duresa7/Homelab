# MacBook Air M3

**Created:** 2026-12-10  
**Last updated:** 2026-12-10

The MacBook Air M3 is my daily laptop. I use it the way I use Jedi PC, so it is not set up like Titus: it stays my own device on the tailnet rather than a tagged one. It is one of my admin devices on Secure, VLAN 50, through the `Alphasecunited` WLAN, and its own key, `mac-air3-dkadi`, has been one of the standard admin keys on every host since before this record. On 2026-12-10 I opened it to SSH from `ubuntu-dev`, on the LAN and over the tailnet, installed Tailscale and the Executor CLI, and moved its own key off the disk into my password manager's SSH agent.

| Property | Value |
|---|---|
| Name | `Mac`; local host name `dkadi-mb-air3` |
| Hardware | MacBook Air (`Mac15,12`), Apple M3, 8 GB |
| OS | macOS 27.2.1 (build 26B131) |
| Account | `dkadi`, in the `admin` group; passwordless sudo through `/etc/sudoers.d/90-dkadi` since 2026-12-10 |
| Network | Secure, VLAN 50, fixed `192.168.50.22` (`dkadi-mb-air3-secure`, since 2026-11-17) |
| SSH | Remote Login on, OpenSSH 10.5p1, ED25519 host key `SHA256:x7qFRbPpUePRLPpnpx8g4BE+N6Jy8UrqHbDqEAuwHYI`, key-only since 2026-12-10 |
| Own SSH key | ED25519 `SHA256:QyNF8ipQ5F/1KV69opH2QHuVVclpfNnZFGhDYZL38rM`, comment `mac-air3-dkadi`, item `id_ed25519 (Mac)` in my password manager; served by its SSH agent since 2026-12-10, with no private key file on disk |
| Tailscale | `Tailscale.app` 1.106.4, joined 2026-12-10 as my own device `dkadi-mb-air3`, 100.107.51.31, key expiry on |
| Executor CLI | `executor` 2.0.0-beta.86 at `/opt/homebrew/bin/executor`, from `npm i -g executor@beta` on Homebrew's Node |

## SSH into the M3

Before this work, Remote Login was already on and `/Users/dkadi/.ssh/authorized_keys` held two of my own keys, both commented `@dkadi2`: a security-key ECDSA key and a plain ECDSA key. `ubuntu-dev`'s key was refused: `Permission denied (publickey,password,keyboard-interactive)`.

I logged in once with the account password, entered through a private prompt, and appended the five admin keys after the two existing lines: `jedi-pc`, `mac-air3-dkadi`, `andor`, `ai-agent@ubuntu-dev` and `titus-macbook-air`. None of them was already present. The file was mode `644`; I set it to `600`. A key-only login from `ubuntu-dev` then worked.

`/etc/ssh/sshd_config.d/010-key-only.conf`, `root:wheel`, mode `644`, sets `PasswordAuthentication no`, `KbdInteractiveAuthentication no` and `PermitRootLogin no`, the same file Titus has. sshd reads it before macOS's own `100-macos.conf`, so its values win. `sshd -t` passed, and `sshd -T` reported those three settings with `PubkeyAuthentication yes`.

## Passwordless sudo

`/etc/sudoers.d/90-dkadi`, `root:wheel`, mode `440`, holds `dkadi ALL=(ALL) NOPASSWD: ALL`. I checked the file with `visudo -cf` before installing it, and `visudo -c` parsed `/private/etc/sudoers` and the new file. I kept this on a daily laptop on purpose, knowing anything running as `dkadi` can now reach root without a prompt. The password was used once more for that `sudo`, and I shredded the file that held it afterwards.

Verified from `ubuntu-dev` in fresh connections:

- `ssh dkadi@192.168.50.22` with `ai-agent@ubuntu-dev`'s key logs in with no password.
- After `sudo -k`, `sudo -n whoami` returns `root`.
- A login that offers only a password is refused: `Permission denied (publickey)`.

## Keys and agents on the M3

Before 2026-12-10 the M3 signed in to hosts with the key file `~/.ssh/id_ed25519`, the same key as the `id_ed25519 (Mac)` item: the file, the item and the `mac-air3-dkadi` admin key all have fingerprint `SHA256:QyNF8ipQ5F/1KV69opH2QHuVVclpfNnZFGhDYZL38rM`. The password manager's SSH agent runs under my own sign-in in the desktop app, and its `agent.toml` listed two of my vaults. It offered one key, `GitHub` (`SHA256:gZbGhZyIvN8X0nNjVKsBetrPF0caIC72Ao5TtTWKcG8`). The admin key items live in another vault, so the agent did not offer them, and nothing pointed `ssh` at the agent anyway.

On 2026-12-10 I moved the M3's logins to the agent:

1. I appended an `[[ssh-keys]]` entry for the single item `id_ed25519 (Mac)` to `agent.toml`, not its whole vault, which holds the other machines' keys too. `ssh-add -l` against the agent socket then listed `GitHub` and `id_ed25519 (Mac)`.
2. I appended a `Host *` block to `~/.ssh/config` whose `IdentityAgent` points at the agent's socket in the app's group container. None of the existing `Host` blocks set an agent, and `ssh -G` resolves it for any host.
3. With `-o IdentityFile=/nonexistent`, so only the agent could answer, `ssh ai-agent@192.168.50.179` from the M3 offered `GitHub`, then `id_ed25519 (Mac)`, which the server accepted, and logged in after I approved the key in the app.
4. I deleted `~/.ssh/id_ed25519` and kept `id_ed25519.pub`. A plain `ssh ai-agent@192.168.50.179` from the M3 still logged in.

The private key now exists only in my password manager. If the app is locked or not running, SSH from the M3 does not work until I unlock it.

## The M3's key on other hosts

`mac-air3-dkadi` is one of the standard admin keys, so the hosts already had it; I changed nothing. On 2026-12-10 I matched the key's text on every host that answered:

| Where | Result |
|---|---|
| All 19 Linux hosts, `dkadi`'s `authorized_keys` | Present once on each |
| Proxmox shared `/etc/pve/priv/authorized_keys` (root's file on every node links to it) | Present once |
| `docker-main` root's `authorized_keys` | Present once |
| `ubuntu-dev`, `ai-agent`'s `authorized_keys` | Present |
| Titus | Present once |
| HQ-DC01 and Jedi PC, `administrators_authorized_keys` | Present once on each |

HQ-DC02, HQ-MGT01, Andor and the Surface Pro did not answer (`No route to host`), so I could not check them.

## Git commit signing

Git on the M3 signs every commit (`commit.gpgsign true`, `gpg.format ssh`) through the password manager's SSH signing helper. Until 2026-12-10 `user.signingkey` held the `jedi-pc` key (`SHA256:pcjlugUJER60YblfoAOfzZYKHJ1pHVTeqGm7Vwquj/4`). The agent on the M3 does not offer that key, and it is not one of my GitHub signing keys, so a commit signed with it could not have shown as verified.

I use one key for GitHub on this Mac: `GitHub`, `SHA256:gZbGhZyIvN8X0nNjVKsBetrPF0caIC72Ao5TtTWKcG8`. My GitHub account already lists it both as an authentication key (`GitHub`, added 2026-06-04) and as a signing key (added 2026-07-10), so nothing changed on GitHub. On 2026-12-10 I set `user.signingkey` to that key's public line, read from the agent. In a throwaway repository a test commit carried an SSH signature after I approved it in the app, and `git verify-commit` against a one-line allowed-signers file reported `Good "git" signature`. I deleted the repository afterwards.

## Tailscale and Executor

Neither tool was installed. Homebrew 6.0.22 and Node were already there.

- I downloaded `Tailscale-latest-macos.pkg` from `pkgs.tailscale.com/stable`. `pkgutil --check-signature` reported `Developer ID Installer: Tailscale Inc. (W5364U7YZB)`, notarized by Apple, before I installed it with `installer`. The app reports 1.106.4, the same as Titus. I signed in from the app as my own device, not a tagged one. The API shows `dkadi-mb-air3`, 100.107.51.31, no tags, `keyExpiryDisabled: false`, expiring 2027-06-08. **Use Tailscale subnets** is on (`RouteAll: true`), so away from home the M3 reaches the routed LAN through the subnet routers.
- `npm i -g executor@beta` installed 2.0.0-beta.86, newer than `ubuntu-dev`'s beta.83. I ran `executor login` in my own Terminal on the M3, and the login keychain holds the session as an `Executor Tools` item for `https://api.executor.sh`. An SSH session cannot read it: there `executor whoami` reports `NotSignedIn (HTTP 401)` and `security show-keychain-info` on the login keychain fails with `User interaction is not allowed`. Executor works on the M3 from a signed-in desktop session, not over SSH: in my own Terminal, `executor whoami` reports me signed in.

The [tailnet policy](../../../Platforms/Tailscale/Configuration/policy.hujson) names the M3's address in `hosts` as `dkadi-mb-air3` and lets `tag:dev` reach it on TCP 22 only. Tailscale validated the policy and its tests before I applied it, and the live file read back identical to the repo copy. From `ubuntu-dev`, `ssh dkadi@100.107.51.31` logged in and presented the same host key as the LAN address; TCP 3773 timed out. The [Tailscale README](../../../Platforms/Tailscale/README.md) has the access model.
