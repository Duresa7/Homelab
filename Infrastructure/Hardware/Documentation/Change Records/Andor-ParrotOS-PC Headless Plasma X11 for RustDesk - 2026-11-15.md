# Andor-ParrotOS-PC Headless Plasma X11 for RustDesk

**Created:** 2026-11-15  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-15  
**Status:** Complete; the emulated monitor was replaced by a dummy HDMI plug on 2026-11-17  
**Affected systems:** [Andor-ParrotOS-PC](../../Workstations/Andor-ParrotOS-PC.md): LightDM, the seat0 X server, `dkadi`'s saved session

On 2026-11-15 I took the monitor off Andor-ParrotOS-PC, and RustDesk stopped working because it had no screen to capture. I switched the autologin session from Plasma Wayland to Plasma X11 and had the RTX 3070 report a 1920x1080 monitor from a generated EDID. The desktop now runs at 1920x1080 with nothing plugged in, and RustDesk's server runs inside that X11 session.

## Starting state

- LightDM auto-logs `dkadi` in. `/etc/lightdm/lightdm.conf` set only `autologin-user=dkadi`, and the saved session was `plasma` (Wayland) in both `/var/lib/AccountsService/users/dkadi` (`XSession=plasma`) and `~/.dmrc` (`Session=plasma`).
- `loginctl` showed the seat0 session as `Type=wayland`, `Desktop=plasma`.
- Every DRM connector on both GPUs read `disconnected`: `card0-DP-1`, `card0-HDMI-A-1` (the Ryzen iGPU) and `card1-DP-2`, `DP-3`, `DP-4`, `HDMI-A-2` (the RTX 3070).
- RustDesk 1.5.0 was installed, `rustdesk.service` was `active`, and `direct-server = 'Y'` was set.
- Plasma X11 was already installed: `/usr/share/xsessions/plasmax11.desktop` and `/usr/bin/startplasma-x11`.
- `xorg-headless.service` runs a separate Xorg on `:5` from `/etc/X11/xorg-headless.conf` (RTX 3070, `UseDisplayDevice None`, virtual 1920x1080) for unattended Unity runs. I left it alone, and none of the changes below are read by it.

On Wayland, RustDesk can only capture an output that KWin is driving, and screen sharing needs a portal approval clicked on the machine itself. With no monitor, neither works.

## What changed

1. **Session.** I added two lines under `autologin-user=dkadi` in `/etc/lightdm/lightdm.conf`: `autologin-session=plasmax11` and `user-session=plasmax11`. In `/var/lib/AccountsService/users/dkadi`, `XSession=plasma` became `XSession=plasmax11`. In `~/.dmrc`, `Session=plasma` became `Session=plasmax11`, and the file kept `dkadi:dkadi 0644`.

   After a LightDM restart, `loginctl` showed the seat0 session as `Type=x11`, `Desktop=plasmax11`, with `kwin_x11` and `plasmashell` running. With no output connected, the NVIDIA X driver gave the screen 640x480, and `xrandr --listmonitors` read `Monitors: 0`.

2. **A first attempt that did not work.** `xrandr --fb 1920x1080` plus `xrandr --setmonitor VIRTUAL-1 1920/508x1080/286+0+0 none` gave a 1920x1080 framebuffer and one RandR monitor, and I made that a LightDM `display-setup-script`. Application windows drew, but the desktop stayed black with no wallpaper or panel, and `plasmashell` reported `screenCount` `0`. Plasma does not count a RandR monitor that has no output behind it. I removed the script and its `lightdm.conf` line once step 3 worked.

