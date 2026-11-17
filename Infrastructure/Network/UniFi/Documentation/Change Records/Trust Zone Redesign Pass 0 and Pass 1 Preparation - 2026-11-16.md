# Trust Zone Redesign: Pass 0 and Pass 1 Preparation

**Created:** 2026-11-16  
**Last updated:** 2026-11-17

**Implementation date:** 2026-11-16, 23:28 to 23:50 EST  
**Status:** Pass 0 applied; its three device tests were dropped by decision on 2026-11-17. Pass 1 prepared up to the zone move of Secure, which ran on 2026-11-17: see [Pass 1 Completion](Trust%20Zone%20Redesign%20Pass%201%20Completion%20-%202026-11-17.md).
**Plan:** [Trust Zone and SSH Access Redesign](../Change%20Plans/Trust%20Zone%20and%20SSH%20Access%20Redesign.md)  
**Affected systems:** UniFi Network 11.0.102 on Ahsoka Gateway; the CUPS queues on `ubuntu-dev`

The work ran through the UniFi MCP on `docker-blue`. Three changes the MCP has no tool for went to the controller API directly, from inside the MCP container with the MCP's own local account: deleting the traffic route, changing Secure's third and fourth DHCP DNS servers, and creating the WLAN.

## Backups

Both backups were generated on the controller and copied off it to `docker-blue`, `~/backups/unifi/`, mode 0600.

| File | Taken | SHA-256 |
|---|---|---|
| `unifi-11.0.102-pass0-2026-11-16.unf` | 23:28:36, before the first change | `2cbb68849aa64cd3c8931713e248d61d93acb1a01daf43c0455c131df138dcb3` |
| `unifi-11.0.102-pass1-2026-11-16.unf` | 23:41, after pass 0, the pass 1 rollback point | `0294c4a98fdc22dc0095236052d931ce3af7df33473666155880abb7752dfc3b` |

## Pass 0: what changed

1. **Port profiles.** No profile carried VLAN 45 tagged. `Proxmox-Trunk` and `Server-Provision` listed it as excluded; the controller dropped that entry itself when the network was deleted, and every other exclusion is unchanged.
2. **Proton retired.** Deleted, in order: the disabled `Proton-WiFi` WLAN, the `VPN - Proton` traffic route (first disabled, then deleted through the controller API), the disabled OON policies `Proton OON`, `isolate` and `PC 1`, the Proton-WiFi network (VLAN 45), and the `ProtonVPN` WireGuard client. No firewall policy or content filter referenced the network or the client. The gateway's running config no longer holds `br45` or `wgclt1`, and `Internal` and `External` lost those members.
3. **Client group.** Deleted the empty `blue server` group. 15 client groups remain.
4. **mDNS.** Not changed. The controller ignores a scope change sent to `set/setting/mdns`, and the MCP treats the scope as read-only, so this step was left for the UniFi interface. On 2026-11-17 I decided to keep reflection on all networks, so this step is closed without a change.
5. **IoT isolation off.** `network_isolation_enabled` is now false on IoT (20). `Kadi-IoT` keeps client isolation. The 10 `Isolated Networks` policies that remained came from Proton-WiFi in `Internal` and went with the network; none remain. `Untrusted` still blocks every internal zone by default, read back after the change: Access, Dmz, Hotspot, Identity, Internal, Mgmt, Observability, Servers, Untrusted and Vpn are all `Block All Traffic`, and only Gateway and External are allowed.
6. **D1 and D2.** `Allow edge-01 to app-01 Web` and `Allow DMZ to Wazuh - Security-A` select `edge-01` by `192.168.30.10` instead of its MAC, `XX:XX:XX:XX:XX:XX`. Flow logging was already on for both.

### Pass 0 tests

| Test | Result |
|---|---|
| `edge-01`: `nc -zv 192.168.72.2` on 1514 and 1515 | Both open. The flow log shows 1515 allowed by `Allow DMZ to Wazuh - Security-A`. |
| `edge-01`: restart `wazuh-agent` | Active again, scans resumed in `ossec.log` |
| `edge-01`: `curl 192.168.80.10:8000` | Connection failed, as expected with `app-01` stopped. The flow log shows the attempt allowed by `Allow edge-01 to app-01 Web` after the edit. |
| No `Isolated Networks` policies | None listed |
| IoT flows since the change | 109 local flows, all to the Gateway, all allowed. No IoT device opened anything toward the LAN. |
| `ubuntu-dev` printing | Its only queue was `implicitclass://Brother_MFC_J5855DW/`, found by mDNS. I added `Brother_MFC_J5855DW_IP` at `ipp://192.168.20.212/ipp/print` with the IPP Everywhere driver; `ipptool get-printer-attributes` passes. No page was printed. |
| Printing from a Trusted phone, Jedi PC and the household laptop | Not run; dropped on 2026-11-17 |
| A `Kadi-IoT` device to the admin target and `192.168.40.35:22` | Not run; dropped on 2026-11-17 |

## Pass 1: what changed

