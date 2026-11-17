# Trust Zone Redesign: Pass 1 Completion

**Created:** 2026-11-17  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-17, 05:44 to 06:00 EST  
**Status:** Pass 1 closed. Step 12 (ssh-mcp profiles), step 13 (Fire TVs) and the device rows of the test matrix were dropped by decision; see below.
**Plan:** [Trust Zone and SSH Access Redesign](../Change%20Plans/Trust%20Zone%20and%20SSH%20Access%20Redesign.md)  
**Previous record:** [Pass 0 and Pass 1 Preparation](Trust%20Zone%20Redesign%20Pass%200%20and%20Pass%201%20Preparation%20-%202026-11-16.md)  
**Affected systems:** UniFi Network 11.0.102 on Ahsoka Gateway; the Proxmox Datacenter firewall (`cluster.fw`)

The rollback point is still the pass 1 backup, `unifi-11.0.102-pass1-2026-11-16.unf` on `docker-blue`. Every UniFi change ran through the UniFi MCP. The `cluster.fw` edit ran on `grey-server` through Executor's SSH tools.

## Decisions changed since the plan

- **New `Alphasecunited` passphrase.** I replaced the generated passphrase with one of my own after the devices joined. The generated one was never seen and is no longer in use.
- **Dropped from pass 1:** the MacBook Pro and the MacBook Air M1 do not join `Alphasecunited`; the Fire TVs are not repointed at `https://jellyfin.alphasecunited.com`; the phone, household PC and `Kadi-IoT` rows of the test matrix are not run.
- **mDNS stays on all networks.** The plan narrowed reflection to Trusted and IoT in pass 0. I decided to leave it on `auto`. Readback: mode `all`, enabled for all networks. The extra `ubuntu-dev` print queue from pass 0 stays, since it costs nothing.
- **`The-Box` WLAN deleted.** I removed it by hand. Three WLANs remain: `Alphasecunited`, `Kadi-Home` and `Kadi-IoT`.

## Before the move

The MacBook Air M3 and the Pixel joined `Alphasecunited` at about 10:38 UTC, each with a private Wi-Fi address. Its old Trusted address, `192.168.10.27`, went quiet at 10:38.

Flows into Jedi PC and Andor-ParrotOS-PC from outside Secure, over 48 hours:

| Source | Port | What it is | After the move |
|---|---|---|---|
| MacBook Air M3, Trusted | 3773, 52722, 60890 | T3 Code and a desktop listener | The MacBook is on Secure now |
| Pixel, Trusted | UDP, high ports | Peer-to-peer | The Pixel is on Secure now |
| `<household>-IPhone-12Pro`, Trusted | 52722, 60890 | A desktop app's listener on Jedi PC | Cut, as the plan intends |
| `ahmed-msi-gl66`, Secure Client | 7680 | Windows Delivery Optimization peering | Cut; Windows falls back to the Internet |
| `ubuntu-dev` | 22, 3773 | Agent checks | Cut, as the plan intends |
| `docker-blue` | 22 | ssh-mcp | Kept by the interim SSH policy |

## Step 7: Secure moved

At 10:44:05 UTC `Secure` (50) moved from `Internal` to `AlphaSec-Admin`. The controller accepted it and updated every policy that named Secure:

| Policy | What the controller did | What I did after |
|---|---|---|
| `Allow Workstations to AD` | Took Secure out of the source | Nothing |
| `Allow Secure and Secure Client to WAC HTTPS` | Took Secure out of the source | Renamed `Allow Secure Client to WAC HTTPS` |
| `Allow Admin Networks to Identity RDP` | Took Secure out of the source | Renamed `Allow Trusted to Identity RDP` |
| `VPN: Temp Ban` | Took Secure out of the destination | Nothing |
| `Allow Secure to HQ-WS001 SSH` | Emptied the source and disabled it | Deleted |
| `Docker -> Jedi PC` | Emptied the destination and disabled it | Deleted |

