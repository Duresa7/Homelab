# CLI Proxy API TODO

**Created:** 2026-08-10  
**Last updated:** 2026-12-15

- [ ] **Clear the `codex` configuration warning.** On 2026-11-13 the container logged `unrecognized configuration section "codex" commented out during v8 migration` 48 times in an hour, and `config.yaml` still has a top-level `codex:` key at line 185. I need to check what v8.0.69 expects in its place before editing the file. [Change record](Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md#open-items).
- [ ] **Sign in again to the OpenAI login whose refresh token was invalidated.** The container logged `refresh_token_invalidated` for it on 2026-12-15, right after the [move back to docker-main](Change%20Records/Move%20Back%20to%20docker-main%20-%202026-12-15.md).
- [ ] **Merge upstream releases by hand.** The image is my own build and no longer follows upstream on its own. When upstream ships a backend or panel release worth taking, I pull it into my private `CLIProxyAPI-Custom` repository and rebuild, as the [runbook](Runbook.md#update) describes.

The container, provider state, authenticated model path, internal DNS, NPM route, TLS certificate, firewall path and restart policy are complete and verified. I moved the deployment to `docker-main` on 2026-08-19 and removed its old files from `ubuntu-dev` after the production route passed.
