# Splunk Enterprise

**Created:** 2026-09-25  
**Last updated:** 2026-12-15

I run Splunk Enterprise 10.4.0 (build `f798d4d49089`) on VM 109 `splunk-siem`, Rocky Linux 10.2, at `192.168.72.3` on Security-A, VLAN 72. It indexes UniFi CEF syslog and Wazuh alerts and posts eight security searches to Discord. **Since 2026-12-15 it is shut down on `red-server`.** That morning I cut Splunk's own retention, removed the broken UniFi flow feed and its `netfw` index, switched Enterprise Security off while leaving it installed, and moved the VM from Grey ([change record](Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md)). The figures below were read on 2026-09-24 unless a row gives a later date.

| Item | Value |
|---|---|
| Host | VM 109 on `red-server`, shut down, 6 vCPU, 8 GiB, 100G on `local-lvm` (2026-12-15; [VM Specs](Documentation/VM%20Specs.md)) |
| Web | `https://splunk.alphasecunited.com` through Nginx Proxy Manager; Splunk Web on 8000, splunkd management on 8089 |
| Inputs | SC4S (podman, `container3:latest`) on 1514 for UniFi CEF into `netops`; HEC on 8088 for SC4S; splunktcp on 9997 for the Wazuh Universal Forwarder |
| Indexes in use | `netops` (UniFi CEF), `wazuh` (Wazuh alerts, 30 days). Splunk's own `_audit` keeps 30 days and `_internal`, `_introspection` and `_metrics` keep 7, each capped at 1 GB since 2026-12-15 |
| Flow collector | Removed on 2026-12-15 with `netfw`. It had failed every poll since 2026-12-09, when its controller login was removed; the script is [archived](../../../Archive/Platforms/Splunk/Enterprise/Scripts/unifi_flow_collector.py) |
| My apps | [unifi_insights](Configuration/unifi_insights/) 1.2.0 (CIM mapping, two dashboards, nine saved searches with five disabled) and [wazuh_insights](Configuration/wazuh_insights/) (dashboard, 5 saved searches), among 65 installed apps, 36 of them disabled since 2026-12-15; the four cloud-only apps have been disabled since [2026-11-12](Documentation/Change%20Records/Cloud%20Apps%20and%20Usage%20Telemetry%20Disabled%20-%202026-11-12.md) |
| Discord | Eight saved searches (four UniFi, four Wazuh) post through the webhook action to the [Discord Alert Bot](../../Discord%20Alert%20Bot/README.md) at `http://192.168.73.2:8080/splunk`, while Splunk runs. The ninth, `UniFi - Internal host blocked repeatedly`, went with the flow feed |
| Premium app | [Enterprise Security](../Enterprise%20Security/README.md) 8.5.1 on the same instance, disabled but installed since 2026-12-15 |

## UniFi data

Two pipelines brought UniFi data in until 2026-12-15, when I removed the flow pipeline, which had been failing since 2026-12-09. They carried different things.

SC4S runs on the same host and receives CEF syslog from the console on port 1514, landing in `netops`. Three products export to it: UniFi Network, UniFi OS and UniFi Protect. That carries events: threat detections with their IPS signature, client connect and disconnect, VPN sessions, admin activity, internet and device health, and camera detections. The field mapping it depends on, including a space-truncation fault and its repair, is in the [UniFi CEF reference](Documentation/UniFi%20CEF%20Reference.md).

Until 2026-12-15, `unifi-flow-collector.service` polled the controller's Traffic Flows API and wrote to `netfw` through HEC. That carries the per-connection records behind the Insights view: action, risk band, matched policy, byte and packet counts, and the destination's domain and region. The script is [unifi_flow_collector.py](../../../Archive/Platforms/Splunk/Enterprise/Scripts/unifi_flow_collector.py) and its unit is [in Configuration](../../../Archive/Platforms/Splunk/Enterprise/Configuration/systemd/unifi-flow-collector.service).

