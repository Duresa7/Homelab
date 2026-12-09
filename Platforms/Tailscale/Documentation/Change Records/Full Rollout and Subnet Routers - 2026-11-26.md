# Full Rollout and Subnet Routers

**Created:** 2026-11-26  
**Last updated:** 2026-11-30

**Date of work:** 2026-11-26, about 11:50 AM to 12:35 PM, and the router registration and monitoring that afternoon

After the [test phase](Test%20Phase%20Rollout%20-%202026-11-26.md) the same day, I put Tailscale SSH on every running Linux server I meant to include, built two subnet routers for the gear that cannot run Tailscale, and pointed `alphasecunited.com` lookups from tailnet devices at the UniFi gateway. Tailnet Lock is not on; I decided to leave it for later.

## Decisions

| Question | Decision |
|---|---|
| Hosts that join directly | The four other Proxmox nodes, `docker-main`, `docker-blue`, `media-01`, `ansible-01`, `monitor-01`, `docker-network`, `alpha-prod-01`, `security-01`, `splunk-siem`; all `tag:server` with Tailscale SSH |
| Hosts left off | `edge-01` (internet-facing DMZ), the Windows AD servers, household and IoT networks |
| Hosts not running | `app-01` and `hermes-01` were powered off; they join when I start them |
| LXCs without `/dev/net/tun` | Pass the device through, one restart each |
| Subnet routers | Two, for redundancy: `ts-router-01` on `blue-server` and `ts-router-02` on `red-server` |
| Routes | `192.168.1.0/24` (UniFi gateway, switches, AP, DNS) and `192.168.85.2/32` (Nginx Proxy Manager) only |
| SNAT | On, the default |
| Join keys | One reusable 1-day `tag:server` key for the servers, one single-use `tag:router` key per router, all revoked afterwards |
| Clients | The Pixel and the MacBook I add myself later; Andor later |

## 1. Policy

I added `tag:router`, a grant from my devices to the two routes, router SSH for my devices and for `tag:dev`, and `autoApprovers` for both routes. The validate endpoint accepted it and the set call returned four grants, two SSH rules and the two auto-approved routes. The file is [policy.hujson](../../Configuration/policy.hujson).

## 2. Keys

The reusable server key (expiring 2026-11-27) and the router keys (expiring 2026-11-28) left the API encrypted to a one-time RSA key generated on `ubuntu-dev`, which decrypted each straight into my password manager. Digest comparisons matched. Every key was staged on its host as a mode 0600 file, read once through `--auth-key=file:` and shredded. At the end I deleted all three keys through the API, which then read them back as `invalid: true`, and deleted the three password manager items.

## 3. Servers

ssh-mcp refuses `curl | sh`, so I added Tailscale's repository by hand on each host: the Debian `trixie` list on the nodes and most guests, `bookworm` on `docker-main`, `noble` on `security-01`, and `rhel/10` through `dnf` on `splunk-siem`. Every host printed 1.104.7. The node profiles log in as root and have no `sudo`, so `privileged-command` failed there with `sudo: command not found` and I ran the same command through `run-command`.

Each host joined with `--ssh --accept-dns=false --accept-routes=false`:

| Host | Tailnet IP | Notes |
|---|---|---|
| blue-server | 100.81.62.115 | Cluster `Quorate: Yes`, `pve-firewall` running afterwards, as on every node |
| green-server | 100.101.155.105 | Joined after its unplanned reset, see below |
| purple-server | 100.117.151.107 | |
| red-server | 100.108.20.81 | |
| splunk-siem | 100.73.24.74 | Rocky 10.2 |
| alpha-prod-01 | 100.101.40.3 | |
| security-01 | 100.83.107.70 | Wazuh manager, indexer and dashboard `active` before the join |
| media-01 | 100.106.134.74 | Already had `/dev/net/tun`; no restart |
| ansible-01 | 100.86.119.77 | `ansible@` refused `ubuntu-dev`'s key, so the auth key went in with `pct push` from `blue-server`; Semaphore `active` |
| monitor-01 | 100.76.68.1 | 9 of 9 containers back after the restart |
| docker-main | 100.85.32.55 | See the GPU outage below |
| docker-network | 100.91.119.76 | 3 of 3 containers back; Executor through NPM `307`, Immich `200` |
| docker-blue | 100.74.220.49 | 9 of 9 containers back, all healthy; ssh-mcp `/health` `200` |

