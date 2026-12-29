# Titus MacBook Air

**Created:** 2026-12-09  
**Last updated:** 2026-12-29

Titus MacBook Air is a new Mac of mine on Secure, VLAN 50, and one of my five admin devices, with the same access as Jedi PC and `ubuntu-dev`. On 2026-12-09 I set up SSH into it with the same four admin keys as every Linux host, turned off password login, gave `dkadi` passwordless sudo, and installed its own key everywhere the other admin keys go.

| Property | Value |
|---|---|
| Name | `Titus Macbook Air`; local host name `Titus-Macbook-Air` |
| Hardware | MacBook Air (`MacBookAir10,1`), Apple M1, 8 GB, 228 GiB system volume |
| OS | macOS 27.2.1 (build 26B131) |
| Account | `dkadi`, in the `admin` group; passwordless sudo through `/etc/sudoers.d/90-dkadi` since 2026-12-09 |
| Network | Secure, VLAN 50, `192.168.50.135` |
| SSH | Remote Login on, OpenSSH 10.5p1, ED25519 host key `SHA256:ginTXQsVyTEIPRsNZZe+iH+QVaCWNnaOETyg8gsXByk` |
| Own SSH key | ED25519 `SHA256:hqJWwj+GUP3bWU6V9VRPvI1uF7oYx7xEh9gjbUsBS/A`, made in my password manager as item `Titus`; labelled `titus-macbook-air` on every host |

## SSH into Titus

`/Users/dkadi/.ssh/authorized_keys`, mode `600`, holds the admin keys in the order the [Linux Host Baseline](../../../Guides/Linux-Host-Baseline.md) uses: `jedi-pc`, `mac-air3-dkadi`, `andor` and `ai-agent@ubuntu-dev`. No key file existed before, so nothing was replaced. I copied the file from `ansible-01`'s `dkadi` account, and the four fingerprints match the other hosts.

`/etc/ssh/sshd_config.d/010-key-only.conf` sets `PasswordAuthentication no`, `KbdInteractiveAuthentication no` and `PermitRootLogin no`. sshd reads it before macOS's own `100-macos.conf`, so its values win. `sshd -t` passed, and `sshd -T` reported those three settings with `PubkeyAuthentication yes`. macOS starts sshd for each connection, so no restart was needed.

Verified from `ubuntu-dev` afterwards:

- `ssh dkadi@192.168.50.135` with `ai-agent@ubuntu-dev`'s key logs in with no password.
- A login that offers only a password is refused: the server lists `publickey` as the only method left.

I used the account password once, entered through a private prompt, for the first login and for `sudo`. The temporary files that held it were deleted afterwards.

## Passwordless sudo

`/etc/sudoers.d/90-dkadi`, `root:wheel`, mode `440`, holds `dkadi ALL=(ALL) NOPASSWD: ALL`, the same rule as the Linux hosts. macOS's `/etc/sudoers` includes the directory. `visudo -c` parsed the file and the whole configuration. In a fresh session after `sudo -k`, `sudo -n whoami` returned `root`. I used the account password once more, through the private prompt, and shredded the file that held it.

## Titus as an admin device

Its public key is the `Titus` SSH key item in my password manager. It had no comment, so I added `titus-macbook-air` to the end of the line, as the other devices have. I appended it as the last line everywhere, after checking that no file already held it:

| Where | File | Result |
|---|---|---|
| All 19 Linux hosts | `/home/dkadi/.ssh/authorized_keys` | 5 lines, mode `600`, `sudo -n` returns `root` |
| All five Proxmox nodes (shared) | `/etc/pve/priv/authorized_keys` | 11 lines, root, mode `600` |
| `docker-main` | `/root/.ssh/authorized_keys` | 4 lines, root, mode `600` |
| `ubuntu-dev` | `/home/ai-agent/.ssh/authorized_keys` | 5 lines, mode `600` |
| HQ-DC01, Jedi PC, Andor | `C:\ProgramData\ssh\administrators_authorized_keys` | Appended in place; the ACL still lists only Administrators and SYSTEM |

HQ-DC02 and HQ-MGT01 were off, so they never got the key; both were destroyed on 2026-12-15.

I have not tested a login from Titus itself: its private key is in my password manager, which only the Mac can use. The first login from Titus to each host also asks to accept that host's key.

## SSH from Titus to Andor

On 2026-12-29, after [Andor moved to T3 OS](../Documentation/Change%20Records/Andor%20T3%20OS%20Install%20-%202026-12-29.md), I added `Host andor` to `~/.ssh/config`, with `192.168.50.102` and user `dkadi`, and pinned Andor's ED25519 host key in `~/.ssh/known_hosts`.

The first login was refused. The password manager's SSH agent offered only the `GitHub` key, because the `Titus` item is in another vault. I appended an `[[ssh-keys]]` entry for that one item to `agent.toml`, as I did on the [MacBook Air M3](MacBook%20Air%20M3.md#keys-and-agents-on-the-m3). `ssh-add -l` now lists `GitHub` and `Titus`, and the second one's fingerprint is the one Andor accepts. `ssh andor` on Titus then logged in.

## Still to do

- `ssh-key-automation` on `ansible-01` does not know about this key, as it does not know about `andor`.
