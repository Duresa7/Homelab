# UniFi Network App

**Created:** 2026-12-09  
**Last updated:** 2026-12-09

**Change date:** 2026-12-09  
**Status:** Complete. The app is deployed in Executor Cloud, its account is connected, and read calls reach the gateway  
**Scope:** the `unifi` app in Executor Cloud organization `alphasec-united`, and the catalog UniFi app it replaced

## Outcome

Agents can read and change UniFi Network on Ahsoka Gateway through Executor Cloud, without any path into the home network. The new `unifi` app calls the gateway's official Network API through Ubiquiti's cloud connector at `api.ui.com`, which uses the link the console already keeps to Ubiquiti.

It replaces Executor's catalog UniFi app (`@executor.sh/unifi`), which I had installed earlier the same day. That app reads only the Site Manager API, so it lists consoles, devices and ISP metrics but changes nothing. I removed it with `apps.remove` before creating this one, so the new app could take the `unifi` slug.

## Design

The source is in [Apps/unifi](../../Apps/unifi/index.ts). It pins `apps` 0.0.1-beta.151.

- **Tools:** `liveOpenapiRouter` builds them from Ubiquiti's published definition, `https://developer.ui.com/network/v11.1.61/openapi.json`, pinned to the Network version the gateway runs. All 79 operations import: 43 reads and 36 changes, with none skipped.
- **Target:** `baseUrl` is the connector path for the one console, `https://api.ui.com/v1/connector/consoles/<console-id>/proxy/network/integration`. The repository copy holds a placeholder, because the console ID starts with the console's MAC address.
- **Account:** one app account, `unifi`, shared by every caller. It is a `secrets` method with one field, the UniFi API key. The provider declares `hosts: ["api.ui.com"]` and places the key only as the `x-api-key` header, so app code never holds the value and Executor refuses to send it anywhere else. The definition declares no security scheme, so the app supplies an `apiKey` header scheme through `fallbackSecurity`.
- **Account check:** a read of `/v1/info` through the connector. The account shows as `Ahsoka Gateway · Network 11.1.61`.
- **Approvals:** none, at my choice. Changes run as soon as an agent calls them, like the other Cloud apps under the CLI's automatic approval mode.
- **Icon:** the UniFi logo SVG from Executor's catalog entry, embedded as a data URI.

## Verification

- `executor call tools.unifi.applicationInfo.getInfo` returned `applicationVersion` `11.1.61`.
- An `execute` program listed one site, `Default`, and read its DNS policies: 30, all `A_RECORD`. The Network API's DNS policies are the controller's local DNS records.

## Connector behavior

On the first real changes, the same day ([Retired MCP Leftovers Cleanup](../../../../Archive/Operations/Maintenance/Retired%20MCP%20Leftovers%20Cleanup%20-%202026-12-09.md)), each delete returned HTTP 200 and took effect, but Executor reported a tool failure because it could not read the response body in time. One read also timed out with HTTP 408 from the connector, and succeeded when repeated. After any failure, read the object back before repeating a change.

## What the API does not cover

Compared with the UniFi Network MCP retired on 2026-12-06, the official API has no IPS events or threat-management settings, no port profiles or per-port settings, no port forwards, no traffic routes or static routes, and no client renames, fixed IPs, client groups or forgetting a client. It has no gateway or site settings and no backups, and its VPN and WAN endpoints only read. Those stay in the UniFi interface.
