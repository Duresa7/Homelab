# Retention Cut, Flow Feed Removed and Enterprise Security Disabled - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Complete

`splunk-siem` (VM 109) has to leave `grey-server` before Grey becomes a bare-metal Ubuntu workstation ([plan](../../../../../Infrastructure/Compute/Galaxy/Documentation/Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md)), and the plan was to trim it first so it fits on Red. I removed what Splunk was carrying that nothing used. The root filesystem went from 71G used to 25G of 92G, and the thin volume on Grey's `ssd-lvm1` from about 78% to 31.59% of 100G. UniFi CEF events in `netops`, Wazuh alerts in `wazuh`, both of my apps and the Discord alerts that still have a feed kept working until the shutdown. Afterwards I backed it up, moved it to `red-server` and left it shut down; see [Move to Red and shutdown](#move-to-red-and-shutdown).

## What was using the space

At 6:15 AM EST `du` on `/opt/splunk/var/lib/splunk` showed that my own data was small. `netops` held 36M, `wazuh` 28M and `netfw` 11G. Splunk's own indexes held far more: `_audit` 13G, `_internaldb` 8.9G, `_introspection` 8.6G and `_metrics` 2.2G. `/opt/splunk/var/log` held another 8.8G, 3.6G of it in six rotated 500 MB `spl2-orchestrator` logs and 1G in two rotated `spotlight_metrics` files. `btool` read `_audit` at a six-year `frozenTimePeriodInSecs` and every internal index at a 500,000 MB cap, so nothing was going to shrink them.

## Retention

I copied `search/local/indexes.conf` to [Backups](../../../../../Backups/splunk-siem-search-local-indexes.conf-2026-12-15) and added four stanzas to it:

| Index | Kept | Cap |
|---|---|---|
| `_audit` | 30 days (`frozenTimePeriodInSecs = 2592000`) | 1024 MB |
| `_internal` | 7 days (`604800`) | 1024 MB |
| `_introspection` | 7 days | 1024 MB |
| `_metrics` | 7 days | 1024 MB |

I deleted the eight rotated log files and restarted `Splunkd` at about 6:22 AM; the management port answered within 10 seconds. Within two minutes the housekeeper had frozen the old buckets: `_audit` read 607M, `_internaldb` 949M, `_introspection` 465M, `_metrics` 711M and `/opt/splunk/var/log` 4.9G, and `df` read 36G used and 56G free. `fstrim -av` inside the VM returned 91.5 GiB on the root volume, and Grey's `lvs` then read `vm-109-disk-2` at 43.23%. The two rotated-log sets grow back to the same size, because their rotation counts are unchanged.

## The flow feed

`netfw` was fed by `unifi-flow-collector.service`, which polled the controller's Traffic Flows API ([build record](UniFi%20Flow%20Collection%20and%20Insights%20App%20-%202026-08-28.md)). Its journal showed the last successful poll at 1:50 PM EST on 2026-12-09 (`fetched=1118 new=316 written=316`), then a 401, a re-login and `HTTP Error 403: Forbidden` every 10 minutes from 1:52 PM onwards, 937 lines in all. The collector signed in with the local admin login the old UniFi MCP used, and I removed that login in the UniFi interface that afternoon, in the [Retired MCP Leftovers Cleanup](../../../../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md). `netfw`'s newest event was from 1:49:52 PM that day. Nothing had noticed for six days, so I removed the feed rather than repair it.

- I ran `systemctl disable --now unifi-flow-collector`, deleted its unit file, ran `shred -u` on `/etc/unifi-flow-collector/env`, which held the controller login and the HEC token, and deleted `/opt/unifi-flow-collector` and `/var/lib/unifi-flow-collector`. `systemctl status` now reports that the unit could not be found.
- I removed the `[http://unifi-flows]` token from `splunk_httpinput/local/inputs.conf`, after a [redacted copy](../../../../../Backups/splunk-siem-splunk_httpinput-local-inputs.conf-2026-12-15) went to Backups. The `[http]` stanza stays, and SC4S keeps its own `http://sc4s` token. I archived the password-manager item that held the deleted token.
- With Splunk stopped, I removed the `[netfw]` stanza from `search/local/indexes.conf` and deleted `/opt/splunk/var/lib/splunk/netfw`.
- The script and its unit moved to [Archive](../../../../../Archive/Platforms/Splunk/Enterprise/Scripts/unifi_flow_collector.py).

