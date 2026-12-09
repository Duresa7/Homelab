# dkadi Passwordless Sudo and Node Accounts

**Created:** 2026-12-06  
**Last updated:** 2026-12-06

**Change date:** 2026-12-06  
**Status:** Complete on the 19 running Linux hosts. `kali-pen` was off and is open below; `hermes-01` was off and is being discontinued  
**Scope:** `/etc/sudoers.d/90-dkadi` on every running Linux guest; a new `dkadi` account on the five Proxmox nodes and `docker-main`; a new play, `host-access-baseline/playbooks/sudoers-dkadi-nopasswd.yml`. No key was removed anywhere, and `00-rootpw` stays in place

## Outcome

Every running Linux machine in Galaxy now takes a key login as `dkadi`, and `dkadi` reaches root with `sudo -n`. That covers the five Proxmox nodes, all eight LXCs and the six running Linux VMs other than `ubuntu-dev`, which already had it and is the workstation I connect from as `ai-agent`.

This reverses the 2026-08-15 model, where `dkadi`'s sudo prompt asked for root's password. ssh-mcp answered that prompt for automation from stored passwords. I am retiring ssh-mcp, and key-only SSH as `dkadi` with `NOPASSWD` replaces it. The [Linux Host Baseline Standard](../../../../Security/Hardening/Linux-Host-Baseline-Standard.md) now says so.

## State before the change

Read from `ubuntu-dev` over SSH with its own key, one connection per host spaced a few seconds apart:

- `sudo -n true` as `dkadi` was refused on `alpha-prod-01`, `ansible-01`, `app-01`, `docker-blue`, `docker-network`, `edge-01`, `monitor-01`, `security-01`, `splunk-siem`, `ts-router-01` and `ts-router-02`. It succeeded on `media-01`, `docker-admin` and `ubuntu-dev`, each of which carried `/etc/sudoers.d/90-dkadi` as `dkadi ALL=(ALL:ALL) NOPASSWD: ALL`.
- The five nodes and `docker-main` had no `dkadi` account (`id: 'dkadi': no such user`). `sudo` was installed only on `grey-server` and `docker-main`.
- With password and keyboard-interactive authentication offered and public keys withheld, every Linux host answered `Permission denied (publickey)` (`splunk-siem` also lists GSSAPI), so none accepts a password over SSH.
- `pvesh get /cluster/resources` listed 8 LXCs and 13 VMs. `kali-pen`, `hermes-01`, `HQ-DC02`, `HQ-MGT01` and `HQ-WS001` were stopped.

## 1. Passwordless sudo on the guests

The existing `sudoers-nopasswd.yml` is superseded and also grants `ai-agent`, so I left it alone and wrote [sudoers-dkadi-nopasswd.yml](../../Source/host-access-baseline/playbooks/sudoers-dkadi-nopasswd.yml). It runs one host at a time with `any_errors_fatal`, parses the sudoers configuration before and after, writes `90-dkadi` through `visudo -cf`, proves `runuser -u dkadi -- sudo -k -n id -un` returns `root`, and reconfirms `sudo -n true` for `ansible`.

A `--check` run against `app-01` reported `changed=1`, `failed=0`. The real run used `--limit 'all:!hermes-01'`:

| Hosts | Result |
|---|---|
| alpha-prod-01, ansible-01, app-01, docker-admin, docker-blue, docker-network, edge-01, media-01, monitor-01, security-01, splunk-siem, ts-router-01, ts-router-02 | `ok=6 changed=1 failed=0` each |

`media-01` and `docker-admin` show `changed` because the play's file carries a header comment theirs lacked; the grant was the same.

## 2. dkadi on the Proxmox nodes and docker-main

These six sit outside `host-access-baseline`'s inventory, which leaves the nodes to the cluster key file and `docker-main` to root login. I ran one script as root on each from `ubuntu-dev`. It installs `sudo` where missing, creates `dkadi` with `/bin/bash` and a home of `0700`, adds it to `sudo`, sets the password field to `*` so the account is key-only rather than locked, installs `/home/dkadi/.ssh/authorized_keys` (`0700`/`0600`, `dkadi:dkadi`), and writes `90-dkadi` through `visudo -cf` with `visudo -c` before and after.