On the five LXCs without the device I added `/dev/net/tun` at mode 0666 (the `media-01` setting) and restarted the container over SSH to its node, because ssh-mcp refuses `reboot` and restarting `docker-blue` takes ssh-mcp down with it. `ansible-01`, `monitor-01`, `docker-network` and `docker-blue` use `dev0`; `docker-main` uses `dev7`.

From `ubuntu-dev`, `ssh root@<name>` by MagicDNS name returned `<name> root from=100.120.18.76` on all 13.

## 4. docker-main GPU outage, my error

On `docker-main` I ran `pct set 110 --dev0 path=/dev/net/tun,mode=0666` without reading the container's device lines first. `dev0` was `/dev/nvidia0`, one of the seven GPU mappings from the [GTX 1080 Ti deployment](../../../Ollama/Documentation/Change%20Records/GTX%201080%20Ti%20and%20Llama%20Deployment%20-%202026-09-04.md), and `pct set` replaced it without a warning. After the restart at 12:08 PM, `immich_server` and `immich_machine_learning` showed `Exited (128)` and 15 of 17 containers were up.

A hotplug of the corrected lines on the running container failed with `unable to hotplug dev7: failed to mknod ... /dev/net/tun: File exists`, so I shut the container down, set `dev0: /dev/nvidia0,mode=0666` and `dev7: path=/dev/net/tun,mode=0666`, and started it at 12:14 PM. Afterwards 17 of 17 containers were up, both Immich containers were `healthy` and held `/dev/nvidia0`, `nvidia-smi` listed the GTX 1080 Ti inside the container and inside `ollama`, and Tailscale had kept its node. Immich was down or without its GPU for about six minutes. The script I used for the remaining containers reads the device lines and takes the first free index.

## 5. green-server reset

At 11:50:28 AM `green-server` stopped writing to its journal mid-stream with no shutdown sequence, and it booted again at 11:51:58 AM. This was before I touched any node; the server key was created at 11:53:31 AM. The other four nodes kept their uptimes. Ahsoka Gateway and Anakin AP both reported about 30 minutes of uptime at 12:22 PM, so they restarted around the same time. `green-server` has no UPS.

On 2026-11-30 I confirmed the cause: I had accidentally pulled the power plugs of all three. The incident is [Green Server, Gateway and AP Power Loss](../../../../Security/Incidents/Galaxy/Green%20Server,%20Gateway%20and%20AP%20Power%20Loss%20-%202026-11-26.md).

Its two VMs have no automatic start, so `HQ-DC01` (VM 301, every FSMO role) and `security-01` (VM 200, the Wazuh manager) stayed off. I set `onboot: 1` on both and started them. Through the guest agent, `HQ-DC01` reported `NTDS`, `DNS`, `Netlogon`, `KDC` and `sshd` running. ssh-mcp's connections to it ended in `read ECONNRESET` for the rest of the session, which I did not investigate.

## 6. Subnet routers

| | ts-router-01 | ts-router-02 |
|---|---|---|
| CT | 103 on `blue-server` | 106 on `red-server` |
| Address | 192.168.85.3/24, Access-A VLAN 85 | 192.168.85.4/24 |
| Tailnet IP | 100.76.15.116 | 100.86.169.78 |
| Build | Debian 13 from `debian-13-standard_13.6-1`, unprivileged, 2 cores, 1 GiB, 512 MiB swap, 8 GiB on `local-lvm`, `nesting=1`, `onboot`, `dev0` `/dev/net/tun` | Same |

Both took the [Linux Host Baseline Standard](../../../../Security/Hardening/Linux-Host-Baseline-Standard.md): packages upgraded to 0 pending, `en_US.UTF-8` and `America/New_York`, `dkadi` in `sudo`, `ansible` and `ai-agent`, homes 0700, passwords piped through `chpasswd`, `authorized_keys` copied from the reference host `docker-network` (`dkadi`: jedi-pc, mac-air3-dkadi, parrot-os-mac, ssh-mcp@docker-blue, ai-agent@ubuntu-dev; `ansible`: ansible-control with the forwarding restrictions; `ai-agent`: ai-agent@ubuntu-dev), `90-ansible` parsed OK, and the two sshd drop-ins with `sshd -T` reading `permitrootlogin no`, `passwordauthentication no`, `kbdinteractiveauthentication no`, `allowagentforwarding no`, `x11forwarding no`. `sudo -l -U ai-agent` reported `not allowed`, and the template has no cloud-init. I added both to the `host-access-baseline` inventory on `ansible-01` and in this repository, and from `ansible-01`:

