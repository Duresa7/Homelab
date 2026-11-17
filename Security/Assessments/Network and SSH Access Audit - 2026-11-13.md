# Network and SSH Access Audit

**Created:** 2026-11-13  
**Last updated:** 2026-11-17

**Assessment date:** 2026-11-13  
**Type:** Read-only. Nothing was changed.
**Follow-up:** Pass 3 of the trust zone redesign acted on the SSH findings on 2026-11-17:

- ssh-mcp has its own key.
- Every human key is restricted to the admin network and the VPN.
- `ansible`'s file on `ansible-01`, the root keys on `docker-blue` and `edge-01`, and the leftover sshd backup on `ubuntu-dev` are cleaned up.
- Forwarding is off on the baseline guests.
- `ubuntu-dev`'s `dkadi` account was kept, because it is in use.

This assessment still describes the state on 2026-11-13. See [Pass 3](../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md).

## Scope and result

I audited every way into the lab before deciding whether Tailscale replaces any of it. I read the SSH daemon and every `authorized_keys` store on each host that was running, the UniFi VPN servers and the policies that name them, port forwards and gateway settings, the Galaxy Datacenter firewall, and the Cloudflare Tunnel connector. The host reads went through ssh-mcp, the network reads through the UniFi MCP, and the tunnel's state came from `cloudflared`'s own metrics on `edge-01`. I did not re-read the Cloudflare account through its API in this pass.

The result in one paragraph: Tailscale can replace one access path outright, the UniFi `Management Access` WireGuard server. Ten UniFi policies, two Proxmox firewall rules, a Windows firewall scope and the main reason for the dynamic DNS name go with it. It does not replace public ingress, game ingress, internal HTTPS, the agent SSH path, or OpenSSH on any host. Tailscale SSH can run beside OpenSSH on all 22 Linux machines I hold profiles for. The four Windows machines keep OpenSSH only.

## Aperture is not the SSH product

Tailscale's [Aperture](https://tailscale.com/docs/aperture) is an AI gateway. Its documentation calls it "a centralized AI gateway that secures, monitors, and routes LLM requests," proxying clients to providers such as OpenAI, Anthropic and Google and authenticating users by tailnet identity instead of shared API keys. The page has no SSH feature.

