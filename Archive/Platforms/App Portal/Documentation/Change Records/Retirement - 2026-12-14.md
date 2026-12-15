# App Portal Retirement - 2026-12-14

**Created:** 2026-12-14  
**Last updated:** 2026-12-14

**Date:** 2026-12-14  
**Status:** Complete on the server; the ObiPC client, the Action1 API credential and the stored secrets are open

I deleted App Portal from `docker-main` at about 7:49 PM EST, while clearing the host ahead of [Grey's move to bare-metal Ubuntu](../../../../../Infrastructure/Compute/Galaxy/Documentation/Grey%20Server%20Bare-Metal%20Ubuntu%20Research%20-%202026-12-14.md). Its last enrolled machines were `HQ-WS001`, destroyed earlier that day, and `ObiPC`, unreachable since 2026-09-24. I kept no backup: the SQLite catalog, the device enrollments and the job history are gone. The source stays in the public [Duresa7/app-portal](https://github.com/Duresa7/app-portal) repository, and this folder keeps the deployment records and the Compose and catalog references.

## Removal

| Owner | Change and observed result |
|---|---|
| `docker-main` | `docker compose -p deploy -f compose.yaml -f compose.override.yaml down -v --rmi all` in `/opt/docker/app-portal/deploy` removed the `app-portal` container, the `deploy_default` network, the `deploy_app-portal-data` volume (274.4 kB) and the `ghcr.io/duresa7/app-portal-server:0.6.0` image. I deleted `/opt/docker/app-portal`, which held `server.env` with the Action1 API credential, and `/root/app-portal-pre-0.6.0/`, the pre-upgrade database copy the README listed as never removed. No container, volume or image of App Portal remains. |
| Nginx Proxy Manager | Deleted proxy host 32, `appportal.alphasecunited.com`, through the API; it returned `true`, the API listed 18 hosts, and `nginx -t` passed. |
| UniFi DNS | Deleted the `appportal` A record (`d87964d1-1e7f-4b5d-b8d8-0ad936525677`). The delete reported the connector's body error, a list read then timed out with 408, and a second read listed 24 records without it. |
| UniFi firewall | Deleted `Allow docker-main to Identity LDAPS` (`5e8f3d6f-0725-48b7-9752-c830044b1718`), TCP 636 from `192.168.40.35` to `AG-Domain-Controllers`, which App Portal's directory sign-in used. Forgejo, the only other app on the host with a login, lists no authentication source. The delete reported the connector's body error; a read of the full list returned 63 user-defined policies without it. |
| Ansible | Removed the `deploy` project and its two-file override from `fleet-updates`; see the [move record](../../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md). |
| Prometheus | No change. App Portal never had a probe. |
| Records | Moved the platform folder to `Archive/Platforms/App Portal/` and updated the platform and archive indexes, the root README, TODO and COMPLETED lists, the Action1 page, the Active Directory backlog item about Steam in the catalog, and the NPM, DNS, firewall and services inventories. |

`https://appportal.alphasecunited.com` no longer resolves.

## Open items

- I still need to uninstall the App Portal client and its `AppPortalAgent` service, which runs as `LocalSystem`, from `ObiPC`.
- I still need to revoke the Action1 API credential I created for App Portal on 2026-09-19 under Configuration, API Credentials, and delete the Action1 API item and the device-token items from my password manager.
- The `ghcr.io/duresa7/app-portal-server` package and the repository stay on GitHub. The root TODO's `WINDOWS_RUNNER` item for that repository is unchanged.
