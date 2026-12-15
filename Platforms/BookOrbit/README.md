# BookOrbit

**Created:** 2026-09-28  
**Last updated:** 2026-12-14  

I run BookOrbit on `docker-blue` at [booklore.alphasecunited.com](https://booklore.alphasecunited.com). It replaced BookLore on `docker-main` on 2026-09-28, keeping the existing HTTPS address and NPM upstream, and moved to `docker-blue` on 2026-12-14; see [Move to docker-blue](#move-to-docker-blue---2026-12-14). The table below is the state I verified at the replacement.

| Item | Verified 2026-09-28 |
|---|---|
| Project | `/opt/docker/bookorbit` |
| Application | `bookorbit-app`, v3.1.0, host TCP 6060 to container TCP 3000 |
| Database | `bookorbit-db`, PostgreSQL 18.6 with pgvector, internal TCP 5432 |
| Library | 42 books from `/data/booklore/books`, mounted read/write at `/books` |
| Application data | `/opt/docker/bookorbit/data/app`, owned by UID/GID 1000 |
| Database data | `/opt/docker/bookorbit/data/postgres` |

I verified a fresh login with my standard application account, authenticated file requests for all 42 books through HTTPS, and HTTP 200 from the application. The [migration record](Documentation/Change%20Records/Migration%20from%20BookLore%20-%202026-09-28.md) records the imported data and completed cutover.

The [Compose reference](Configuration/docker-compose.yml) matches the active deployment. Its `.env` stays on the host with mode 0600. `APP_IMAGE` is pinned to `ghcr.io/bookorbit/bookorbit@sha256:1020eef9f004be972ac60e79dd5f416129f0d3d91491b803aa8fa656acb2b6a6`, the digest of the running v3.2.0 image since 2026-10-05. The optional TTS profile is not enabled. Library watching, file metadata writes, and file renaming are disabled.

The direct fallback is `http://192.168.40.39:6060`, which NPM host 10 forwards to since 2026-12-14. Dockhand manages the project on environment 2, `docker-blue`. The Homarr shortcut said BookOrbit until I retired Homarr on 2026-11-01. I removed the old BookLore and MariaDB containers and their Docker network.

I retained the original database at `/data/booklore/mariadb/config` and application data at `/data/booklore/data` on `docker-main` for settings the importer does not support. The original Compose project moved to `/opt/retired/booklore` on `docker-main`; it is no longer an active Dockhand stack. The books stayed at their original path as BookOrbit's active library until the move on 2026-12-14. I created no backup or snapshot.

## Move to docker-blue - 2026-12-14

I stopped the project on `docker-main` and streamed `/opt/docker/bookorbit` and `/data/booklore/books` to `docker-blue` in one `tar` with numeric ownership, the books landing at `/opt/docker/bookorbit/books`. The books read 1,701,533,974 bytes in files on both hosts. I set `BOOKS_HOST_PATH=/opt/docker/bookorbit/books` in the host's `.env`, pulled both images by the digests `docker-main` ran, and started the project. Both containers reported healthy within 30 seconds, the application answered 200 locally and through HTTPS after I pointed NPM host 10 at `192.168.40.39`, the container listed 53 author folders under `/books`, and the database held 55 rows in `books`.

PostgreSQL then warned that all three databases were created with collation version 2.36 while the image provides 2.41. The image digest is the one `docker-main` ran, so the mismatch predates the move: the databases date from an earlier `pg18` image on glibc 2.36. I ran `REINDEX DATABASE` on `bookorbit`, `postgres` and `template1` and then `ALTER DATABASE ... REFRESH COLLATION VERSION` on each. All three now read 2.41, the warning is gone, and `books` still holds 55 rows.

I deleted `/opt/docker/bookorbit` and `/data/booklore/books` from `docker-main` once the move checked out. The BookLore leftovers under `/data/booklore` there are unchanged. [docker-main Apps Moved to docker-blue](../../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/docker-main%20Apps%20Moved%20to%20docker-blue%20-%202026-12-14.md).