3. **Emulated monitor.** I generated a 128-byte EDID 1.3 block with manufacturer `LNX`, name `Virtual 1080p`, a 527x296 mm image size and one detailed timing, 1920x1080 at 60 Hz with a 148.5 MHz pixel clock (CEA-861 timing). Its checksum byte is `0x5f`. It is at `/etc/X11/edid-1920x1080.bin`, `0644 root:root`, MD5 `f8c9e3397b17e924049a9997a4c9c6f5`.

   `/etc/X11/xorg-seat0-virtual.conf`:

   ```text
   Section "Device"
       Identifier "nvidia"
       Driver "nvidia"
       BusID "PCI:1:0:0"
       Option "AllowEmptyInitialConfiguration" "true"
       Option "ConnectedMonitor" "DFP-0"
       Option "CustomEDID" "DFP-0:/etc/X11/edid-1920x1080.bin"
       Option "MetaModes" "DFP-0: 1920x1080"
   EndSection
   Section "Screen"
       Identifier "nvidia"
       Device "nvidia"
       DefaultDepth 24
   EndSection
   Section "ServerLayout"
       Identifier "seat0"
       Screen "nvidia"
   EndSection
   ```

   LightDM passes it only to the seat0 server through `xserver-config=xorg-seat0-virtual.conf` in `lightdm.conf`. A file in `xorg.conf.d` would also be read by the `:5` server. The `[Seat:*]` section now reads:

   ```text
   autologin-user=dkadi
   autologin-session=plasmax11
   user-session=plasmax11
   xserver-config=xorg-seat0-virtual.conf
   ```

The first restart after adding the display script left the session at `startkde: Could not start Plasma session.` `~/.xsession-errors` showed the cause: `Transaction for plasma-workspace-x11.target/start is destructive (graphical-session.target has 'stop' job queued ...)`. I had restarted LightDM while the previous session's `graphical-session.target` was still stopping. A second restart, after the target read `inactive`, came up normally. On the last restart, my detached stop-wait-start helper exited when the session ended and left LightDM stopped. I started it directly at 11:52 AM Eastern.

## Verification

At 11:52 AM Eastern, after the final LightDM start:

- The seat0 X server ran as `Xorg :0 -config xorg-seat0-virtual.conf -seat seat0`. `/var/log/Xorg.0.log` read `Using ConnectedMonitor string "DFP-0".`, `LNX Virtual 1080p (DFP-0): connected` and `Setting mode "DFP-0:1920x1080"`.
- `xrandr` read `HDMI-0 connected primary 1920x1080+0+0 ... 527mm x 296mm`, and `xrandr --listmonitors` read `0: +*HDMI-0 1920/527x1080/296+0+0  HDMI-0`.
- `plasmashell`'s `evaluateScript` returned `screenCount` `1`. `kwin_x11` was running, and no `xmessage` error was present.
- A root-window capture of `:0` at 1920x1080 showed the Plasma panel, the wallpaper and the Deskflow client window connected to `192.168.50.241`.
- `rustdesk --server` was running as `dkadi` in the new session, and `rustdesk`, `lightdm` and `xorg-headless` were all `active`.

I did not open a RustDesk connection from another machine. The server is running in an X11 session that has a 1920x1080 output, which is what was missing.

## Dummy plug, 2026-11-17

On 2026-11-17 I fitted a UGREEN dummy HDMI plug to the RTX 3070's HDMI port and rebooted. `ConnectedMonitor` hid it from X, so the desktop still ran on the emulated DFP-0. After I wrote `detect` to each connector's sysfs `status`, `card1-HDMI-A-2` read `connected` with a 256-byte EDID. Its mode list starts at 1920x1080 and goes up to 3840x2160.

I deleted the `xserver-config=xorg-seat0-virtual.conf` line from `lightdm.conf`, stopped LightDM, waited for `graphical-session.target` to read `inactive`, and started LightDM again. The seat0 server came up as `Xorg :0 -seat seat0` with no `-config`. `/var/log/Xorg.0.log` read `UGREEN (DFP-0): connected` and `Setting mode "HDMI-1-0: nvidia-auto-select @1920x1080 +0+0 ..."`. `xrandr` read `HDMI-1-0 connected primary 1920x1080+0+0`, `plasmashell` returned `screenCount` `1`, and `rustdesk --server` was running in the new session. I then deleted `/etc/X11/xorg-seat0-virtual.conf` and `/etc/X11/edid-1920x1080.bin`. Their contents are in this record.

The Plasma X11 autologin from step 1 stays, because X11 needs no on-screen approval for RustDesk to capture.

## Open

- Autologin does not unlock the login keyring, so every session start shows `The login keyring did not get unlocked when you logged into your computer.` This was true before the change too. Over RustDesk I can type the password or cancel.