```text
ts-router-01: root=P root_auth=ok dkadi_groups=dkadi sudo dkadi_auth=ok
ts-router-01: root=P root_auth=ok visudo=ok rootpw_in_force=ok rootpw_accepted=ok loginpw_refused=ok
ts-router-02: root=P root_auth=ok dkadi_groups=dkadi sudo dkadi_auth=ok
ts-router-02: root=P root_auth=ok visudo=ok rootpw_in_force=ok rootpw_accepted=ok loginpw_refused=ok
```

Each router has `net.ipv4.ip_forward = 1` and `net.ipv6.conf.all.forwarding = 1` in `/etc/sysctl.d/99-tailscale.conf` and joined with `--advertise-routes=192.168.1.0/24,192.168.85.2/32 --ssh --accept-dns=false --accept-routes=false`. The API listed both routes as advertised and enabled on both, with no manual approval. `tailscale up` warned that UDP GRO forwarding on `eth0` is not optimal; I left it.

`red-server` warned during `pct create` that the sum of its thin volumes, 183 GiB, exceeds the thin pool and the 16 GiB free in the volume group. That overcommit existed before this 8 GiB disk.

## 7. UniFi policy

From `ts-router-01` the gateway UI, gateway DNS and NPM answered, but none of the switches or the AP did, while `ubuntu-dev` on Secure reached them. Access-A sits in `AlphaSec-Core`, and nothing let Core reach the Management devices in `Internal`. I created one policy:

| Name | Action | Protocol | Source | Destination |
|---|---|---|---|---|
| `Allow Tailscale routers to Management` | ALLOW | All | `AlphaSec-Core` / 192.168.85.3, 192.168.85.4 | `Internal` / 192.168.1.0/24 |

The controller returned it enabled at index 10001. After it, `ts-router-01` pinged 192.168.1.126, .179, .237 and .178.

## 8. Split DNS

I set split DNS for `alphasecunited.com` to 192.168.1.1. On `ubuntu-dev`, `resolvectl query immich.alphasecunited.com` returned `192.168.85.2 -- link: tailscale0`.

## 9. Tests

Only my own devices are granted the routes, so for each test I added a temporary grant from `tag:server` to both routes, let `docker-admin` accept routes, and removed both afterwards.

Path through the router:

```text
192.168.1.0/24 dev tailscale0
192.168.85.2 dev tailscale0
gateway UI via router: 200
Mace switch ping via router: ok
immich via NPM route: 200
routes left in table 52 after revert: 0
```

Failover, with `ts-router-01` as primary and `tailscale down` on it at 12:28:15 PM:

```text
12:28:19 gateway=000 primary=ts-router-01
12:28:25 gateway=000 primary=ts-router-01
12:28:31 gateway=000 primary=ts-router-02
12:28:34 gateway=200 primary=ts-router-02
```

Traffic was back through `ts-router-02` 19 seconds after `ts-router-01` left. I brought `ts-router-01` back up; `ts-router-02` stayed primary, because Tailscale does not fail back by itself. The live policy was then set back to the tracked file, which has no `tag:server` route grant.

## 10. ssh-key-automation and ssh-mcp

That afternoon I finished baseline steps 3 and 11 for both routers.

On `ansible-01` I added `ts-router-01` and `ts-router-02` to the `ssh-key-automation` inventory, connecting as `ansible` with `dkadi`'s key store, and to the allowlists of the six identities that reach the other guests: `ansible-control`, `jedi-pc`, `mac`, `parrot-os-mac`, `ssh-mcp` and `ubuntu-dev`. The keys were already on both routers from the baseline, so the audit for every identity changed nothing:

```text
ts-router-01               : ok=10   changed=0    unreachable=0    failed=0
ts-router-02               : ok=10   changed=0    unreachable=0    failed=0
```