The SSH product is [Tailscale SSH](https://tailscale.com/docs/features/tailscale-ssh). What its documentation says, and what it means here:

| Documented behaviour | Effect in this lab |
|---|---|
| The server runs on Linux and the open-source macOS `tailscaled` build only; Windows is a client, not a server | The 22 Linux profiles can use it. HQ-DC01, HQ-DC02, HQ-MGT01 and ObiPC cannot. |
| It runs alongside OpenSSH, takes port 22 only for traffic to the Tailscale address, and does not modify `sshd_config` or `authorized_keys` | OpenSSH keeps serving the LAN. ssh-mcp, Ansible and Proxmox node-to-node SSH are untouched. |
| No SSH keys: the tailnet policy decides who logs in as which user; `check` mode forces re-authentication every `checkPeriod` (default 12 hours) | Human keys could come off the hosts that get it, except a break-glass key. |
| Devices behind a subnet router that do not run Tailscale cannot use Tailscale SSH | Every host that should take Tailscale SSH needs its own client. |
| Session recording through `tsrecorder` is "no longer offered"; support for existing users ends August 2027; the page points to Tailscale PAM | No session recording to plan on. |

Aperture does have a fit here, just not for SSH: CLI Proxy API on `docker-main` already proxies LLM requests for six clients behind one internal name. Whether Aperture can stand in for it, given that CLI Proxy API brokers CLI subscription sign-ins rather than provider API keys, is a separate question I have not tested.

## Access paths on 2026-11-13

| Path | Carried by | Read today | Tailscale effect |
|---|---|---|---|
| Remote access | UniFi `Management Access` WireGuard server, `10.6.0.1/24`, UDP 51822 on the WAN, endpoint `unifi-ddns.duresakadi.com` | Enabled; the other three remote-user servers (FamilyVPN 51821, Game-Access 51823, Temp 51824) disabled | **Replaced** |
| Public web | Cloudflare Tunnel `edge-01` to Caddy to Traefik on `app-01` | `cloudflared` 2026.10.7 active, 4 HA connections | Stays |
| Public games | Playit for Minecraft and TeamSpeak | From records | Stays |
| Internal HTTPS | Nginx Proxy Manager on `192.168.85.2`, UniFi local DNS | From records | Stays; remote devices need split DNS |
| Remote control | MeshCentral (pilot) and RustDesk `hbbs`/`hbbr` on `docker-blue`, TCP 21115-21119 | RustDesk listeners present on `docker-blue`; `meshagent` and `rustdesk` running on `ubuntu-dev` | Stays for now |
| Agent SSH | ssh-mcp on `docker-blue`, 26 profiles by LAN address with pinned host keys | `list-connections` returned 26 | Stays on OpenSSH |
| Admin devices on the LAN | MAC and IP allowlists in UniFi and the Proxmox `pve_admins` set | Read below | Can shrink later |

The gateway forwards no ports (0 port forwards), UPnP and NAT-PMP are off, and `192.168.1.1:22` refused a connection from `ubuntu-dev`. No host I read carries a NetBird, Tailscale or ZeroTier binary, unit or interface after the [NetBird retirement](../../Archive/Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md).

## SSH fleet state

Read with `sshd -T`, `ssh-keygen -lf` on every `authorized_keys`, and `ls /dev/net/tun`. Every Linux host reports password and keyboard-interactive authentication off, public keys on, port 22 on all addresses, `MaxAuthTries 6`, and `X11Forwarding`, `AllowTcpForwarding` and `AllowAgentForwarding` all `yes`. None has a `Match` block, `TrustedUserCAKeys`, fail2ban or an active ufw.

| Host | OS, type | Root login | `AllowUsers` | Keys per account | `/dev/net/tun` |
|---|---|---|---|---|---|
| `grey`, `purple`, `blue`, `red`, `green` | PVE 9.2.26, node | `prohibit-password` | none | root 12 (shared cluster file) | host |
| `ubuntu-dev` | Ubuntu 26.04.1, VM | no | `ai-agent dkadi` | ai-agent 5, dkadi 5 | yes |
| `alpha-prod-01` | Debian 13, VM | no | none | dkadi 5, ansible 1, ai-agent 1 | yes |
| `e2b-01` | Ubuntu 26.04.1, VM | no | none | dkadi 5, ansible 1, ai-agent 1 | yes |
| `edge-01` | Debian 13, VM | no | none | root 2 (login off), dkadi 5, ansible 1, ai-agent 1 | yes |
| `security-01` | Ubuntu 24.04.5, VM | no | none | dkadi 5, ansible 1, ai-agent 1 | yes |
| `splunk-siem` | Rocky 10.2, VM | no | none | dkadi 5, ansible 1, ai-agent 1 | yes |
| `ansible-01` | Debian 13, LXC | no | none | dkadi 5, ansible 4, ai-agent 1 | no |
| `docker-blue` | Debian 13, LXC | no | none | root 3 (login off), dkadi 5, ansible 1, ai-agent 1 | no |
| `docker-main` | Debian 12, LXC | `prohibit-password` | none | root 5, ansible 1 | no |
| `docker-network` | Debian 13, LXC | no | none | dkadi 5, ansible 1, ai-agent 1 | no |
| `media-01` | Debian 13, LXC | no | `dkadi ansible ai-agent` | dkadi 5, ansible 1, ai-agent 1 | yes |
| `monitor-01` | Debian 13, LXC | no | none | dkadi 5, ansible 1, ai-agent 1 | no |
| Andor-ParrotOS-PC | Parrot 7.4, desktop | no | none | dkadi 4 | not read |
| HQ-DC01 | Windows Server 2025 | `Administrator` | `AllowGroups administrators "openssh users"` | administrators 4 | n/a |

The six human and automation identities are `jedi-pc`, `mac-air3-dkadi`, `parrot-os-mac` (the MacBook Pro's key, under its old name), `andor-parrotos-pc`, `ansible-control` and `ai-agent@ubuntu-dev`. The Proxmox file also holds the five nodes' own RSA keys and `galaxy-pxe-join`. Every `ansible` account holds `ansible-control` with its `from=` prefix; `ansible-01`'s also holds three more keys (finding 2).

Not read because they were off or unreachable: ObiPC, the MacBook Pro, the Surface Pro, `app-01`, `hermes-01`, `kali-pen`, HQ-DC02, HQ-MGT01 and HQ-WS001.

## Findings

These stand on their own, with or without Tailscale.

1. **One automation key is root across most of the lab.** `ai-agent@ubuntu-dev` lands as root on the five nodes and `docker-main`, as `ansible` with `NOPASSWD` on `ansible-01`, as `dkadi` with `NOPASSWD` on `media-01`, as `ai-agent` with `NOPASSWD` on `ubuntu-dev`, and as `Administrator` on HQ-DC01. `jedi-pc` and `mac-air3-dkadi` reach every one of the same places. The [baseline's accepted risks](../Hardening/Linux-Host-Baseline-Standard.md) cover part of this; Tailscale SSH does not change it, because this path stays on OpenSSH.
2. **`ansible-01`'s `ansible` account holds three keys with no restriction.** Beside `ansible-control` (with `from=`) it carries `mac-air3-dkadi`, `jedi-pc` and `ai-agent@ubuntu-dev` with no prefix. That account has `NOPASSWD` sudo and holds the controller key, so each of those keys is root on `ansible-01` and, through the controller key, on every host Ansible manages. Baseline step 5 says this file holds one restricted key.
3. **`ubuntu-dev` no longer matches its single-account exception.** The baseline says it runs only `ai-agent`. `dkadi` exists with a home and a shell, is in `AllowUsers`, and holds five keys. Both accounts hold `ansible-control` without the `from=` prefix.
4. **A pre-edit copy is still on `ubuntu-dev`:** `/etc/ssh/sshd_config.d/99-hardening.conf.bak-2026-10-20`. The backup rule moves it to `Backups/`, redacted, and deletes it from the host.
5. **Unused root keys.** `docker-blue` root holds 3 keys and `edge-01` root holds 2, while both refuse root login. They do nothing today and become live the day root login is turned back on.
6. **Forwarding is on everywhere.** Agent forwarding lets a compromised host use the connecting workstation's keys for the life of the session. `AllowAgentForwarding no` and `X11Forwarding no` belong in the baseline drop-in unless a host needs them.
7. **Four Vpn policies take the whole zone as source.** `Allow VPN to AlphSec-Mgmt`, `Allow VPN to AlphSec-Servers`, `Allow VPN to AlphaSec-Access` and `Allow VPN to AlphaSec-Security` match any VPN server network, not `Management Access`. Enabling FamilyVPN or Game-Access would hand either one the same reach. The other four allow policies name `Management Access`.
8. **One Proxmox rule does nothing.** `IN ACCEPT -source 10.6.0.0/24 -dest 192.168.80.0/24` sits in the host rule group, and no node has an address on `192.168.80.0/24`. No guest firewall file exists to use it.
9. **HQ-DC01 accepts SSH from anywhere at the host.** `OpenSSH SSH Server (sshd)` has remote address `Any`; only UniFi scopes it. Its RDP rules list `10.6.0.0/24` beside the admin networks.
10. **The tunnel serves errors.** `cloudflared` counted 2,141 errors in 4,325 requests since its last start. Both tunnel origins are on `app-01`, which has been stopped since 2026-10-09.
11. **OpenVPN is installed and unused on `ubuntu-dev`.** `/etc/openvpn/client` and `/etc/openvpn/server` are empty, the umbrella unit is `active (exited)`, and no instance runs.
12. **Stale names.** The Proxmox set `pve_ssh_manager` and the UniFi policy `Allow docker-blue SSH Manager to Proxmox` still name SSH Manager, which ssh-mcp replaced on 2026-10-31. `pve_admins` still labels `192.168.10.176` "Parrot OS-Mac". [Access Paths](../../Architecture/Access-Paths.md) and the [Cloudflare README](../../Infrastructure/Network/Cloudflare/README.md) still give `cloudflared` 2026.8.3 and 2026.9.3.

## What Tailscale removes

After the tailnet has carried my remote access for long enough to trust it:

| # | Item | Owner | Replaced by |
|---|---|---|---|
| 1 | `Management Access` WireGuard server (UDP 51822 on the WAN) and the peer configurations on my devices | UniFi | Tailscale on each device plus a subnet router |
| 2 | FamilyVPN, Game-Access and Temp, all disabled | UniFi | Nothing. These can go now. |
| 3 | `Allow VPN to AlphSec-Mgmt`, `Allow VPN to AlphSec-Servers`, `Allow VPN to AlphaSec-Access`, `Allow VPN to AlphaSec-Security`, `Allow VPN --> Internal Zone`, `Allow VPN Management Access to PeaNUT`, `Allow VPN Management Access to DMZ`, `Allow VPN to Identity RDP`, `VPN: Temp Ban`, `VPN: Temp #2` | UniFi | New policies sourced from the subnet router, limited to the ports I use |
| 4 | `10.6.0.0/24` to `192.168.70.0/24` and to `192.168.80.0/24` | Galaxy Datacenter firewall | The subnet router's address in `pve_admins` or a set of its own |
| 5 | `10.6.0.0/24` in the RDP rules on HQ-DC01, and on HQ-DC02, HQ-MGT01 and HQ-WS001 if they carry the same rule | Windows Firewall | The subnet router's address |
| 6 | Dynamic DNS for `unifi-ddns.duresakadi.com` and the `UniFi DDNS` token | UniFi, Cloudflare | Nothing dials the WAN address once WireGuard is gone. The console certificate renews over DNS-01 and does not need the A record. Removing it also stops publishing the WAN address in public DNS. |
| 7 | `openvpn` on `ubuntu-dev` | ubuntu-dev | Nothing; finding 11 |

Optional, once the laptops and the phone use the tailnet at home as well as away:

| # | Item | Owner |
|---|---|---|
| 8 | `192.168.10.27` (MacBook Air), `192.168.10.176` (MacBook Pro) and `192.168.10.87` (Pixel) in `pve_admins` | Galaxy Datacenter firewall |
| 9 | The laptops' MAC entries in `DMZ Allow List`, `Allow Devices to Personal-A`, `Device Access --> Proxmox` and `Jedi PC --> Unifi Console SSH`, and `Allow Trusted SSH replies to Admin Hosts` | UniFi |
| 10 | `mac-air3-dkadi`, `parrot-os-mac` and `andor-parrotos-pc` on hosts that take Tailscale SSH, through `ssh-key-automation` | Every Linux host |
| 11 | RustDesk `hbbs` and `hbbr`, if RustDesk's direct IP access over the tailnet covers my sessions | docker-blue |

Jedi PC keeps its LAN grants and its key as the break-glass path for when the tailnet or the identity provider is down.

## What changes

- **A subnet router on Access-A.** VLAN 85 is the zone I built for VPN and mesh gateways, and NetBird's routing peer ran there. The router needs its own address, not `docker-network`'s `192.168.85.2`, because that address already holds NPM's ten backend grants.
- **A source NAT decision.** Subnet routers apply SNAT by default, so UniFi and Proxmox see every remote device as the router; who connected then lives in Tailscale's logs. Turning it off with `--snat-subnet-routes=false` (Linux routers only) needs a UniFi static route for `100.64.0.0/10` back to the router, and in exchange UniFi sees each device's tailnet address and can keep per-device policies. [Subnet routers](https://tailscale.com/kb/1019/subnets).
- **Split DNS.** The 35 UniFi local records under `alphasecunited.com` and the `ad.alphasecunited.com` zone need a Tailscale split-DNS entry pointing at the gateway or the domain controllers, reached through the router.
- **Records.** [Access Paths](../../Architecture/Access-Paths.md), [UniFi VPNs](../../Infrastructure/Network/UniFi/Configuration/vpn-networks-port-profiles.md), the [firewall inventory](../../Infrastructure/Network/UniFi/Configuration/firewall.md) and the baseline's SSH section.

## What stays

- **Cloudflare Tunnel and Access**, for anyone without Tailscale.
- **Playit**, for players without Tailscale.
- **Nginx Proxy Manager and UniFi local DNS.**
- **OpenSSH on every host.** Proxmox needs root SSH between nodes for migrations and the **Shell** button, ssh-mcp connects to LAN addresses with pinned host keys, Ansible runs from `ansible-01`, Coolify manages `app-01` over SSH, Windows has no Tailscale SSH server, and it is the way in when Tailscale is down.
- **`ssh-key-automation`**, for the automation keys and the break-glass key.
- **UniFi zones and every LAN east-west policy.** Tailscale decides who reaches the router; UniFi still decides what the router reaches.
- **The ProtonVPN client and the Proton-WiFi route.**
- **Executor and ssh-mcp**, reachable remotely through the subnet route; neither needs changing.

## Settle before rollout

1. **Domain controllers.** A DC can register a new adapter's address in DNS, including for the domain name itself. A tailnet address registered there would hand clients an address most of them cannot reach. Keep Tailscale off HQ-DC01 and HQ-DC02 and reach them through the router.
2. **Unprivileged LXCs.** `ansible-01`, `docker-blue`, `docker-main`, `docker-network` and `monitor-01` have no `/dev/net/tun`. Either pass the device through in the container's configuration on its node or run `tailscaled` with userspace networking, and test Tailscale SSH in whichever mode I pick. `media-01` already has the device.
3. **Proxmox nodes.** The Datacenter firewall drops 22 and 8006 from anything outside its sets. Install on one node first and confirm that tailnet SSH, the web interface, and `pve-firewall` all behave before the other four.
4. **Wazuh visibility.** SSH logins reach Wazuh as sshd log lines. A Tailscale SSH login never touches sshd, so I need to see what `tailscaled` logs and whether Wazuh decodes it before I rely on it.
5. **The tailnet becomes a way into the lab.** Before advertising routes: MFA on the identity provider, Tailnet Lock, tagged servers joined with auth keys, key expiry left on for user devices, and `check` rather than `accept` for root and for the nodes.
6. **Linux clients on the LAN.** A Linux client with `--accept-routes` can send traffic for its own subnet through the tailnet when the router advertises that subnet. Leave route acceptance off on `ubuntu-dev` and the desktops, or keep their subnets out of the advertisement.
7. **NAT traversal.** UPnP and NAT-PMP are off and nothing is forwarded. Run `tailscale netcheck` on the router after install; if peers stay on relays, decide whether a forwarded UDP port is worth breaking the no-forwards rule.

## Suggested order

1. Tailnet set up: identity provider with MFA, Tailnet Lock, the access policy kept in this repository, server tags.
2. Subnet router guest on Access-A with the Linux baseline, its own address and the SNAT decision made.
3. Router-sourced UniFi policies, the Proxmox set and split DNS, added beside the WireGuard policies, not in place of them.
4. From off the LAN: the Proxmox interface, an NPM name, RDP to HQ-DC01 and Executor.
5. Tailscale SSH in `check` mode on two or three guests, then the Wazuh check.
6. Both paths in parallel for a week or two, then removals 1 to 7 and the record updates.
7. The optional removals, one device at a time.

## Not covered

- The machines listed as off or unreachable above.
- The `Management Access` peer list: the UniFi API returned no peers, so the count has to come from the UniFi interface.
- The Cloudflare Access applications, last verified through the API on 2026-09-06 and changed on 2026-10-15 ([applications](../../Infrastructure/Network/Cloudflare/Configuration/applications.md)).
- SSH on the switches and the access point. The [2026-10-11 admin-access record](../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Andor-ParrotOS-PC%20Admin%20Access%20-%202026-10-11.md) found it reachable on Jango and Anakin; I did not re-read it.

## Sources

- [Aperture](https://tailscale.com/docs/aperture), last validated by Tailscale 2026-09-28
- [Tailscale SSH](https://tailscale.com/docs/features/tailscale-ssh), last validated 2026-01-05
- [Tailscale SSH session recording](https://tailscale.com/docs/features/tailscale-ssh/tailscale-ssh-session-recording), last validated 2026-01-05
- [Subnet routers](https://tailscale.com/kb/1019/subnets), last validated 2026-09-29