The key file holds four keys, each under a comment naming the device: `jedi-pc` (Jedi PC), `mac-air3-dkadi` (MacBook Air), `parrot-os-mac` (MacBook Pro) and `ai-agent@ubuntu-dev` (ubuntu-dev). I took them from `dkadi`'s file on `docker-network`, the reference host, and left `ssh-mcp@docker-blue` out because it is being retired.

| Host | Account created | `sudo -n id -un` as dkadi |
|---|---|---|
| docker-main | uid 1001, groups `dkadi sudo` | `root` |
| grey-server | uid 1000, groups `dkadi sudo` | `root` |
| purple-server | uid 1000, groups `dkadi sudo` | `root` |
| blue-server | uid 1000, groups `dkadi sudo` | `root` |
| red-server | uid 1000, groups `dkadi sudo` | `root` |
| green-server | uid 1000, groups `dkadi sudo` | `root` |

## Verification

From `ubuntu-dev`, `ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 dkadi@<host>` then `sudo -k -n id -un` on all 19 hosts. Every login landed as `dkadi`, every `sudo -n` returned `root`, and every `authorized_keys` held `jedi-pc` and `ai-agent@ubuntu-dev`:

| Host | Keys in dkadi's file |
|---|---|
| grey, purple, blue, red, green, docker-main, ansible-01 | jedi-pc, mac-air3-dkadi, parrot-os-mac, ai-agent@ubuntu-dev |
| ts-router-01, ts-router-02, monitor-01, docker-network, docker-blue, media-01, splunk-siem, docker-admin, app-01, edge-01, security-01, alpha-prod-01 | the same four plus ssh-mcp@docker-blue |

I did not test from Jedi PC. Its key lives in my password manager's SSH agent, which a remote session on Jedi PC cannot reach. Its `jedi-pc.pub` matches the `jedi-pc` line on `app-01` by fingerprint.

## 3. One key file everywhere, MacBook Pro key retired, Andor added

Later the same day I made every `dkadi` file the same: one key per line, no label lines, in the order `jedi-pc`, `mac-air3-dkadi`, `andor`, `ai-agent@ubuntu-dev`, with `ssh-mcp@docker-blue` as a fifth line on the twelve guests that already held it. The MacBook Pro's `parrot-os-mac` key came off every file, and Andor's key, `id_ed25519 (Andor-PC)` in my password manager (`SHA256:lW1vSoaW…`, saved without a comment), went on as `andor`. The device-label comment lines from section 2 are gone.

Each file was written to `authorized_keys.new` at `0600` and moved into place. A fresh login on each of the 19 hosts then read back mode `600`, `sudo -n id -un` returning `root`, and the expected key names in order.

I also removed `parrot-os-mac` from the two root files that held it, deleting exactly one line in each: the cluster file `/etc/pve/priv/authorized_keys` (12 lines to 11) and `docker-main`'s `/root/.ssh/authorized_keys` (5 to 4). Root logins to `purple-server`, `green-server` and `docker-main` still worked afterwards. On `ansible-01` I moved `ssh-key-automation`'s `identities/parrot-os-mac.yml` to `identities/Archive/parrot-os-mac.retired-20261206.yml`.

On `ubuntu-dev` I appended Andor's key as `andor` to `ai-agent`'s `authorized_keys`, so Andor reaches the workstation the way Jedi PC does. `ssh-keygen -lf` lists `mac-air3-dkadi`, `jedi-pc`, `ansible-control`, `ssh-mcp@docker-blue` and `andor`. Andor had no known-hosts entry for `ubuntu-dev`, so its first login asks to accept the host key.

I retired ssh-mcp later the same day and removed its key from every file above: [ssh-mcp Retirement](../../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Retirement%20-%202026-12-06.md).

## Open

- `kali-pen` was off. When it runs, check whether `dkadi` exists first, since it is not in `host-access-baseline`. `hermes-01` was also off; I am discontinuing it, so it does not get this change.
- `ssh-key-automation` does not know about the new `dkadi` key files on the nodes and `docker-main`, so its audit and rotation do not cover them yet.
- I rewrote the public [Linux Host Baseline](../../../../Guides/Linux-Host-Baseline.md) guide for this model the same day. Its diagram, `Assets/Diagrams/linux-baseline.svg`, still shows the rootpw model.
- `ssh-key-automation` has no `andor` identity yet, so its audit does not cover that key.
