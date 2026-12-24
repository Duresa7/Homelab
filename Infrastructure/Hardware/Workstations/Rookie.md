# Rookie

**Created:** 2026-12-24  
**Last updated:** 2026-12-24

Rookie is my MSI laptop on Secure, VLAN 50. On 2026-12-24 I put my five admin keys on it for SSH and renamed it from `AHMED-MSI-GL66`. I connect to it from my admin devices; it is not one of them, and its own key is on no other host.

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
| SSH | Windows OpenSSH, starts automatically, lands in `cmd.exe`; ED25519 host key `SHA256:G3PhuwSA0UKmqLhMim1HgOYaz5KZ8GXDR19E4dqXvJA` |

## SSH into Rookie

`C:\ProgramData\ssh\administrators_authorized_keys` holds `ai-agent@ubuntu-dev`, `jedi-pc`, `mac-air3-dkadi`, `andor` and `titus-macbook-air`. Its ACL lists only SYSTEM and Administrators.

`ssh dures@192.168.50.200` from `ubuntu-dev` logs in with the key and gets an elevated session. I have not tested the other four keys.

Password login is off since 2026-12-24. I added `PasswordAuthentication no` and `KbdInteractiveAuthentication no` to `C:\ProgramData\ssh\sshd_config`, above the `Match Group administrators` block. `sshd -t` passed on the new file before I applied it and restarted the service. Afterwards the key login still worked, and a login without a key was refused with `Permission denied (publickey)`, the only method left.

## Rename

`Rename-Computer` set the new name, and I restarted the laptop at 2:32 PM EST. SSH answered again 102 seconds after I sent the restart. Afterwards `$env:COMPUTERNAME` returned `ROOKIE`, the DNS host name was `Rookie`, `whoami` returned `rookie\dures`, and BitLocker protection was still on.
