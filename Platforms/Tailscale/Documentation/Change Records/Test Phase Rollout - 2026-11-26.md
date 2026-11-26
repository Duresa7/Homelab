# Test Phase Rollout

**Created:** 2026-11-26  
**Last updated:** 2026-11-26

**Date of work:** 2026-11-26

I put Tailscale SSH on three Linux hosts and tested it from Jedi PC and `ubuntu-dev`: `docker-admin` and `grey-server` as `tag:server`, `ubuntu-dev` as `tag:dev`. The tailnet already existed from my Aperture trial on 2026-11-13, so the work was a new policy, three tagged joins and the tests. OpenSSH and every SSH key stayed as they were. The design questions this settles are listed as open in the [Network and SSH Access Audit](../../../../Security/Assessments/Network%20and%20SSH%20Access%20Audit%20-%202026-11-13.md).

## Decisions

| Question | Decision |
|---|---|
| Tailnet owner | My personal Google account, so the way in does not depend on anything in the lab |
| Test client | Jedi PC, key expiry disabled |
| Test servers | `docker-admin` and `grey-server`, `tag:server` |
| `ubuntu-dev` | `tag:dev`, so it can SSH out to the servers as a separate identity from me |
| SSH users | `root` and `autogroup:nonroot`, for my devices and for `tag:dev` alike |
| SSH mode | `accept` everywhere |
| OpenSSH and keys | Unchanged on every host |
| Wazuh visibility | Wanted, not a gate |
| Subnet router, Tailnet Lock, Proxmox web UI over the tailnet | After the test |
| Jedi PC | Stays my own device, untagged, and takes no inbound SSH from `tag:dev` |

## 1. State before

Read through the Tailscale API: one user (me, Owner), MagicDNS on, two machines (`aperture`, online, and `Jedi-PC`, offline since 2026-11-15 with key expiry on), and the default policy, one grant from `*` to `*` and one `check` SSH rule from my devices to `autogroup:self`. None of the three Linux hosts had a `tailscale` binary. Their hostnames already read `grey-server`, `docker-admin` and `ubuntu-dev`, which become the MagicDNS names, and `id dkadi` on `grey-server` returned `no such user`.

## 2. Policy

I replaced the default policy with [policy.hujson](../../Configuration/policy.hujson). The validate endpoint accepted it with an empty result, and the set call returned the new file. The extra `autogroup:member` to `autogroup:self` grant keeps Jedi PC able to reach `aperture`, a path the old allow-everything grant had carried.

## 3. Jedi PC key expiry

I set `keyExpiryDisabled` on Jedi PC through the API. The device read back `keyExpiryDisabled: true`, and by then it was connected again, last seen 11:19 AM.

## 4. Auth keys

At 11:18 AM I created three auth keys through the API, one per host: single-use, pre-approved, not ephemeral, tagged `tag:server`, `tag:server` and `tag:dev`, each expiring 2026-12-03. Each key left the API encrypted to a one-time RSA key generated on `ubuntu-dev`, which decrypted it straight into a new item in my password manager. A digest comparison of each stored value against the decrypted one matched, and the one-time RSA key was shredded.

## 5. Package install

ssh-mcp refuses to pipe a download into a shell, so on `docker-admin` and `grey-server` I added Tailscale's repository by hand, the keyring from `pkgs.tailscale.com/stable/<ID>/<codename>.noarmor.gpg` and the list file beside it, then installed `tailscale` with apt. The list files read `ubuntu resolute main` on `docker-admin` and `debian trixie main` on `grey-server`. On `ubuntu-dev` I ran Tailscale's install script locally, which wrote the same `ubuntu resolute main` line. All three logs ended with exit 0, and `tailscale version` printed 1.104.7.

## 6. Join

Each key went to its host as a mode 0600 file and was shredded right after `tailscale up` read it through `--auth-key=file:`, so no key appeared in a command line.

| Host | Flags | Result |
|---|---|---|
| `docker-admin` | `--ssh --accept-dns=false --accept-routes=false` | `rc=0`, `100.100.18.67`; prefs `RunSSH: true`, `CorpDNS: false`, `RouteAll: false` |
| `grey-server` | `--ssh --accept-dns=false --accept-routes=false` | `rc=0`, `100.120.180.41`; same prefs. Afterwards `pvecm status` read `Quorate: Yes`, `pve-firewall status` read `enabled/running`, and `/etc/resolv.conf` still held its one nameserver |
| `ubuntu-dev` | `--ssh --accept-dns=true --accept-routes=false` | `rc=0`, `100.120.18.76`; `CorpDNS: true`. `resolvectl` shows `100.100.100.100` and the tailnet domain on `tailscale0`, and `getent hosts grey-server docker-admin` returned both 100.x addresses |

The API then listed `docker-admin` and `grey-server` with `tags: ["tag:server"]` and `ubuntu-dev` with `tags: ["tag:dev"]`, all three with key expiry disabled, which Tailscale sets for tagged machines. All three keys read `invalid: true`, revoked at 11:23 AM as each was used. I then deleted the three password manager items. The delete calls on the three spent keys succeeded, and the API still returns them as revoked.

## 7. Tests

From `ubuntu-dev`:

```text
$ tailscale ping -c 3 grey-server
pong from grey-server (100.120.180.41) via 192.168.70.10:41641 in 1ms
$ ssh root@grey-server 'echo "host=$(hostname) user=$(whoami) from=${SSH_CONNECTION%% *}"'
host=grey-server user=root from=100.120.18.76
$ ssh dkadi@docker-admin 'echo "host=$(hostname) user=$(whoami) from=${SSH_CONNECTION%% *}"'
host=docker-admin user=dkadi from=100.120.18.76
$ nc -z -w 4 docker-admin 80     # blocked, tag:dev has TCP 22 only
$ nc -z -w 4 docker-admin 22
Connection to docker-admin (100.100.18.67) 22 port [tcp/ssh] succeeded!
```

The path was direct over the LAN, not relayed. Both logins were Tailscale SSH, not OpenSSH: `tailscaled` on each host logged `access granted to tagged-devices` and an `audit: SSH login` line naming `node=ubuntu-dev`, and sshd's journal held no line from `100.120.18.76` in the same window.

From Jedi PC I logged in over Tailscale SSH with `ssh` and no key. I kept no capture of that session.

## Open items

- A subnet router, as a new LXC whose specs I settle before building it. It is what lets the tailnet replace the `Management Access` WireGuard server.
- Tailnet Lock, before any subnet route is advertised.
- The Proxmox web UI on `grey-server` over the tailnet, which needs a Datacenter firewall rule for `100.64.0.0/10` on TCP 8006.
- More servers. I add the Pixel and the MacBook Air M3 myself later, with key expiry on because they travel.
- Whether `aperture` stays on the tailnet.
- A Wazuh decoder for the `tailscaled` `audit: SSH login` line.
