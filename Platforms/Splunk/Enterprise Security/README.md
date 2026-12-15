# Splunk Enterprise Security

**Created:** 2026-09-25  
**Last updated:** 2026-12-15

I run Splunk Enterprise Security 8.5.1 as the premium SIEM app on the [Splunk Enterprise](../Enterprise/README.md) 10.4.0 instance on `splunk-siem` (`192.168.72.3`). I installed it through Splunk Web on 2026-07-02 under the nonprofit donation license; the version was read from `app.conf` on 2026-09-24.

| Item | Value |
|---|---|
| State | Disabled but installed since 2026-12-15: its 26 apps carry `state = disabled`, and the CIM data model accelerations it switched on are off. `splunk-siem` itself is shut down ([record](../Enterprise/Documentation/Change%20Records/Retention%20Cut%2C%20Flow%20Feed%20Removed%20and%20Enterprise%20Security%20Disabled%20-%202026-12-15.md)) |
| Data | UniFi CEF mapped to CIM by `unifi_insights`; six data models carry UniFi data. The flow records went with the `netfw` index on 2026-12-15 |
| Detection | Until 2026-12-15, eight UniFi correlation searches wrote notables to Incident Review. Two of them are deleted, five are disabled, and the two that also post to Discord carry `action.notable = 0` |
| Open work | Roles and capabilities, Risk-Based Alerting, and file-integrity alerts once more Wazuh agents have real watches ([TODO](Documentation/TODO.md)) |

Work that touches both products is recorded under Enterprise and cross-linked from the ES TODO.

## Records

- [Install Log](Documentation/Build%20Log.md)
- [TODO](Documentation/TODO.md)
- [Troubleshooting](Documentation/Troubleshooting/README.md)
