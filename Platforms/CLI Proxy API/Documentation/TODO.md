# CLI Proxy API TODO

**Created:** 2026-08-10  
**Last updated:** 2026-11-26

- [ ] **Clear the `codex` configuration warning.** On 2026-11-13 the container logged `unrecognized configuration section "codex" commented out during v8 migration` 48 times in an hour, and `config.yaml` still has a top-level `codex:` key at line 185. I need to check what v8.0.69 expects in its place before editing the file. [Change record](Change%20Records/Management%20Panel%20Redesign%20-%202026-11-13.md#open-items).
- [ ] **Merge upstream panel releases by hand.** The panel is my v1.27.4-homelab.4 build and no longer follows upstream on its own. When upstream ships a release worth taking, I merge it into [Source/management-panel](../Source/management-panel/README.md#taking-a-new-upstream-release) and redeploy.

The container, provider state, authenticated model path, internal DNS, NPM route, TLS certificate, firewall path and restart policy are complete and verified. I moved the deployment to `docker-main` on 2026-08-19 and removed its old files from `ubuntu-dev` after the production route passed.
