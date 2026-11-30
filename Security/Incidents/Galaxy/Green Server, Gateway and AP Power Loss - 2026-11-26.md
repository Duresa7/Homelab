# Green Server, Gateway and AP Power Loss - 2026-11-26

**Created:** 2026-11-30  
**Last updated:** 2026-11-30

## Incident Metadata

| Field | Value |
|-------|-------|
| Incident date | 2026-11-26 |
| Report timezone | America/New_York (EST) |
| Service | Galaxy node `green-server` with VM 301 `HQ-DC01` and VM 200 `security-01`; Ahsoka Gateway; Anakin AP |
| Trigger | I accidentally pulled the power plugs of `green-server`, the gateway and the AP |
| Duration | `green-server` was down from 11:50:28 AM to 11:51:58 AM. Its two VMs stayed off until I started them at about 12:03 PM. The gateway and AP were back within minutes |
| Recovery | Plugs back in; `onboot: 1` set on both VMs and both started by hand |
| Status | Resolved |
| Severity | SEV-3 - Brief outage |

## Summary

On 2026-11-26 I accidentally pulled the power plugs of `green-server`, Ahsoka Gateway and Anakin AP. `green-server`'s journal stops mid-stream at 11:50:28 AM with no shutdown sequence, and the node booted again at 11:51:58 AM. At 12:22 PM the gateway and the AP both reported about 30 minutes of uptime, so they went down at the same time. The other four nodes kept their uptimes.

I found the reset during the [Tailscale rollout](../../../Platforms/Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md#5-green-server-reset). I had not yet changed any node, and I did not know the cause at that point; I confirmed it on 2026-11-30.

## Impact

| Area | Impact |
|------|--------|
| Network | While the gateway was down, nothing routed between VLANs or to the internet, and the gateway's DNS stopped answering. While the AP was down, wireless clients had no connection |
| `HQ-DC01` | It holds every FSMO role. With no `onboot` set, it stayed off from 11:50 AM to about 12:03 PM |
| `security-01` | The Wazuh manager, indexer and dashboard were off for the same period, so agents queued their events until it came back |
| Cluster | `green-server` left the cluster for about 90 seconds. The other four nodes stayed quorate |

## Recovery

I set `onboot: 1` on VM 301 and VM 200 and started them at about 12:03 PM. Through the guest agent, `HQ-DC01` reported `NTDS`, `DNS`, `Netlogon`, `KDC` and `sshd` running. The Wazuh manager, indexer and dashboard on `security-01` were `active` before it joined the tailnet, and every agent later read `Active` again.

ssh-mcp's connections to `HQ-DC01` ended in `read ECONNRESET` for the rest of that session. I did not investigate that further.

## Follow-ups

- The `onboot` setting stays on for both VMs, so a power loss on `green-server` now brings both back by itself.
- A UPS for `green-server` is already in [TODO.md](../../../TODO.md). It would not have prevented this, because the plug itself came out.
- The `ECONNRESET` to `HQ-DC01` over ssh-mcp is still open.