The two deleted policies were: `Docker -> Jedi PC`, allow all, from `docker-main` (`XX:XX:XX:XX:XX:XX`) to Secure, index 10004; and `Allow Secure to HQ-WS001 SSH`, allow TCP 22, from Secure to `192.168.65.20`, logged, index 10007. A7 covers the second.

## Step 8: tests

**Correction, later on 2026-11-17:** these ran from the T3 preview browser, which I took to be on Jedi PC. It is not: its traffic leaves from `ubuntu-dev`, which was still in `Internal` then. So the table shows what `ubuntu-dev` reached, and the WAC timeout was `ubuntu-dev` having no policy to `192.168.65.12:443`, not proof that HQ-MGT01 is off. The admin-zone evidence for this pass is the flow log below and the Andor-ParrotOS-PC run in the [pass 2 record](Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md#tests), where everything here opened from `192.168.50.102`.

The browser timed a connection to each port. A fast answer or a fast TLS error means the port opened; a hang means a drop.

| Target | Result |
|---|---|
| UniFi console, `192.168.1.1:443` | Opens |
| All five Proxmox nodes, 8006 and 3128 | Open |
| `media-01` Jellyfin 8096, `monitor-01` 9090, `edge-01` 80, Wazuh `192.168.72.2:443`, `docker-blue` 8811 | Open |
| `https://grafana.alphasecunited.com`, `https://jellyfin.alphasecunited.com` | Answer |
| HQ-DC01 RDP 3389 | Opens |
| HQ-DC02 RDP, HQ-MGT01 (WAC) 443 | No answer; both last seen 2026-11-11, so off |
| SSH | Not tested; a browser cannot open port 22 |

The flow log since the move holds no blocked flow from Secure. Jedi PC, the MacBook and the Pixel resolve through `192.168.65.10` and `.11`, allowed by A7. `dig @192.168.50.1 grafana.alphasecunited.com` returned `192.168.85.2` on 2026-11-16.

## Step 10: admin devices

| Device | MAC on `Alphasecunited` | Fixed address | Name in UniFi |
|---|---|---|---|
| MacBook Air M3 | `XX:XX:XX:XX:XX:XX` | `192.168.50.22` | `dkadi-mb-air3-secure` |
| Pixel 10 Pro XL | `XX:XX:XX:XX:XX:XX` | `192.168.50.69` | `dkadi-pixel-secure` |

I matched the MacBook by timing and behaviour: it appeared as `dkadi-mb-air3` left Trusted, and it opened T3 Code and RustDesk the way that MacBook does. The MacBook Pro (`parrot`, `192.168.10.176`) was last seen on 2026-10-07; the MacBook Air M1 on 2026-08-09. Neither joins `Alphasecunited`; see the decisions above.

## Step 11: `pve_admins`

`pve_admins` in `/etc/pve/firewall/cluster.fw` went from six device addresses to two entries: `192.168.40.179` (`ubuntu-dev`) and `192.168.50.0/24`. The set comment now reads "Approved admin sources". The file went from 53 lines (`29bac090…`) to 49 (`b597aebc…`). The pre-change copy is [grey-server-pve-cluster.fw-2026-11-17](../../../../../Backups/grey-server-pve-cluster.fw-2026-11-17), and `/root/cluster.fw.bak-2026-11-17` on `grey-server`.

- `pve-firewall compile` exited 0. All five nodes read `b597aebc…`, report `enabled/running`, and hold exactly the two entries in the live `PVEFW-0-pve_admins-v4` set.
- From `ubuntu-dev`: TCP 22, 8006 and 3128 open on all five nodes.
- From the preview browser, which turned out to be `ubuntu-dev` as well: 8006 and 3128 open. From Andor-ParrotOS-PC (`192.168.50.102`) in pass 2: 22 and 8006 open on all five nodes, which is the real test of the `192.168.50.0/24` entry.
- From `docker-blue`, which is outside the set: 22 opens through `pve_ssh_manager`, and 8006 times out. The drop rules still apply to addresses outside the set. No Trusted device was available to test from; the Trusted addresses are gone from the live set on every node.

## Step 12: dropped

The MacBook Pro does not join `Alphasecunited`, so the ssh-mcp profile `macbook_pro` stays at `192.168.10.176`, its old Trusted address, and `surface_pro` stays too. Proxmox no longer admits that address and the old MAC policies are disabled, so the profile reaches only what Trusted reaches. Both profiles can go whenever ssh-mcp is next restarted.

## Step 13: dropped

The Fire TVs keep their current Jellyfin settings. The Trusted Fire TV opened nothing but the gateway in the seven days before the change, so `Allow Device --> media-01` being disabled did not cut a stream in use.

## Step 14: disabled

At 10:52:54 UTC these ten were disabled, and the readback confirms each: `Allow Devices to Personal-A`, `Device Access --> Proxmox`, `DMZ Allow List`, `Jedi PC --> Unifi Console SSH`, `Allow MacBook Air and Pixel to WAC HTTPS`, `Allow Secure to monitor-01 break-glass`, `Allow dkadi MacBook Air M3 to PeaNUT`, `Allow Trusted SSH replies to Admin Hosts`, `Allow PAW to Windows Admin` and `Allow Device --> media-01`. The eleventh on the plan's list, `Allow Secure to HQ-WS001 SSH`, went in step 7. They stay disabled until 2026-11-24, then get deleted.

Checked first:

- Over 24 hours, the only Trusted traffic these policies carried was the MacBook's old address.
- The Trusted Fire TV opened nothing but the gateway in seven days. The other two Fire TV entries were last seen in September or never.
- Every other device on the MAC lists was offline for months, now on Secure, or covered by a pass 1 interim policy.

The controller holds 100 policies, 89 of them enabled.

## Step 15: test matrix

| From | Test | Result |
|---|---|---|
| `ubuntu-dev` | Executor, Proxmox 22 and 8006, RDP to HQ-DC01, printer IPP 631 | Work |
| `ubuntu-dev` | TCP to the admin target | Times out |
| `docker-blue` | ssh-mcp to `grey-server` and every Proxmox node; port 22 on Jedi PC and the MacBook | Work |
| `docker-blue` | Jedi PC 3773 | Times out |
| `ansible-01` | Proxmox 22 and 8006 | Open, through the interim policy |
| `ansible-01` | The admin target | Times out |
| `edge-01` | Wazuh 1514 | Opens |
| `edge-01` | `192.168.40.35:22`, `192.168.85.2:443`, the admin target | Time out; the first shows as blocked by `Block DMZ to Internal` in the flow log |
| `edge-01` | `192.168.80.10:8000` | Fails; `app-01` is stopped |
| `monitor-01` | Prometheus targets | 47 of 49 up; the two down are on `app-01` |
| Wazuh | Agent list | All active except `app-01` and `e2b-01`, both stopped VMs |

Andor-ParrotOS-PC is off, so the admin target for these runs was Jedi PC's TCP 3773 (T3 Code), which listens. The rows that need a phone, a household PC, a Fire TV or a device on `Kadi-IoT` were dropped by decision and not run. SSH from Jedi PC was not tested.

## Rollback

- Move `Secure` back to `Internal`. Then put Secure back into `Allow Workstations to AD`, the WAC policy and the RDP policy (restoring their old names), and into `VPN: Temp Ban`.
- Re-enable the ten policies from step 14.
- Restore `pve_admins` from the backup copy: `cp /root/cluster.fw.bak-2026-11-17 /etc/pve/firewall/cluster.fw` on `grey-server`. Before that, put the MacBook and Pixel's new addresses in, or they lose Proxmox.
- The two deleted policies come back only from the pass 1 backup, or by hand from the details above.
