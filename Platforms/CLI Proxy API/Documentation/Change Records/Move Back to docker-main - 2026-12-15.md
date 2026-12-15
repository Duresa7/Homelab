# Move Back to docker-main - 2026-12-15

**Created:** 2026-12-15  
**Last updated:** 2026-12-15

**Date:** 2026-12-15  
**Status:** Complete

I moved CLI Proxy API from CT 108 `docker-blue` on `red-server` back to CT 110 `docker-main` on `grey-server`. It went to `docker-blue` on 2026-12-14 only because Grey was about to stop being a Proxmox node ([move](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md)). I called that off on 2026-12-15, so `docker-main` stays ([backup record](../../../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Pre-Migration%20Backups%20to%20Jedi%20PC%20-%202026-12-15.md#migration-cancelled)).

## Before the switch

`docker-main` had 67G free on its 99G root disk and about 7 GB of its 8 GB of memory available. None of the published ports (8317, 1455, 8085, 11451, 51121, 54545) was in use. The Compose file needed no change. Its `hostname: docker-main` had never changed.

With the service still running on `docker-blue`, I copied two things. The image `cliproxyapi-custom:v8.1.23-homelab.2` went across with `docker save` piped into `docker load`. The build tree `/opt/src/cliproxyapi-custom` went across with `tar --numeric-owner`. A hash of the image's creation time, entrypoint, command and layer digests matched on both hosts. Both build trees held 3,813 files.

## Switch

At 12:47:40 PM I stopped the stack on `docker-blue` with `docker compose down`. I streamed `/opt/docker/cli-proxy-api` to `docker-main` with `tar --numeric-owner`, running the stop as its own command so its output could not enter the pipe. A hash over every file's SHA-256 matched on both hosts. `config.yaml` kept mode 0600 and `auths/` mode 0700, both owned by root. The container started on `docker-main` at 12:48:05 PM, 25 seconds after the stop.

## Verification

On `docker-main`:

- An unauthenticated `/v1/models` returned 401.
- An authenticated request with the configured client key returned 138 models.
- `/management.html` returned 200.

Through NPM, after the repoint below:

- `https://aiproxy.alphasecunited.com/management.html` returned 200.
- An unauthenticated `/v1/models` returned 401, and an authenticated request returned 138 models.
- Plain HTTP returned a 301 redirect.

Prometheus read `probe_success` 1 for `https://aiproxy.alphasecunited.com/`.

In its first minute on `docker-main` the service logged one warning: an OpenAI login's token refresh was rejected with `refresh_token_invalidated`. The container's earlier logs went with `docker compose down`, so I can't tell whether that login had already failed on `docker-blue`. That login needs signing in again from the management page.

## NPM

Through the NPM API I changed proxy host 26 (`aiproxy.alphasecunited.com`) from `192.168.40.39` back to `192.168.40.35`, sending only `forward_host`. On readback it still forwards HTTP to port 8317, is enabled, forces SSL and uses certificate 1. NPM and both containers are in `AlphaSec-Core`, so `Allow Core to Core` carries the path, and no UniFi policy or DNS record changed.

## Clean-up on docker-blue

I removed `/opt/docker/cli-proxy-api` (its config and provider logins included), `/opt/src/cliproxyapi-custom` and the image from `docker-blue`. I began with `shred` on the config and the logins. `auths/` turned out to hold about 17,000 small files in a `.codex-refresh` cache, at roughly one a second, so I stopped it and deleted the rest with `rm -rf`. Overwriting is unreliable on a thin-provisioned SSD volume anyway. I then ran `pct fstrim 108` on `red-server`, which trimmed 7.2 GiB and discarded the freed blocks. `docker-blue` runs seven containers (BookOrbit's two, cAdvisor, Dockhand, Forgejo, `hbbr`, `hbbs`) in 6.9G of 30G.

## Ansible

`fleet-updates` lists `cli-proxy-api` under `docker-main` again, in the repository and in the deployed copy at `/home/ansible/fleet-updates` on `ansible-01`. The validator passed in both places with `11 OS-update hosts, 6 compose hosts, 15 projects`.

## Records updated

- [CLI Proxy API](../../README.md), its [configuration reference](../../Configuration/README.md) and [runbook](../Runbook.md)
- [NPM proxy hosts](../../../Nginx%20Proxy%20Manager/Configuration/internal-proxy-hosts.md)
- [Services](../../../../Operations/Inventory/Galaxy/Services.md)
- [fleet-updates](../../../Ansible/Source/fleet-updates/README.md)

## Open items

- Sign in again to the OpenAI login whose refresh token was invalidated.
