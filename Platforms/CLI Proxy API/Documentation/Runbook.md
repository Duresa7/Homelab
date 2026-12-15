# CLI Proxy API Operations Runbook

**Created:** 2026-08-10  
**Last updated:** 2026-12-15

## Routine Check

I run these commands on `docker-main` from the live project:

```sh
cd /opt/docker/cli-proxy-api
docker compose ps
docker inspect -f 'status={{.State.Status}} restart={{.HostConfig.RestartPolicy.Name}}' cli-proxy-api
curl -sS -o /dev/null -w 'root=%{http_code}\n' http://127.0.0.1:8317/
curl -sS -o /dev/null -w 'management=%{http_code}\n' http://127.0.0.1:8317/management.html
curl -sS -o /dev/null -w 'unauthenticated_models=%{http_code}\n' http://127.0.0.1:8317/v1/models
curl -sS -o /dev/null -w 'https=%{http_code}\n' https://aiproxy.alphasecunited.com/
```

The expected baseline is a running container with restart policy `unless-stopped`, HTTP `200` for the root and management page, HTTP `401` for the unauthenticated model request, and HTTP `200` through the internal HTTPS name.

## Start, Stop, and Restart

```sh
cd /opt/docker/cli-proxy-api
docker compose start
docker compose stop
docker compose restart
docker compose ps
```

After a restart I test the local listener, the internal HTTPS route, and one authenticated API request. I also confirm that the provider authentication files still exist before expecting models.

## Provider Authentication

On 2026-11-13 the `auths/` directory held 11 files and one subdirectory, and the container log reported `6 clients (6 auth entries ...)`. Adding a provider means repeating the login flow below.

I use `https://aiproxy.alphasecunited.com/management.html`, supply the existing management credential without placing it in a command or this repository, and complete the chosen provider's login flow. I then verify that a new file exists under `auths/` without reading its contents and that an authenticated `/v1/models` request returns the expected models.

## Logs

```sh
cd /opt/docker/cli-proxy-api
docker compose logs --no-color --tail=200 cli-proxy-api
```

I do not copy bearer tokens, API keys, management credentials, OAuth callback values, or provider files into evidence or documentation.

## Update

The image is built from my private `CLIProxyAPI-Custom` repository, which carries the backend and the panel as git subtrees of their upstream projects. To update, I pull upstream into that repository, run the backend and panel tests, and commit. Then I copy the committed tree to `docker-main` from the repository on ubuntu-dev:

```sh
git archive --format=tar HEAD | ssh dkadi@192.168.40.35 'sudo rm -rf /opt/src/cliproxyapi-custom && sudo mkdir -p /opt/src/cliproxyapi-custom && sudo tar -x -C /opt/src/cliproxyapi-custom'
```

On `docker-main`, as root, I build with the next tag, for example `v8.1.23-homelab.3`:

```sh
cd /opt/src/cliproxyapi-custom
docker build -t cliproxyapi-custom:v8.1.23-homelab.3 --build-arg VERSION=v8.1.23-homelab.3 --build-arg COMMIT=<YOUR_COMMIT> .
```

I set that tag on the `image:` line of `/opt/docker/cli-proxy-api/docker-compose.yml`, run `docker compose up -d`, and repeat the routine check and an authenticated model request. The container log's first line names the version and commit. To roll back, I put the previous tag back on the `image:` line and run `docker compose up -d` again, which works for as long as I keep that image.

Dockhand does not manage this stack. The `dockhand.update: "false"` label keeps its scheduled updates off the container, and `pull_policy: never` stops Compose from looking for the local image in a registry.

## Management Panel

The panel is compiled into the image, so it changes only through a new build as described under Update. The backend never downloads a panel from GitHub and serves its built-in copy at `/management.html`.

## Rollback

If NPM or UniFi routing fails, direct access remains at `http://192.168.40.35:8317`. I check NPM proxy host ID 26 against the current upstream before changing it; since 2026-12-14 `Allow Core to Core` carries the NPM path, and the dedicated policy `6a7a6060dee8c70a32dec069` is no longer in the live list. The UniFi DNS record `6a7a605fdee8c70a32dec053` continues to point at NPM and does not change when the backend host moves.
