# VS Code Tunnel Repair on ubuntu-dev and Andor-ParrotOS-PC

**Created:** 2026-11-15  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-15  
**Status:** Complete  
**Affected systems:** `ubuntu-dev` (`ai-agent`'s `code-tunnel.service`), [Andor-ParrotOS-PC](../../../../Hardware/Workstations/Andor-ParrotOS-PC.md) (`dkadi`'s `code-tunnel.service`)

On 2026-11-15 neither VS Code Remote Tunnel was reachable. On `ubuntu-dev` the service had been crash-looping since a snap refresh. On Andor-ParrotOS-PC it ran, but it could not read its token and sat waiting for a new GitHub sign-in. I pointed `ubuntu-dev`'s service at a path that survives snap refreshes, moved the token to file storage on both machines, and signed both in again. Both tunnels report `Connected`.

## Starting state

Both machines run the tunnel as a systemd user service that VS Code's `code tunnel service install` generated. The service is enabled, and lingering is on for the account, so it starts at boot without a login.

**ubuntu-dev.** `code-tunnel.service` was `activating (auto-restart)` with `NRestarts=2677`. Every start failed with:

```text
code-tunnel.service: Unable to locate executable '/snap/code/268/usr/share/code/bin/code-tunnel': No such file or directory
code-tunnel.service: Main process exited, code=exited, status=203/EXEC
```

The generated unit, `~/.vscode/cli/code-tunnel.service` (symlinked into `~/.config/systemd/user/`), pins the snap revision in `ExecStart`. Revisions 275 and 280 were installed, `current` pointed at 280, and 268 was gone.

**Andor-ParrotOS-PC.** VS Code 1.145.2 from the deb, `ExecStart` at `/usr/share/code/bin/code-tunnel`. The service was `active` with `NRestarts=0`, and `code tunnel status` read `"tunnel":"Disconnected"`. The boot log showed why:

```text
11:01:42 debug Using file keychain storage due to: keyring communication timed out after 5s
11:01:42 trace No token in keyring, getting a new one
11:01:42 To grant access to the server, please log into https://github.com/login/device and use code ...
```

LightDM auto-logs `dkadi` in, which leaves the login keyring locked, so the CLI could not reach the token it had stored there. It fell back to an empty file store and issued a new device code every 15 minutes from 11:01 AM onward.

## What changed

1. **ubuntu-dev, stable path.** `~/.config/systemd/user/code-tunnel.service.d/stable-path.conf` clears `ExecStart` and sets it to `/snap/code/current/usr/share/code/bin/code-tunnel` with the same arguments. It is a drop-in, so reinstalling the service with VS Code does not remove it. After `daemon-reload` and a restart, the service ran with `NRestarts=0` and logged `Starting tunnel with ... /snap/code/current/...`. It then logged `No token in keyring, getting a new one`, so it needed a sign-in as well.

2. **Both, file token storage.** `~/.config/systemd/user/code-tunnel.service.d/file-keychain.conf` on each machine sets `Environment=VSCODE_CLI_USE_FILE_KEYCHAIN=1`. That variable is in the CLI binary next to the message `user prefers file storage`. After a restart, both logs read `Using file keychain storage due to: user prefers file storage`.

3. **Sign-in.** At 1:55 PM Eastern I approved each machine's device code at `github.com/login/device`. Each CLI wrote `~/.vscode/cli/token.json`, mode `0600`, owned by the service account.

## Verification

- `ubuntu-dev`: at 1:56:27 PM the log read `Visual Studio Code Tunnel v1.146.0`, `Tunnel: ubuntu-dev`, `Open: https://vscode.dev/tunnel/ubuntu-dev`. `code-tunnel tunnel status` returned `ubuntu-dev Connected`, `service_installed` true. The unit was `enabled` and `active` with `NRestarts=0`, and `Linger=yes`.
- Andor-ParrotOS-PC: at 1:56:35 PM the log read `Visual Studio Code Tunnel v1.145.2`, `Tunnel: andor-pc`, `Open: https://vscode.dev/tunnel/andor-pc`. `code tunnel status` returned `"name":"andor-pc"`, `"tunnel":"Connected"`, `"service_installed":true`.

## Notes

- On `ubuntu-dev`, the snap's `/snap/bin/code tunnel status` fails with `unexpected argument '--ozone-platform' found`, because the wrapper adds an Electron flag. `/snap/code/current/usr/share/code/bin/code-tunnel tunnel status` works.
- Andor-ParrotOS-PC rebooted on 2026-11-17 at about 11:08 AM Eastern. The service logged `Using file keychain storage due to: user prefers file storage:` and `Found token in keyring`, and without a new sign-in `code tunnel status` read `"tunnel":"Connected"` with `last_connected_at` 11:08:19 AM. `ubuntu-dev` has not rebooted since the change.
