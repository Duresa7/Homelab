# Andor T3 OS Install

**Created:** 2026-12-29  
**Last updated:** 2026-12-29

**Affected systems:** [Andor](../../Workstations/Andor.md) and [Jedi PC](../../Workstations/Jedi%20PC.md)

On 2026-12-29 I replaced Windows 11 Pro on Andor with [T3 OS](https://github.com/pingdotgg/t3os) 0.0.8, an alpha release built on Ubuntu 26.04 Server with Claude Code, Codex and T3 Code installed. It is on the Samsung SSD 980 1TB. The way back to Windows is the [full image on Jedi PC](Andor%20Full%20Image%20Backup%20to%20Jedi%20PC%20-%202026-12-29.md).

## Installer

T3 OS erases a disk only when it is the single internal one, and Andor has two NVMe drives. I built the installer on `ubuntu-dev` from the 0.0.8 release with these changes:

- It runs only on Andor, which it recognizes by a hash of the Ethernet adapter's address, and installs only on the one `Samsung SSD 980 1TB`.
- The default menu entry starts by itself and continues only if Windows is on that disk, so a second start from the stick stops.
- When the install stops, or after 25 minutes, it opens a root SSH login for the installed keys.
- After the install it sets the Ubuntu boot entry as the next one to start.

Build settings: user `dkadi`, host name `andor`, time zone America/New_York, install ping off, no Tailscale key.

The image is on my Ventoy 1.1.16 USB stick as `T3OS-Andor/t3os-andor.iso`, SHA-256 `4073ea3b54d3809363b370c0527f35c590a1fb982685b9409910e4e4595aa369`. `ventoy/ventoy.json` on the stick starts it after 10 seconds.

## Test in a virtual machine

I ran the same image on `ubuntu-dev` in QEMU, from a Ventoy 1.1.16 disk image, with a stand-in for each drive.

| Test | Result |
|---|---|
| Install over a disk with Windows partitions, no key presses | Installed, then restarted into T3 OS twice with the stick attached |
| Second drive | Same SHA-256 before and after |
| Different network adapter | Stopped with `NOT-ANDOR`, disk unchanged, SSH login worked |
| Samsung without Windows | Stopped with `NO-WINDOWS`, SSH login worked |

## Install

1. I copied `dures`'s SSH files, the OpenSSH host keys, `administrators_authorized_keys` and `sshd_config` to `F:\Andor SSH Keys` on Jedi PC. All 13 files matched by SHA-256. Only `Jedi-PC\dures`, Administrators and SYSTEM have access to the folder.
2. With `bcdedit` I added a firmware entry for the stick's `\EFI\BOOT\BOOTX64.EFI` and set it as the one-time `bootsequence`.
3. I restarted Andor at 8:40 AM. T3 OS had finished its first setup by 8:50 AM.
4. I put Andor's own key pair, `known_hosts`, `allowed_signers` and ED25519 host key back, and added `mac-air3-dkadi`, `titus-macbook-air` and `rookie` to `authorized_keys` beside `ai-agent@ubuntu-dev` and `jedi-pc`.
5. In Jedi PC's SSH config I changed the user of `Host andor` from `dures` to `dkadi`.

## Verification

- Andor answers at `192.168.50.102`, the same address, from DHCP on `eno1` at 2.5 Gbps.
- `ssh dkadi@192.168.50.102` from `ubuntu-dev` passed strict host key checking against the entry pinned under Windows, `SHA256:t0Jn4fwGcRWoW4pPhKrip1uyZyiHx5KbJtomxe/UNLY`.
- `ssh andor` from Jedi PC logged in as `dkadi` at 9:02 AM, with no host key warning.
- From Andor, its own key logged in to `grey-server`, `purple-server` and `ubuntu-dev`.
- `systemctl is-system-running` reports `running` for the system and for `dkadi`, with no failed units.
- The Crucial drive still has its ReFS partition.
- Versions: kernel 7.3.0-23, Claude Code 2.1.358, Codex 0.180.0, T3 Code 0.1.18.

## NVIDIA driver

The RTX 3070 was the only device without its proper driver; it ran on `nouveau`. The Wi-Fi, Ethernet, audio and AMD graphics devices already had theirs. I installed Ubuntu's packages, as the T3 OS README describes:

```sh
sudo apt-get install -y linux-modules-nvidia-620-open-generic linux-modules-nvidia-620-open-generic-hwe-26.04-edge nvidia-driver-620-open
```

It added 28 packages and removed none. The modules are there for both installed kernels, 7.3.0-23 and 7.0.0-56. After a restart at 9:08 AM, `nvidia-smi` lists the RTX 3070 with driver 620.85.02 and 8192 MiB, `lspci` shows `nvidia` in use, `nouveau` is not loaded, and no unit failed.

## Tailscale

T3 OS installs the Tailscale client, 1.106.6, and leaves it signed out. I joined it with a single-use, pre-approved `tag:andor` key that expired after 15 minutes:

```sh
sudo tailscale up --advertise-tags=tag:andor --hostname=andor --accept-routes=false --accept-dns=true --operator=dkadi
```

Then I deleted the Windows entry from the tailnet and gave the new one its name, `andor`, and its address, `100.91.148.97`. `tailscaled` starts at boot, so Andor stays on the tailnet with nobody signed in. I left Tailscale SSH off, so SSH over the tailnet uses OpenSSH and the same keys as the LAN.

`tailscale serve --bg http://127.0.0.1:3773` publishes T3 Code at `https://andor.<REDACTED_TAILNET>.ts.net` inside the tailnet, as on Windows.

| From | To | Result |
|---|---|---|
| ubuntu-dev | Andor 443 and 3773 | HTTP 200, certificate valid |
| ubuntu-dev | Andor 22 | Blocked until the policy change below |
| Andor | `root@grey-server`, `root@docker-main`, `root@ts-router-01` | Logged in |
| Andor | ubuntu-dev 22 | Blocked, as the policy says |

I have not restarted Andor since joining it.

Later that morning I added two grants to [policy.hujson](../../../../Platforms/Tailscale/Configuration/policy.hujson), so Andor works over the tailnet from ubuntu-dev and Titus as it does from Jedi PC:

- `tag:titus` to `tag:andor` on TCP 3773 and 443
- `tag:dev` and `tag:titus` to `tag:andor` on TCP 22, Andor's own key-only OpenSSH

The live policy matched the tracked file before the change. Tailscale validated the new version, and rejected a copy with one test reversed. Afterwards ubuntu-dev and Titus both reached ports 22, 443 and 3773 on `100.91.148.97`, and 5999 stayed blocked. Rookie still has no access to Andor.

`ssh andor-ts` uses the tailnet name from ubuntu-dev, Titus and Jedi PC. All three have Andor's host key pinned under it.

## T3 Code links

The new install is a separate environment to T3 Code, so the links to the Windows one were dead. I moved Andor from the stable to the nightly channel, 0.1.19-nightly.20261229.6978, because my other machines run nightly, and removed the dead link from ubuntu-dev, Jedi PC and Titus. Then I linked these with full access, like the links they replace, and each one reported `reachable`:

- ubuntu-dev and Jedi PC to Andor, over the tailnet
- Andor to ubuntu-dev and Jedi PC, through T3 Connect
- Andor to Titus and Titus to Andor, over the tailnet

I signed Andor in to T3 Connect and restarted T3 Code, which set up its address. My DNS servers still held the answer from before the address existed, so it did not resolve at home at first. By 10:01 AM the address answered HTTP 200 from Jedi PC, ubuntu-dev and Titus, after I cleared the DNS cache on Titus.

Jedi PC's T3 Code app connects to Andor over the LAN, with Tailscale, SSH and T3 Connect on standby.

I turned on the two Labs settings that Jedi PC has and that belong to the machine, `threadGroupsEnabled` and `workflowsEnabled`, in `~/.t3/userdata/settings.json`, and restarted T3 Code.

At 10:15 AM I matched the rest of Andor's T3 Code settings to ubuntu-dev's: device support, automatic provider updates, storage cleanup, branch names, commit style, pull request merges and the provider list. T3 Code answered HTTP 200 after the restart. Two things differ on purpose:

- `keepAwakeWhileAgentsWork` stays off, as T3 OS set it.
- The project settings and the wake and shutdown scripts belong to ubuntu-dev's own projects, so I left them out.

I copied T3 Code's Antigravity runtime 1.6.5 and the to-do tool from ubuntu-dev, with matching checksums, and added the to-do tool and Executor as agent tools. I then signed in to the three Antigravity accounts, and T3 Code lists each one as ready. New projects go in `~/Documents/code-projects/`.

The to-do list did not reach Andor at first: T3 Code refused to write to `~/.t3/scratch` because no project covered it. I registered that folder as `No project`, as on ubuntu-dev, and the list arrived at 10:19 AM.

## Check against the T3 OS setup guide

I compared Andor with the [T3 OS setup playbook](https://github.com/pingdotgg/t3os/blob/main/setup/PLAYBOOK.md). 0.0.8 is still the newest release. Two steps were missing:

- **Agent desktop.** I ran `stick/desktop.sh andor` from the official 0.0.8 files. It set a viewing password and added the `desktop` tool to Claude Code and Codex. Each of them then opened its own private screen in a test. The shared screen is at `vnc://andor:5999`, on the tailnet only, and ubuntu-dev is blocked from it, as the policy says.
- **Git identity.** I set the same commit name and email as on ubuntu-dev.

`t3os-doctor` now reports no failures. Its one warning, `sandbox.harness`, is normal according to the T3 OS README.

## Open items

- Jedi PC's T3 Code app still needs the Tailscale HTTPS route to Andor, and still lists the Windows install as a second `Andor`, switched off.
- Rookie still needs the user name `dkadi` for Andor, and its T3 Code link still points to the Windows install.
- The T3 Code chats from Windows were not restored. They are in the image as of 5:12 AM.
- `windows_exporter` went with Windows, so the Prometheus target `192.168.50.102:9182` is down.
- Linux does not mount ReFS, so the Crucial drive is unused until I reformat it.
- Andor is not signed in to GitHub with `gh`.
- `ventoy/ventoy.json` still makes the USB stick start the Andor installer by itself.