For ssh-mcp I added `ts_router_01` and `ts_router_02` to [config.toml](../../../../Archive/Platforms/SSH%20MCP/Configuration/config.toml) as `dkadi` on ssh-mcp's own key. Each router's ed25519, ECDSA and RSA host keys went into `/opt/docker/ssh-mcp/known_hosts` on `docker-blue`, read from the containers' own `/etc/ssh/ssh_host_*_key.pub` through `pct exec` instead of a network scan, which brought the file from 89 to 95 lines. `dkadi` sudo asks for root's password under `rootpw`, so `ssh-mcp.env` got `SSH_MCP_TS_ROUTER_01_SUDO_PASSWORD` and `SSH_MCP_TS_ROUTER_02_SUDO_PASSWORD`, written on the host from a mode 0600 file whose digest matched the password manager's value, and the file was shredded. The install script reported `profiles: 28`, `pins: 28`, `sudo passwords: 13`; after `docker compose up -d --force-recreate` the container read `Up (healthy)`.

| Profile | `run-command` | `privileged-command` |
|---|---|---|
| `ts_router_01` | `ts-router-01 dkadi 192.168.85.3 100.76.15.116` | `root`, `ip_forward` 1 |
| `ts_router_02` | `ts-router-02 dkadi 192.168.85.4 100.86.169.78` | `root`, `ip_forward` 1 |

`grey_server` and `docker_network` answered as before the recreate.

## 11. node_exporter and Wazuh

On `ansible-01` I added both routers to `monitoring-exporters` under `node_exporter_targets` only, since neither runs Docker, and to `wazuh-agent-deployment`. The exporter validator read `12 node_exporter hosts, 9 cAdvisor hosts`. Both routers sit in `AlphaSec-Core` with `monitor-01`, and `Allow Core to Wazuh - Security-A` already covers TCP 1514 and 1515 to `security-01`, so UniFi needed nothing.

- `node-exporter.yml -l ts-router-01,ts-router-02`: `ok=15 changed=2 failed=0` on each. `prometheus-node-exporter` 1.9.0-1+b4 is `active`, and `monitor-01` fetched `/metrics` from both with HTTP 200.
- `deploy.yml` with `wazuh_agent_version=4.14.10-1`, the manager's version: `ok=22 changed=9 failed=0` on each. `agent_control -l` on `security-01` lists `024 ts-router-01` and `025 ts-router-02` `Active`, client v4.14.10, and the router's `ossec.log` reads `Connected to the server ([192.168.72.2]:1514/tcp)`.

In Prometheus the live `prometheus.yml` matched the [tracked copy](../../../Prometheus/Configuration/prometheus-config/prometheus.yml) by SHA-256. I added `192.168.85.3:9100` and `192.168.85.4:9100` to the `node` job, labelled `role: network`. `promtool check config` read `SUCCESS` on the candidate, which I wrote into place before sending `HUP`; `up` read `1` for both. [assert_targets.py](../../../Prometheus/Tests/assert_targets.py) had not been updated for `docker-admin` on 2026-11-19 and still expected the old `mcp` probe, which the `executor` probe replaced, so I fixed both along with the routers. It now fails only on `app-01`'s two targets, because that VM is off.

I then added `docker-admin`, `ts-router-01` and `ts-router-02` to the dashboard generator's inventory, `docker-admin` having been left out on 2026-11-19. The flags follow what Prometheus reports: the routers export systemd units but no apt metrics, and `docker-admin` exports containers but neither systemd nor apt. The layout check passed on 30 dashboards. The query assertion found nothing empty on the three new boards; what it did flag was `app-01`, which is off, the fleet failed-units count, which is empty because no unit has failed, and the Uptime board's retired `mcp` probe. I uploaded the five changed files and `node-ubuntu-dev.json`, whose live copy was older than the generated one, and Grafana's store listed 30 dashboards with all three new UIDs.

## Open items

Closed on 2026-11-30: I turned off **Use Tailscale subnets** on Jedi PC, and the reset was an accidental power-plug pull, recorded as an incident. Andor's client is in [Andor Client Install](Andor%20Client%20Install%20-%202026-11-30.md).


- `app-01` and `hermes-01` join when I next start them.
- ssh-mcp's `ECONNRESET` to `HQ-DC01`.
- Tailnet Lock, the Proxmox web UI over the tailnet, `aperture`, and a Wazuh decoder for Tailscale SSH logins, as listed in the test phase record.
- Whether the reusable `Executor MCP` auth key from 2026-11-19 stays. It is untagged, not pre-approved, and expires 2027-02-17.
- The Uptime dashboard still probes the retired `mcp` name; `Tools/uptime.py` in Prometheus needs the `executor` name.