No UniFi firewall policy existed for the collector alone, so none changed.

## Enterprise Security switched off

Enterprise Security 8.5.1 stays installed, with its apps disabled. The scheduler log was skipping about 240 searches an hour, nearly all with `The maximum number of concurrent auto-summarization searches on this instance has been reached` or the matching historical-search limit, and none of my dashboards or Discord alerts reads an ES feature or an accelerated data model: no panel or rule uses `tstats` or `datamodel`.

`SplunkEnterpriseSecuritySuite/install` lists the bundle ES installed on 2026-07-02. I disabled 26 of its apps by setting `[install] state = disabled` in each app's `local/app.conf`: `SplunkEnterpriseSecuritySuite`, the six `DA-ESS-*` apps, the thirteen `SA-*` apps (`SA-UEBA` was already disabled), `Splunk_TA_ueba`, `missioncontrol`, `exposure-analytics`, `dlx-app`, `ocsf_cim_addon_for_splunk`, `Splunk_ML_Toolkit` and `Splunk_SA_Scientific_Python_linux_x86_64`. `Splunk_SA_CIM` stays enabled, because `unifi_insights` maps onto its data models. ES had switched on acceleration for 21 of them in `Splunk_SA_CIM/local/datamodels.conf`; I copied that file to [Backups](../../../../../Backups/splunk-siem-Splunk_SA_CIM-local-datamodels.conf-2026-12-15) and set every `acceleration` line to `false`. Afterwards `btool datamodels list` showed no acceleration enabled anywhere.

To bring ES back, I set each of those apps' `state` back to `enabled`, restore the CIM acceleration file from Backups, and undo the saved-search changes below.

## unifi_insights 1.2.0

The app lost what read `netfw` and what reported only to ES. All of it is in [Configuration/unifi_insights](../../Configuration/unifi_insights/), and the views come from [build_unifi_dashboards.py](../../Scripts/build_unifi_dashboards.py).

| Change | Detail |
|---|---|
| Deleted the two flow rules | `UniFi - Blocked inbound flow spike from a single source` (notable only) and `UniFi - Internal host blocked repeatedly`, which posted to Discord. Both had been reading an empty index since 2026-12-09. |
| Disabled five notable-only rules | `Outbound scanning activity`, `Tor network traffic`, `Controller configuration changed`, `Admin console access from an unexpected network` and `P2P signature activity from a new host` carry `disabled = 1`. With ES off they would run with nowhere to report. |
| Kept Discord, dropped the notable | `Intrusion detection not blocked` and `Threat reputation or malicious user agent match` carry `action.notable = 0` and keep their webhook. |
| Unchanged | `Intrusion detection blocked` and `Syslog export has gone quiet`, which only post to Discord. |
| Dashboards | Flow Insights is deleted, and Threat Center is the app's default view. Threat Center lost its two flow panels, a map of blocked sources and a bar of blocking policies. Client & Network Activity lost the active-client count and the two traffic-volume bars, and its WiFi pie moved up beside the sessions chart. |
| Search-time config | Removed the `unifi_flows` and `unifi_blocked` macros, the `unifi_flow_traffic` event type and its tags, and the `[unifi:flow]` props stanza. |

Discord now gets eight rules, four UniFi and four Wazuh, down from nine. I deployed the app by replacing `/opt/splunk/etc/apps/unifi_insights` with the repo copy while Splunk was stopped. Before that, `diff -rq` had shown the deployed copy identical to the repo, with no `local/` directory.

## Restart and verification

I stopped `Splunkd` at about 6:32 AM and started it at 6:33:10. Results:

- **Disk:** `df` read 25G used, and after another `fstrim` Grey's `lvs` read `vm-109-disk-2` at 31.59% of 100G.
- **Apps:** `btool` reported 29 apps enabled and 36 disabled; `unifi_insights`, `wazuh_insights` and `Splunk_SA_CIM` read enabled, and `SplunkEnterpriseSecuritySuite` and `SA-Utils` read disabled. Splunk Web answered 200.
- **Memory:** `free -m` read 1,957 MiB used of 7,610 right after the start, against about 3 GiB earlier that morning, and 2,430 MiB at 6:42 AM.
- **Feeds:** by 6:41 AM `netops` had a new hot bucket and `wazuh` had written in the previous two minutes. SC4S read `Up 4 weeks (healthy)`.
- **Log errors:** `splunkd.log` showed no ERROR lines from 6:36 AM, three minutes after the start, to 6:41 AM. The earlier ones were start-up connection retries.
- **Scheduler:** it had run `Wazuh - Malware or high severity` successfully. The six skips it logged at 6:33:00 came from the instance that was shutting down, ten seconds before the new one started; none has been logged since.
- **App test:** I ran [verify_unifi_insights.py](../../Tests/verify_unifi_insights.py) on the host with a temporary netrc file, which I shredded afterwards. Its result: `20 queries, 0 errored, 19 returned rows`; all nine correlation searches ran; the six data models returned rows through un-accelerated `tstats`; `PASS: every check ran without error`. The same run counted 18 untyped CEF classes over 60 days where it expects one, which this change did not touch and which stays in the open items below.

## Move to Red and shutdown

I moved `splunk-siem` to Red and left it switched off.

- **Shutdown:** `qm shutdown 109 --timeout 300` on Grey started at 6:47:21 AM and the VM read `stopped` at 6:48:11.
- **Backup:** (deleted later on 2026-12-15 with the other Grey migration backups) `vzdump 109` in stop mode to `jedi-backups` took 2 minutes and finished at 6:50:16. 68.91 GiB of the 100 GiB disk was zeros, and `vzdump-qemu-109-2026_12_15-06_48_16.vma.zst` is 10,805,224,413 bytes.
- **Grey copy removed:** I saved `qm config 109` and ran `qm destroy 109 --purge`. Grey then held no volume of VM 109.
- **Restore on Red:** `qmrestore ... 109 --storage local-lvm` took 3 minutes 29 seconds. It skipped 73,994,014,720 sparse bytes, so `vm-109-disk-1` reads 31.37% of 100G, and Red's `local-lvm` reads 66.39%.
- **Config check:** a diff of the saved config against the restored one changed only the storage names, the EFI disk's recorded size (528K to the 4M minimum) and `vmgenid`. The MAC, VLAN 72, `firewall=1`, 6 cores and 8 GiB are as they were, and `onboot` is unset, so it stays off when Red boots.

The backup on F: is the fallback. If the Red copy fails, it restores onto any node.

With Splunk off, the Discord alerts it sent stop, `https://splunk.alphasecunited.com` stops answering, SC4S's syslog from the UniFi console to `192.168.72.3:1514` goes unanswered, and the Wazuh Universal Forwarder on `security-01` queues and retries. I took Splunk out of monitoring so nothing alerts on a shutdown I chose:

- In [prometheus.yml](../../../../Prometheus/Configuration/prometheus-config/prometheus.yml) I commented out the `splunk-siem` node-exporter target and the `https://splunk.alphasecunited.com/` blackbox probe, with notes on how to bring them back.
- `promtool check config` passed on the candidate. After `docker kill -s HUP prometheus`, the target API listed 46 active targets, 44 up, none for Splunk; the two down were `app-01`, which has been off since 2026-12-13.
- The `VM or container is down` rule fires once for a guest that was running in the last two hours and clears itself two hours after the stop, so I left it alone.
- I could not delete my candidate copy from `/tmp` inside the `prometheus` container (`Operation not permitted`). It holds no secret and goes when the container is recreated.

## Records updated

- [Splunk Enterprise README](../../README.md), [VM Specs](../VM%20Specs.md) and the [Enterprise Security README](../../../Enterprise%20Security/README.md)
- [Prometheus README](../../../../Prometheus/README.md)
- The Galaxy record for the same day: [Pre-Migration Backups to Jedi PC](../../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md)

## Open items

- `verify_unifi_insights.py` reports 18 CEF classes with no event type over 60 days, where it expects one. I have not looked at which classes they are.
- Splunk is off on Red. Starting it again means re-enabling the two Prometheus entries. Red has 15 GiB of memory, and its three containers use about 4 GiB, so the 8 GiB VM fits, but with little room to spare.
