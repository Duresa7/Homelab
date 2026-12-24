# Immich

**Created:** 2026-07-22  
**Last updated:** 2026-12-23

Since 2026-12-19 `immich_server` and `immich_machine_learning` (`v4-cuda`) both run v4.0.0, beside `immich_postgres` on PostgreSQL 19.0 with VectorChord 1.5.0 and `immich_redis` (Valkey 9). [v4.0.0 update and PostgreSQL 19 upgrade](Documentation/Change%20Records/v4.0.0%20Update%20and%20PostgreSQL%2019%20Upgrade%20-%202026-12-19.md).

I run Immich on `docker-main` with the application on TCP 2283 and its library under `/data/immich`. The internal browser path is `https://immich.alphasecunited.com` through Nginx Proxy Manager; direct fallback remains `http://192.168.40.35:2283`. Video transcoding runs on Grey's GTX 1080 Ti through NVENC since 2026-09-05 under the `optimal` policy with H.264 and HEVC accepted, so only sources above 1080p or in an unusual format get a transcoded copy; the server container uses the `nvidia` runtime and the `nvenc` service from Immich's `hwaccel.transcoding.yml`, and the transcoding setting is NVENC with hardware decoding on. The card is Pascal, so B-frames and Temporal AQ stay off in the video transcoding settings. Machine learning runs on the same card through the `release-cuda` image with the `cuda` service from `hwaccel.ml.yml`, using CLIP `ViT-SO400M-16-SigLIP2-384__webli`, the default face model `buffalo_l` at detection score 0.65, recognition distance 0.55, and minimum faces 5, and OCR `PP-OCRv6_medium` since 2026-11-23. The machine-learning service runs the `v2` model revision with one request thread. `PP-OCRv5_server` grew its GPU memory arena past the 11 GiB card on its own, and that failed face and OCR jobs during upload bursts.

Immich has been the only user of the card since I retired Ollama on 2026-12-14 ([App Retirements](../../Operations/Maintenance/App%20Retirements%20-%202026-12-14.md)). `grey-server` owns the NVIDIA kernel modules on driver 580.196.11, unpatched since 2026-12-23 ([record](Documentation/Change%20Records/NVIDIA%20580.196.11%20and%20Boot%20Fix%20-%202026-12-23.md)); 580 is the last branch that supports this Pascal card. [`nvidia-lxc-devices.service`](Configuration/nvidia-lxc-devices.service) creates the device nodes before `pve-guests.service` starts CT 110, which receives the seven NVIDIA character devices through its `dev0` to `dev6` lines and carries matching driver user space; on 2026-12-23 it started CT 110 at boot without help, and the unit matched this copy. `proxmox-default-headers` on Grey lets DKMS build the driver for each new kernel. A driver update means running NVIDIA's `.run` file on Grey and again in CT 110, because the two versions must match. The deployment history is in the archived [Ollama](../../Archive/Platforms/Ollama/README.md) records, where the card was first set up.

**Owner:** Homelab photo and video library

NPM disables request buffering, permits request bodies up to 50,000 MiB, and uses 600-second proxy read, proxy send, and response-send timeouts. UniFi permits only NPM at `192.168.85.2` to the cross-zone TCP 2283 path. The database, Redis, machine-learning service, and storage paths aren't published through NPM.

`.env` sets `IMMICH_VERSION=v4`, so the server and machine-learning images take v4 releases and a pull can't cross into v5. Valkey uses the v4.0.0 release digest of `docker.io/valkey/valkey:9`. PostgreSQL runs Immich's `19-vectorchord1.5.0-upgrade` image, which migrated the PostgreSQL 14 cluster in place to `/data/immich/postgres/19`. The plain `19-vectorchord1.5.0` tag expects a different `PGDATA`, so I kept the upgrade tag. The server mounts `/opt/docker/immich-app/cache` at `/cache`.

## Layout

- `Configuration/` holds the live `docker-compose.yml` and the release `hwaccel.transcoding.yml` and `hwaccel.ml.yml` from `/opt/docker/immich-app`, and `nvidia-lxc-devices.service` from `/etc/systemd/system/` on `grey-server`. The `.env` file with the database password stays on `docker-main` only.
- `Documentation/` holds the retained storage migration and the dated change records.

## Records

- [Internal HTTPS onboarding](../Nginx%20Proxy%20Manager/Documentation/Change%20Records/Internal%20HTTPS%20Service%20Onboarding%20-%202026-07-22.md)
- [Storage migration from WD Red Plus to Toshiba](Documentation/Change%20Records/Storage%20Migration%20from%20WD%20Red%20Plus%20to%20Toshiba%20-%202026-05-28.md)
- [GTX 1080 Ti NVENC transcoding](Documentation/Change%20Records/GTX%201080%20Ti%20NVENC%20Transcoding%20-%202026-09-05.md)
- [GTX 1080 Ti CUDA machine learning](Documentation/Change%20Records/GTX%201080%20Ti%20CUDA%20Machine%20Learning%20-%202026-09-05.md)
- [Facial recognition model research](Documentation/Facial%20Recognition%20Model%20Research%20-%202026-09-05.md)
- [Facial recognition threshold tuning](Documentation/Change%20Records/Facial%20Recognition%20Threshold%20Tuning%20-%202026-09-05.md)
- [Storage footprint review and transcode policy](Documentation/Change%20Records/Storage%20Footprint%20Review%20and%20Transcode%20Policy%20-%202026-09-05.md)
- [Compose configuration](Configuration/docker-compose.yml), [hardware transcoding overlay](Configuration/hwaccel.transcoding.yml), and [machine learning overlay](Configuration/hwaccel.ml.yml)
- [v3.4.2 update and OCR GPU memory fix](Documentation/Change%20Records/v3.4.2%20Update%20and%20OCR%20GPU%20Memory%20Fix%20-%202026-11-23.md)
- [v4.0.0 update and PostgreSQL 19 upgrade](Documentation/Change%20Records/v4.0.0%20Update%20and%20PostgreSQL%2019%20Upgrade%20-%202026-12-19.md)
- [NVIDIA 580.196.11 and boot fix](Documentation/Change%20Records/NVIDIA%20580.196.11%20and%20Boot%20Fix%20-%202026-12-23.md)
- [2026-09-03 container image updates](../../Operations/Maintenance/Container%20Image%20Updates%20-%202026-09-03.md)

I verified the 3.2.0 update on 2026-09-11: all four containers healthy, HTTPS returning 200, and the CUDA container still seeing the GTX 1080 Ti. [Update record](Documentation/Change%20Records/Compose%20Update%20to%203.2.0%20-%202026-09-11.md).
