# Andor Full Image Backup to Jedi PC

**Created:** 2026-12-29  
**Last updated:** 2026-12-29

**Affected systems:** [Andor](../../Workstations/Andor.md) and [Jedi PC](../../Workstations/Jedi%20PC.md)

I was going to replace the operating system on Andor, and I wanted to be able to put its Windows 11 Pro install back as it was. On 2026-12-29 I cleared what I no longer needed from Andor and wrote a full image of both its drives to Jedi PC's F: drive. Later that morning I installed T3 OS over Windows: [Andor T3 OS Install](Andor%20T3%20OS%20Install%20-%202026-12-29.md).

I normally keep no backups. This one is the rollback point for the swap, and I delete it once I no longer want a way back to this install.

## Space cleared on Andor

| Removed | Size |
|---|---|
| Unreal Engine source build, `C:\ue-hitlight\src` | 140 GiB |
| Working files in `C:\ue-hitlight\tmp` | 75 GiB |
| Ubuntu 24.04 under WSL, 198 GiB of it Rust build output | 204 GiB |
| 007 First Light and Fortnite, installed on the standard local account | 106 GiB |
| Unreal Engine 5.9, `D:\Applications\UE_5.9` | 97 GiB |
| `D:\tmp`, except `lead-scripts`, `backup-andor-1228` and recent files in `claude` | about 50 GiB |
| Rust build output, `D:\cargo-target` | 44 GiB |
| Two GitHub Actions runners in `D:\runners`, with the two scheduled tasks that started them | 23 GiB |
| Epic Games Launcher | not measured |

C: went from 785 GiB used to 260 GiB, and D: from 260 GiB to 54 GiB.

Before deleting the repositories I checked their commits against GitHub. Four Unreal Engine commits existed only on Andor, so I kept them as a git bundle and patches in `C:\ue-hitlight\src-saved`. Uncommitted edits from three other checkouts are patches in `D:\tools\saved-tmp`, and three scripts are in `D:\tools\saved-scripts`.

## Backup target on Jedi PC

- Folder `F:\Andor Backup`, shared as `AndorBackup`.
- Local account `andor-backup`, in no local group, with Change on the share and Modify on the folder. Its password is in my password manager.
- I added no firewall rule. Andor already reached TCP 445 on Jedi PC, and wrote a 1 GiB test file to the share at 90 MiB/s.

## Image

I installed Veeam Agent for Microsoft Windows 13.2.0.151 on Andor, in its Free edition. The job `Andor Full Image` backs up the entire computer to `\\192.168.50.241\AndorBackup` and has no schedule. The image is not encrypted.

The job ran from 5:12 AM to 5:32 AM and finished with Success. The image is 181.58 GiB, and F: had 1,683.9 GiB free afterwards.

The recovery ISO is `F:\Andor Backup\RecoveryMedia\AndorRecovery.iso`, 1,119 MB. The first attempt to build it failed with `The specified image file did not contain a resource section`. Andor's `TEMP` is `D:\tmp`, on the ReFS Dev Drive, and DISM could not service the mounted recovery image there. With `TEMP` set to `C:\Windows\Temp` for that one command, the build succeeded in 103 seconds.

## Verification

- The restore point lists the EFI system partition, C:, the recovery partition and D:.
- I mounted the image and compared randomly sampled files on C: and D: with the live drives by SHA-256: 475 comparisons, no mismatches.
- File counts matched in every folder I counted except `C:\Windows\System32\config`, which had one more file on the running system.
- The registry hives, both user profiles' `NTUSER.DAT`, the kernel and the boot loader are in the image.
- The ISO on F: has the same SHA-256 as the one built on Andor.

## Restoring Windows

1. Write `AndorRecovery.iso` to a USB stick and boot Andor from it, with Jedi PC on.
2. Choose Bare Metal Recovery, then Network storage and Shared folder.
3. Enter `\\192.168.50.241\AndorBackup` and sign in as `JEDI-PC\andor-backup`.
4. Pick the restore point and restore the entire computer.

## Open items

- I have not booted the recovery ISO or tested a restore. A [Veeam forum report](https://forums.veeam.com/viewtopic.php?f=33&t=103859&start=0) describes recovery media built on Windows 11 25H2 failing to sign in to a shared folder.
- The image is the only copy, on one hard drive.
- About 133 GiB of OneDrive files were online-only on Andor, so the image holds their placeholders and not their contents.
- The two runners may still be registered on GitHub, and an organization admin has to remove them.
- In the imaged Windows install, `UE_ROOT` still points to the deleted `D:\Applications\UE_5.9`.
