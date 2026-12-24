# Rookie

**Created:** 2026-12-24  
**Last updated:** 2026-12-24

Rookie is my MSI laptop on Secure, VLAN 50. On 2026-12-24 I put my five admin keys on it for SSH and renamed it from `AHMED-MSI-GL66`. The same day I made it an admin device with the same access as [Andor](Andor.md).

| Property | Value |
|---|---|
| Name | `Rookie`; Windows reports the NetBIOS name as `ROOKIE` |
| Hardware | MSI Pulse GL66 12UGKV |
| Processor | Intel Core i7-12700H |
| Memory | 16 GB (15.7 GB usable) |
| Graphics | Intel Iris Xe and NVIDIA GeForce RTX 3070 Laptop GPU |
| Storage | Micron 2450 NVMe (`MTFDKBA512TFK`), 477 GiB; Windows reports it healthy |
| OS | Windows 11 Pro, version 10.0.26300, in `WORKGROUP` |
| Account | `dures`, administrator |
| Network | Ethernet `192.168.50.200`, a fixed IP, and Wi-Fi `192.168.50.70`; Windows gets both over DHCP |
| Disk encryption | BitLocker on for `C:`, unlocked by the TPM with no PIN |
| Tailscale | 1.106.6, tagged `tag:rookie`, `100.99.134.15`, up only while I am signed in |
| Own SSH key | ED25519, labelled `rookie`, at `C:\Users\dures\.ssh\id_ed25519` |
| SSH | Windows OpenSSH, starts automatically, lands in `cmd.exe`; ED25519 host key `SHA256:G3PhuwSA0UKmqLhMim1HgOYaz5KZ8GXDR19E4dqXvJA` |

## SSH into Rookie

`C:\ProgramData\ssh\administrators_authorized_keys` holds `ai-agent@ubuntu-dev`, `jedi-pc`, `mac-air3-dkadi`, `andor` and `titus-macbook-air`. Its ACL lists only SYSTEM and Administrators.

`ssh dures@192.168.50.200` from `ubuntu-dev` logs in with the key and gets an elevated session. I have not tested the other four keys.

Password login is off since 2026-12-24. I added `PasswordAuthentication no` and `KbdInteractiveAuthentication no` to `C:\ProgramData\ssh\sshd_config`, above the `Match Group administrators` block. `sshd -t` passed on the new file before I applied it and restarted the service. Afterwards the key login still worked, and a login without a key was refused with `Permission denied (publickey)`, the only method left.

## Rename

`Rename-Computer` set the new name, and I restarted the laptop at 2:32 PM EST. SSH answered again 102 seconds after I sent the restart. Afterwards `$env:COMPUTERNAME` returned `ROOKIE`, the DNS host name was `Rookie`, `whoami` returned `rookie\dures`, and BitLocker protection was still on.

## Wake-on-LAN

Rookie came back from a full shutdown after a magic packet on 2026-12-24, over Ethernet with the charger connected. `ubuntu-dev` sent it to `192.168.50.255`, UDP port 9.

| Time (EST) | Event |
|---|---|
| 4:12:01 PM | `shutdown /s` started, a full shutdown that skips Fast Startup |
| 4:12:17 PM | Windows logged the operating system shutting down |
| 4:12:57 PM | First magic packet sent |
| 4:13:05 PM | Windows started, boot type `0x0`, a cold boot |
| 4:13:53 PM | Rookie answered ping |

I did not press the power button, and Windows started 8 seconds after the first packet. SMBIOS still reports wake type 6, power switch, but it reported the same value before the test, so it does not identify the source on this laptop.

- The Realtek driver has **Wake on Magic Packet** and **Shutdown Wake-On-Lan** enabled, and they were already on. I found no Wake-on-LAN setting in the BIOS (`E1583IMS.112`).
- I turned Fast Startup off after the test (`HiberbootEnabled` from 1 to 0), so **Shut down** in the Start menu does the same full shutdown. I have not tested a wake after using that button.
- Not tested: waking on battery, or from hibernate.

## Admin access

Rookie is on Secure, VLAN 50, so the `AlphaSec-Admin` policies already cover it and UniFi needed no change. I made it an SSH key and appended the public half wherever Andor's is:

- `/home/dkadi/.ssh/authorized_keys` on the five Proxmox nodes and 11 Linux guests
- Titus MacBook Air, the MacBook Air M3 and `ai-agent` on `ubuntu-dev`
- `administrators_authorized_keys` on HQ-DC01, Jedi PC and Andor

With that key, Rookie logged in to `docker-main`, `grey-server` and HQ-DC01 on their LAN addresses.

## Tailscale

Rookie has Andor's machine policies under `HKLM\SOFTWARE\Policies\Tailscale`, including `UnattendedMode` `never`. I added `tag:rookie` to the [tailnet policy](../../../Platforms/Tailscale/Configuration/policy.hujson) with Andor's access; Tailscale validated it and the live policy read back identical. Rookie joined with a single-use key.

- From Rookie, `ssh root@grey-server` and `ssh root@docker-main` logged in over the tailnet. `ubuntu-dev` and Andor on 22, and `grey-server` on 8006, were blocked.
- From `ubuntu-dev`, Rookie's ports 22, 3389 and 445 were blocked over the tailnet.

## Installed tools

I installed Node.js 26.12.1, Python 3.14.11, GitHub CLI 2.108.0 and PowerShell 7.7.1.

## Still to do

- Add the `rookie` key to `app-01` and `splunk-siem`, which were off.
- Register the `rookie` identity in `ssh-key-automation` on `ansible-01`, which does not manage `andor` or `titus-macbook-air` either.