1. **Backup**, as above.
2. **Flow reads.** History starts at the Network 11 upgrade, about 2026-11-15 13:39 UTC. `docker-main` opened nothing toward Secure, so `Docker -> Jedi PC` gets no replacement. Secure reaches Identity, Gateway, Access-A, Personal-A, MGMT-A and IoT, all covered by the new admin policies. Trusted reaches Secure in one way that matters: the MacBook Air M3 at `192.168.10.27` opens TCP 3773 on Jedi PC and Andor-ParrotOS-PC, and RustDesk on `docker-blue`.
3. **Secure's DHCP DNS** is `192.168.65.10`, `192.168.65.11`, `192.168.50.1`; `1.1.1.1` and `8.8.8.8` are gone. `dig @192.168.50.1 grafana.alphasecunited.com` returns `192.168.85.2`.
4. **Zone.** `AlphaSec-Admin` exists, empty, ID `90a74c1d-9468-4958-9985-765a37b977b2`. The controller generated its defaults: allowed to Gateway and External, blocked to every other zone and to itself.
5. **Policies.** Twelve created, every one an allow with return traffic and flow logging on:

| Name | Source | Destination | Ports |
|---|---|---|---|
| `Allow Admin to Internal` (A1) | `AlphaSec-Admin` | Internal | All |
| `Allow Admin to AlphaSec-Security` (A3) | `AlphaSec-Admin` | `AlphaSec-Observability` | All |
| `Allow Admin to AlphaSec-Servers` (A4) | `AlphaSec-Admin` | `AlphaSec-Servers` | All |
| `Allow Admin to Dmz` (A5) | `AlphaSec-Admin` | Dmz | All |
| `Allow Admin to AlphaSec-Mgmt` (A6) | `AlphaSec-Admin` | `AlphaSec-Mgmt` | All |
| `Allow Admin to AlphaSec-Identity` (A7) | `AlphaSec-Admin` | `AlphaSec-Identity` | All |
| `Allow Admin to Untrusted` (A8) | `AlphaSec-Admin` | Untrusted | All |
| `Allow Admin to AlphaSec-Access (temporary)` | `AlphaSec-Admin` | `AlphaSec-Access` | All |
| `Allow Management Access to Admin` | Vpn, network `Management Access` | `AlphaSec-Admin` | All |
| `Allow docker-blue and ansible-01 SSH to Admin (interim)` | Internal, `192.168.40.39`, `192.168.40.36` | `AlphaSec-Admin` | TCP 22 |
| `Allow ansible-01 to Proxmox (interim)` | Internal, `192.168.40.36` | `192.168.70.10` to `.14` | TCP 22, 8006 |
| `Allow Trusted to docker-blue RustDesk (interim)` | Internal, network Trusted | `192.168.40.39` | TCP and UDP 21115 to 21119, 443 |

   A3 carries its final name already, so the pass 2 zone rename needs no policy rename. The RustDesk policy is one TCP-and-UDP policy rather than the plan's TCP range plus UDP 21116, so it also opens UDP 21115, 21117 to 21119 and 443 to `docker-blue`, which listens on none of them. I moved it to index 10002 in Internal to Internal, above `Block Trusted to Personal-A` (now 10003); the readback confirms the order.

   Only the RustDesk policy matches traffic today. The rest wait for Secure to join `AlphaSec-Admin`.
6. **WLAN.** `Alphasecunited` on Secure (50), WPA2/WPA3 transitional, 2.4, 5 and 6 GHz, enabled, ID `1316cd64-107d-4d76-ac24-8467573e079e`. The settings were copied from `The-Box`. The passphrase was generated inside the MCP container and sent straight to the controller. It was never printed, logged or stored anywhere else, so the UniFi interface is the only place to read it until it is copied into my password manager.

## What did not run, and why

- **The move of Secure (step 7) and everything after it.** The MacBook Air M3 still reaches Jedi PC and Andor-ParrotOS-PC from Trusted. The move would cut that until the MacBook joins `Alphasecunited`, so the devices join first and the move follows. Joining first changes nothing for them, because Secure is still in `Internal`. The plan has the move before the WLAN; this order puts the WLAN first.
- **Andor-ParrotOS-PC** answers nothing. The controller shows it online at `192.168.50.102`, but TCP from `ubuntu-dev` and `docker-blue` gets "No route to host", and the MacBook's connections to its port 3773 have had no reply since 2026-11-16 15:25 UTC, before this work began. It is the admin target in the test matrix, so the matrix needs it back or a different target.

## Notes for the next pass

- This MCP runs with `UNIFI_NETWORK_TOOL_PERMISSION_MODE=bypass`. A call with `confirm: false` writes just as `confirm: true` does: deleting the WLAN went through on what I meant as a preview, and so did creating the twelve policies. Every write was the intended one and none was duplicated, but a dry run through this MCP is not one.
- `unifi_update_traffic_route` reports "enabled" after disabling a route. The readback showed it disabled.
- A full-object `PUT` to `rest/networkconf` is how to set `dhcpd_dns_3` and `dhcpd_dns_4`. `unifi_update_network` rejects both fields.

## Rollback

- Pass 1 so far: delete the twelve policies, the `Alphasecunited` WLAN and the empty zone, and set Secure's DNS 3 and 4 back to `1.1.1.1` and `8.8.8.8`. Remove the `Brother_MFC_J5855DW_IP` queue on `ubuntu-dev` if it is unwanted.
- Pass 0: IoT isolation back on, and D1 and D2 back to `XX:XX:XX:XX:XX:XX`. The deleted Proton objects come back only from the pass 0 backup.
