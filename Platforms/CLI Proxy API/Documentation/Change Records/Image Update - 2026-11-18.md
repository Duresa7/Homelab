# Image Update

**Created:** 2026-11-18  
**Last updated:** 2026-11-18

I updated CLI Proxy API on docker-main from v8.0.77 (`a5e8f69`, built 2026-11-17) to v8.0.78 (`db7f177`, built 2026-11-19 00:28 UTC) using `eceasy/cli-proxy-api:latest`.

The running container had been recreated at 3:00 AM Eastern the same day, on image `sha256:8712adc77fc26b5062667e2e9bc023ea4be2651faab46b10d32e43ac6b40508d`. That time matches [Dockhand](../../../Dockhand/README.md)'s daily 3:00 AM auto-update, so the step from v8.0.69 to v8.0.77 came from that schedule rather than a manual update. A fresh `docker compose pull` then produced image `sha256:904ddc4516f80573704e0c01aef1ce9ed76b1a41f22b3faf93ff1518855b7e89`. I validated `/opt/docker/cli-proxy-api` with `docker compose config --quiet` and recreated only `cli-proxy-api` with `docker compose up -d --no-deps --pull never cli-proxy-api`.

## Verification

- The container runs the pulled image with status `running`, restart count 0, and restart policy `unless-stopped`.
- The startup banner reads `CLIProxyAPI Version: v8.0.78, Commit: db7f177`, and the log reports 6 clients from 6 auth entries, the same count as on 2026-11-13.
- The local root and management page each returned HTTP 200, unauthenticated `/v1/models` returned HTTP 401, and `https://aiproxy.alphasecunited.com/` returned HTTP 200.
- An authenticated `/v1/models` request returned HTTP 200 with 52 models. The key was read from `config.yaml` on the host and never printed.
- The mounted `management.html` still hashes to `9794fba3d3e26ee0172acdde7adb68a27a73a0014edea7aa8ba77037ec6c78d7`, my v1.27.4-homelab.1 build.

I did not run a provider generation request. The previous image `8712adc7…` stays on the host until Dockhand's Monday dangling-image prune and is the rollback target until then. I created no snapshot or backup and changed no configuration files.