The [unifi_insights](Configuration/unifi_insights) app sits over both. It holds the CIM mapping that populates six ES data models, three Dashboard Studio views, and 11 saved searches: the eight correlation searches from 2026-08-28 and three webhook-only searches added on 2026-09-03. The build is recorded in [UniFi Flow Collection and Insights App - 2026-08-28](Documentation/Change%20Records/UniFi%20Flow%20Collection%20and%20Insights%20App%20-%202026-08-28.md), and the follow-up that restored the UniFi OS and Protect exports and extended the mapping to them is in [UniFi Syslog Export Restored and CIM Coverage Completed - 2026-08-29](Documentation/Change%20Records/UniFi%20Syslog%20Export%20Restored%20and%20CIM%20Coverage%20Completed%20-%202026-08-29.md). On 2026-09-12 I dropped `ubuntu-dev` from the scanning exclusion in `UniFi - Intrusion detection blocked`, where it had been listed by address and so had never matched, in [UniFi Scan Exclusion Correction - 2026-09-12](Documentation/Change%20Records/UniFi%20Scan%20Exclusion%20Correction%20-%202026-09-12.md). On 2026-11-17 the same search's exclusion for Web Infrastructure Servers signatures from the reverse proxy changed from `src_zone="AlphaSec-Access"` to `src="docker-network"`, because Access-A moved into `AlphaSec-Core` with Personal-A and MONITOR-A and a zone exclusion would hide every Core host; `UniFi - Internal host blocked repeatedly` gained Secure, `192.168.50.0/24`. Both changes are in the [Trust Zone Redesign Pass 2](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md) record.

Wazuh alerts arrive from the Universal Forwarder on `security-01` into `wazuh`, and the `wazuh_insights` app puts them on one page; see [Alert Forwarding to Splunk - 2026-08-29](../../Wazuh/Documentation/Change%20Records/Alert%20Forwarding%20to%20Splunk%20-%202026-08-29.md) and [Wazuh Insights App - 2026-08-29](Documentation/Change%20Records/Wazuh%20Insights%20App%20-%202026-08-29.md).

## Records

- [Build Log](Documentation/Build%20Log.md): the 2026-06-28 VM, OS, Splunk and SC4S build
- [VM Specs](Documentation/VM%20Specs.md)
- [UniFi CEF Reference](Documentation/UniFi%20CEF%20Reference.md): field mapping and the space-truncation repair
- [TODO](Documentation/TODO.md)
- [Troubleshooting](Documentation/Troubleshooting/README.md)
- Change records:
  - [UniFi Flow Collection and Insights App - 2026-08-28](Documentation/Change%20Records/UniFi%20Flow%20Collection%20and%20Insights%20App%20-%202026-08-28.md)
  - [Root Filesystem Expansion - 2026-08-29](Documentation/Change%20Records/Root%20Filesystem%20Expansion%20-%202026-08-29.md)
  - [UniFi Syslog Export Restored and CIM Coverage Completed - 2026-08-29](Documentation/Change%20Records/UniFi%20Syslog%20Export%20Restored%20and%20CIM%20Coverage%20Completed%20-%202026-08-29.md)
  - [Wazuh Insights App - 2026-08-29](Documentation/Change%20Records/Wazuh%20Insights%20App%20-%202026-08-29.md)
  - [Discord Delivery for UniFi and Wazuh Alerts - 2026-09-03](Documentation/Change%20Records/Discord%20Delivery%20for%20UniFi%20and%20Wazuh%20Alerts%20-%202026-09-03.md)
  - [UniFi Scan Exclusion Correction - 2026-09-12](Documentation/Change%20Records/UniFi%20Scan%20Exclusion%20Correction%20-%202026-09-12.md)
  - [Cloud Apps and Usage Telemetry Disabled - 2026-11-12](Documentation/Change%20Records/Cloud%20Apps%20and%20Usage%20Telemetry%20Disabled%20-%202026-11-12.md)
  - [Trust Zone Redesign Pass 2 - 2026-11-17](../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%202%20-%202026-11-17.md): the proxy exclusion in `UniFi - Intrusion detection blocked` names `docker-network` instead of the `AlphaSec-Access` zone, and `UniFi - Internal host blocked repeatedly` includes `192.168.50.0/24`
  - [Retention Cut, Flow Feed Removed and Enterprise Security Disabled - 2026-12-15](Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md): Splunk's own retention cut, the broken flow feed and `netfw` removed, Enterprise Security disabled, and the VM moved to Red and shut down
