# SSH Identity Automation

**Created:** 2026-07-14  
**Last updated:** 2026-11-26

I use this project to onboard and rotate SSH public-key identities. Semaphore can launch these files, but the same commands work directly through Ansible.

## Change Boundaries

- Every identity has its own file and target allowlist under `identities/`.
- An identity may select its own POSIX account, authorized-keys path, and OpenSSH restrictions. Other identities keep the host's default key store.
- The public source includes the schema example and `identities/PUBLICATION-NOTICE.md` instead of the environment-specific identity files. The validator detects that layout.
- Onboarding and staging use additive operations and never delete other keys.
- Retirement requires a staged replacement, `operator_verified: true`, successful prechecks on every selected target, and the confirmation phrase `RETIRE <identity-id>`.
- The five Proxmox nodes share one cluster-backed file. Only `grey-server` writes it; the other four independently verify the resulting state.
- The nine retained workload guests connect as `ansible`. Human identities still resolve to their original `root` or administrative-user key stores through passwordless privilege escalation.
- `docker-blue` and `media-01` are supported Linux targets. Their identity allowlists remain explicit, like every other host.
- I removed the retired domain controllers and `obi-pc` from the inventory on 2026-07-27. No Windows host remains in this project.
- I registered `ubuntu-dev` on 2026-08-15. Its key was installed by hand before the project existed, so registration brought an already-present key under management and installed nothing.
- I added `green-server` to the inventory on 2026-08-15. The public copy had drifted from the live one, which had carried the node for some time. The `jedi-pc` and `mac` allowlists caught up with it on 2026-09-07.
- `monitor-01`, `game-01` and `ansible-01` joined the inventory on 2026-09-07 as `linux_ssh_key_hosts`, connecting as `ansible` with `dkadi`'s key store like the other guests. `ansible-01` uses `ansible_connection: local`. Sixteen hosts remain under management after the 2026-09-12 retirement, and the audit for every identity reads `present` on every host in its allowlist.
- I registered `andor-parrotos-pc` on 2026-10-11 with the `jedi-pc` allowlist. It is present on the 15 reachable hosts; `app-01` was parked and still needs it.
- On 2026-11-17, in pass 3 of the trust zone redesign, every identity gained an `authorized_key_options` source restriction: `from="192.168.50.0/24,10.6.0.0/24"` on the four human keys, `from="192.168.40.179"` on `ubuntu-dev` (`192.168.50.179` since it moved to Secure the same afternoon), and `from="192.168.40.39,172.16.0.0/12"` on the new `ssh-mcp` identity, ssh-mcp's own key on 17 hosts. `ubuntu-dev`'s allowlist shrank to the five nodes, `docker-blue`, `monitor-01` and `ansible-01`; I removed its key by hand from the other hosts, because onboarding never deletes. `ansible-control`'s line in the nodes' cluster file got `from="192.168.40.36"` by hand. [Pass 3](../../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/Trust%20Zone%20Redesign%20Pass%203%20-%202026-11-17.md).
- The same evening I removed every source restriction: no identity sets `from=` any more, and `ansible-control` keeps only `no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty`. `ubuntu-dev`'s allowlist is back to Jedi PC's 17 hosts. Keys are not locked to source addresses; the UniFi zones decide who can reach port 22. [SSH Key Source Locks Removed](../../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md).
- On 2026-11-25 I removed the `andor-parrotos-pc` key from all 16 reachable hosts after the Parrot disk was reinstalled with Windows, and archived the identity as `identities/Archive/andor-parrotos-pc.retired-20261125.yml`. `ssh-key-retire.yml` needs a staged replacement, so the removal used a one-off playbook built from `ensure-key-absent.yml`; the Proxmox cluster file needed a hand edit after the pmxcfs error. `app-01` and `hermes-01` were off. [Parrot key removal](../../../../Archive/Platforms/SSH%20MCP/Documentation/Change%20Records/Andor%20Profile%20Moved%20to%20Windows%20-%202026-11-25.md#parrot-key-removal).
- On 2026-11-26 I added the Tailscale subnet routers `ts-router-01` (192.168.85.3) and `ts-router-02` (192.168.85.4) to the inventory, connecting as `ansible` with `dkadi`'s key store, and to the allowlists of `ansible-control`, `jedi-pc`, `mac`, `parrot-os-mac`, `ssh-mcp` and `ubuntu-dev`. Their keys were already in place from the baseline, so the audit for all six identities read `ok=10 changed=0 failed=0` on both. The identity files are gitignored and live only on `ansible-01`. [Full Rollout and Subnet Routers](../../../Tailscale/Documentation/Change%20Records/Full%20Rollout%20and%20Subnet%20Routers%20-%202026-11-26.md#10-ssh-key-automation-and-ssh-mcp).
- `ansible-control`'s allowlist holds the nine guests and no node, on purpose. Its key-store override points at the `ansible` account, which does not exist on a node; the controller reaches the nodes as root through the cluster key file, which the Proxmox group manages as one unit.

## Direct Ansible Commands

Run commands from this directory on `ansible-01`.

```bash
export LANG=C.utf8 LC_ALL=C.utf8
python3 tests/validate_project.py
ansible-playbook playbooks/ssh-key-audit.yml -e ssh_identity=jedi-pc
```

Add an existing key only to the hosts the audit reports missing, by naming them:

```bash
ansible-playbook playbooks/ssh-identity-onboard.yml \
  -e ssh_identity=jedi-pc \
  -e '{"ssh_target_hosts": ["app-01"]}'
```

`ssh_target_group` takes an inventory group. The audit does not create an `ssh_key_missing` group that a later run can use. Passing one gives an empty host list, and the allowlist check stops the play before it reaches a host.

I don't run that onboarding command until I'm ready to test the new host records.

## Rotation Workflow

1. Generate the replacement key on its owner device.
2. Put only the public key in that identity's `rotation.replacement_public_key` field.
3. Stage it with `ssh-key-stage.yml`.
4. Run `ssh-key-verify.yml`, then manually test SSH from my device to every assigned target.
5. Set `rotation.operator_verified: true` only after those owner-device tests pass.
6. Retire the old key with `ssh-key-retire.yml` and the phrase `RETIRE <identity-id>`.
7. After successful retirement, promote the replacement into `current_public_key`, update `fingerprint`, clear `replacement_public_key`, and reset `operator_verified` to `false`.

Example retirement command:

```bash
ansible-playbook playbooks/ssh-key-retire.yml \
  -e ssh_identity=jedi-pc \
  -e 'ssh_retire_confirmation=RETIRE jedi-pc'
```

## Adding a New SSH Device

Copy `identities/_new-device-template.yml.example` to `identities/<device-id>.yml`. Replace its sample values with the public key, verified fingerprint, and approved target list. Set `posix_account`, `authorized_keys_path`, and `authorized_key_options` only when that identity needs a different account or restrictions. Then run the project validator and `ssh-identity-onboard.yml` with that identity ID.

The template is intentionally invalid until edited so an example key can never be deployed by accident.

## Semaphore

`semaphore/task-templates.yml` defines the UI. Every template points to the same repository, inventory, identity files, and playbooks used by the direct commands above.
