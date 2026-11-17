# CLI Proxy API Operations Runbook

**Created:** 2026-08-10  
**Last updated:** 2026-11-13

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

The Compose file tracks `eceasy/cli-proxy-api:latest`. To update, I record the currently running image ID and version, then run:

```sh
cd /opt/docker/cli-proxy-api
docker compose pull
docker compose up -d
docker compose ps
```

I repeat the routine check and authenticated model check before treating an update as complete. If the new image fails, I temporarily replace `:latest` with the last known-good digest, run `docker compose up -d`, and repeat the checks before deciding whether to leave that rollback pin in place.

## Management Panel

`management.html` is my own build from [Source/management-panel](../Source/management-panel/README.md), mounted read-only, so an image update never changes it. I build it on ubuntu-dev with the commands in that README and note the SHA-256 of `dist/index.html`.

ubuntu-dev's SSH key is not authorized on docker-main, so docker-main pulls the build. **Since 2026-11-17 this pull is blocked:** `ubuntu-dev` is on Secure (`AlphaSec-Admin`), and Core hosts such as docker-main cannot open connections to it. Until this step is redesigned, add a temporary UniFi allow from `192.168.40.35` to `192.168.50.179` TCP 8765 for the copy and delete it afterwards. On ubuntu-dev, from the panel folder:

```sh
python3 -m http.server 8765 --bind 192.168.50.179 --directory dist
```

On docker-main, as root:

```sh
mkdir -p /root/cpa-panel-stage && cd /root/cpa-panel-stage
curl -sS -o management.html.new http://192.168.50.179:8765/index.html
sha256sum management.html.new
cd /opt/docker/cli-proxy-api
cp -p management.html /root/cpa-panel-stage/management.html.previous
stat -c '%i %s' management.html
cp /root/cpa-panel-stage/management.html.new management.html
stat -c '%i %s' management.html
docker exec cli-proxy-api sha256sum /CLIProxyAPI/static/management.html
curl -s https://aiproxy.alphasecunited.com/management.html | sha256sum
```

I stop the HTTP server once the hash on docker-main matches. The file must be overwritten with `cp`, never replaced with `mv`. A single-file bind mount follows the inode, so after an `mv` the container keeps serving the old file. The two `stat` lines should show the same inode with the new size. The container's copy and the HTTPS response must both carry the build's hash, and the backend serves the new file without a restart. I then sign in at the management page and check that the dashboard quota panel loads by itself. Once that passes, I delete `/root/cpa-panel-stage`.

To go back to a stock panel, I use the same steps with an upstream release asset instead of my build, for example `https://github.com/router-for-me/Cli-Proxy-API-Management-Center/releases/download/v1.27.4/management.html`.

## Rollback

If NPM or UniFi routing fails, direct access remains at `http://192.168.40.35:8317`. I check NPM proxy host ID 26 and UniFi policy `6a7a6060dee8c70a32dec069` against the current upstream before changing either one. The UniFi DNS record `6a7a605fdee8c70a32dec053` continues to point at NPM and does not change when the backend host moves.
