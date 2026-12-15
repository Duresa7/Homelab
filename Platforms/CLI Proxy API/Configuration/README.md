# CLI Proxy API Configuration

**Created:** 2026-08-10  
**Last updated:** 2026-12-14

The live Compose project is `/opt/docker/cli-proxy-api` on `docker-blue`, since 2026-12-14. This folder contains only safe, reader-editable references.

## Files

- `docker-compose.yml` mirrors the deployed service definition byte for byte. The image is built on the host from my private `CLIProxyAPI-Custom` repository and exists only there, on `docker-blue` since 2026-12-14, so the file sets `pull_policy: never`, and the `dockhand.update: "false"` label keeps Dockhand's scheduled updates away from it. The management panel is compiled into the image, so nothing is mounted over it. The container's `hostname: docker-main` stayed unchanged in the move.
- `npm-advanced.conf` mirrors the Advanced configuration on NPM proxy host ID 26.

I do not version the live `config.yaml` or anything under `auths/` because those paths contain API, management, or provider credentials.
