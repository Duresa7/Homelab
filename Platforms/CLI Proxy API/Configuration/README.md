# CLI Proxy API Configuration

**Created:** 2026-08-10  
**Last updated:** 2026-12-15

The live Compose project is `/opt/docker/cli-proxy-api` on `docker-main`, again since 2026-12-15 after a day on `docker-blue`. This folder contains only safe, reader-editable references.

## Files

- `docker-compose.yml` mirrors the deployed service definition byte for byte. The image is built on the host from my private `CLIProxyAPI-Custom` repository and exists only there, on `docker-main`, so the file sets `pull_policy: never`, and the `dockhand.update: "false"` label keeps Dockhand's scheduled updates away from it. The management panel is compiled into the image, so nothing is mounted over it. The container's `hostname: docker-main` stayed unchanged through both moves.
- `npm-advanced.conf` mirrors the Advanced configuration on NPM proxy host ID 26.

I do not version the live `config.yaml` or anything under `auths/` because those paths contain API, management, or provider credentials.
