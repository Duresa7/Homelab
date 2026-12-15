# docker-admin Provisioning

**Created:** 2026-11-19  
**Last updated:** 2026-11-19

**Implementation date:** 2026-11-19, about 2:15 PM to 2:45 PM Eastern  
**Status:** Complete. The host carries the Linux host baseline with a `dkadi` `NOPASSWD` exception, Docker Engine 29.10.0, node_exporter, cAdvisor and the Wazuh agent. No workload runs on it yet.  
**Affected systems:** `grey-server` (new VM 114 `docker-admin`), UniFi Network (one firewall policy, one client reservation), five Ansible projects and seven identity files on `ansible-01`, Prometheus on `monitor-01`, the Wazuh manager on `security-01`, ssh-mcp on `docker-blue`

I built `docker-admin` as a headless Docker host on Secure (VLAN 50), the `AlphaSec-Admin` zone my admin devices and `ubuntu-dev` sit in. It is VM 114 on Grey at `192.168.50.180`, Ubuntu 26.04.1 LTS from the Ubuntu cloud image with a NoCloud seed, then taken through the baseline from `ansible-01`.

## Decisions

- **No desktop environment, and no RustDesk.** RustDesk shares a graphical session, and its Linux headless mode still needs a desktop installed to draw one. I kept the VM headless and reach it over SSH only. `dpkg -l` finds none of `xserver-xorg-core`, `gnome-shell`, `xfce4-session`, `gdm3` or `lightdm`.
- **No Dockhand or Hawser.** The host is not a Dockhand environment.
- **`dkadi` sudo without a password.** `/etc/sudoers.d/90-dkadi` reads `dkadi ALL=(ALL:ALL) NOPASSWD: ALL`, the same exception `media-01` carries. A stolen `dkadi` key here is root here, and I accept that. `00-rootpw` and `90-ansible` are unchanged, so root's password still exists and still answers `su`.
- **Size.** 4 cores, a fixed 6 GiB with ballooning off, 100 GiB on Grey's NVMe `local-lvm`. Before the build Grey had 34 GiB of memory available and `local-lvm` was 32.09% used.
- **Ubuntu 26.04.1 LTS, from the cloud image.** It is the current LTS and the release `ubuntu-dev` runs. The cloud image with a NoCloud seed boots straight into a configured system, so the GRUB `sendkey` step the server-ISO autoinstall needed on `e2b-01` goes away. I took `resolute-server-cloudimg-amd64.img` build 20261108 rather than template 9000, which predates the 26.04 release.
- **VM 114.** No record mentions 114. 103 and 113 were free but belonged to `win11-dev` and `e2b-01`, and reusing them would make older records ambiguous.
- **`192.168.50.180`, static with a UniFi reservation,** the `ubuntu-dev` pattern, because a firewall policy and the Prometheus targets name the address.

## 1. Image, seed and VM

On Grey I downloaded the cloud image and `sha256sum -c` against the line in Ubuntu's `SHA256SUMS` returned `OK` (qcow2, 3.5 GiB virtual).

[build-docker-admin-seed.sh](../../../../../../Infrastructure/Compute/Galaxy/Scripts/build-docker-admin-seed.sh) rendered [user-data.yaml](../../Configuration/docker-admin/user-data.yaml) with the `ai-agent@ubuntu-dev` key and the `ansible-control` key, wrote it with [network-config.yaml](../../Configuration/docker-admin/network-config.yaml) to `/root/docker-admin-seed` on Grey, and built `docker-admin-seed.iso` (volume label `CIDATA`). The seed creates `dkadi` in `sudo` with `ai-agent@ubuntu-dev` and a locked password, creates `ansible` with the controller key and `90-ansible`, writes `99-hardening.conf` and `10-no-forwarding.conf`, installs `qemu-guest-agent`, upgrades every package, and touches `/etc/cloud/cloud-init.disabled` as its last command.

The script took the controller key from a copy in `/tmp` on `ansible-01` and checked only its comment, so anyone with a login there could have swapped in a different key before the copy was read. Afterwards I compared the key in `ansible`'s `authorized_keys` on `docker-admin` with `/home/ansible/.ssh/id_ed25519.pub` on `ansible-01`: the fingerprints match, and it is the file's only line. The script now requires the copy to be a regular file owned by `ansible`, and refuses to run unless its fingerprint matches `CONTROLLER_FP`, which I read from the real file before each run.

```sh
qm create 114 --name docker-admin --machine q35 --bios ovmf \
  --efidisk0 local-lvm:1,efitype=4m,pre-enrolled-keys=0 --cpu host --sockets 1 --cores 4 --numa 0 \
  --memory 6144 --balloon 0 --ostype l26 --agent 1 --scsihw virtio-scsi-single \
  --net0 virtio,bridge=vmbr0,firewall=1,tag=50 --onboot 1 --vga std --serial0 socket
qm set 114 --scsi0 local-lvm:0,import-from=/var/lib/vz/template/cloudimg/resolute-server-cloudimg-amd64.img,discard=on,iothread=1,ssd=1
qm disk resize 114 scsi0 100G
qm set 114 --ide2 local:iso/docker-admin-seed.iso,media=cdrom --boot order=scsi0
```

The guest agent answered 50 seconds after `qm start 114` and reported `ens18` at `192.168.50.180`. `/var/lib/cloud/data/result.json` showed `DataSourceNoCloud [seed=/dev/sr0]` and no errors. The root filesystem had grown to 96 GB, `nproc` read 4 and `free -m` 5,852 MiB.

The seed gave the controller key a `from="192.168.40.36"` prefix, copied from the `e2b-01` seed. That lock was dropped fleet-wide on 2026-11-17 ([SSH Key Source Locks Removed](../../../../../../Infrastructure/Network/UniFi/Documentation/Change%20Records/SSH%20Key%20Source%20Locks%20Removed%20-%202026-11-17.md)), and `ssh-identity-onboard.yml` rewrote the line without it in step 3. The tracked seed now matches: the four `no-*` options and no address.

## 2. UniFi

| Change | Result |
|---|---|
| New policy `Allow monitor-01 to docker-admin exporters` (`ebe8b0a0-c75d-4a94-9738-017884eb54fa`) | ALLOW, TCP IPv4, `192.168.73.2` in `AlphaSec-Core` to `192.168.50.180` ports `9100,9101` in `AlphaSec-Admin`, logging on, return traffic on, index 10002. Modelled on `Allow monitor-01 to ubuntu-dev node exporter` |
| Client reservation | Fixed IP `192.168.50.180`, name `docker-admin`. `unifi_list_clients` read back `fixed_ip 192.168.50.180`, hostname and name `docker-admin`, wired, online |

Nothing else was needed. `Allow Automation SSH to Admin` already lets `docker-blue` and `ansible-01` reach port 22 in `AlphaSec-Admin`, my Secure devices reach it on the same VLAN, and `Allow Admin to AlphaSec-Security` covers the Wazuh agent's connection to `security-01`. Grey's port already carries VLAN 50 since the `ubuntu-dev` move. I took the host keys through the guest agent instead of `ssh-keyscan`, so UniFi's `EMERGING_SCAN` signature had nothing to trip on.

## 3. Linux baseline

On `ansible-01` I added `docker-admin` to `host-access-baseline` (`ai_agent_targets`), `ssh-key-automation`, `monitoring-exporters` (`node_exporter_targets`, `cadvisor_targets`), `fleet-updates` (`os_update_targets`) and `wazuh-agent-deployment` (`wazuh_agent_targets`), and to all seven identity files' target lists. The repository's copies of the first three projects' inventories and validators were byte-identical to `ansible-01`'s before the change, so I copied the edited files over. `fleet-updates` on `ansible-01` still lists the retired NetBird project that the repository dropped, so there I inserted the one host and left the rest alone. Validators on `ansible-01`: `12 ai-agent hosts`, `10 node_exporter hosts, 9 cAdvisor hosts`, `7 identities, 18 supported hosts`, `13 OS-update hosts, 6 compose hosts, 22 projects`.

From `ansible-01`:

- [docker-admin-prep.sh](../../../../../../Infrastructure/Compute/Galaxy/Scripts/docker-admin-prep.sh) through the `script` module: `full-upgrade` with `--force-confold` had nothing left after cloud-init's upgrade; `fwupd`, `libfwupd3` and `snapd` stayed back by phasing. It set `sudo` to `/usr/bin/sudo.ws`, kept `America/New_York` and `en_US.UTF-8`, set the homes to `0700` and `DIR_MODE=0700`, `HOME_MODE 0700`, and reported `reboot_required=yes`.
- `ai-agent-account.yml`: `account=present keys=1 sshd_password_auth=no sshd_allowlist=none`.
- `account-passwords.yml`: `root=P root_auth=ok dkadi_groups=dkadi sudo dkadi_auth=ok`.
- `sudoers-rootpw.yml`: `visudo=ok rootpw_in_force=ok rootpw_accepted=ok loginpw_refused=ok`. It ran before `90-dkadi` existed, so the login-password refusal is a real test.
- `ssh-identity-onboard.yml` for `jedi-pc`, `mac`, `andor-parrotos-pc`, `parrot-os-mac`, `ubuntu-dev`, `ssh-mcp` and `ansible-control`: `failed=0` each, `changed=0` for `ubuntu-dev` because the seed had written it.
- `90-dkadi` through `ansible.builtin.copy` with `validate="visudo -cf %s"`: `CHANGED`; `visudo -c` passed and `sudo -n id -un` as `dkadi` returned `root`.

The three account plays read a mode-`0600` vars file in `~/staging` on `ansible-01`, staged from my password manager. I shredded it after the last play, and the local copy on `ubuntu-dev` before that.

## 4. Docker

[install-docker-admin-docker.sh](../../../../../../Infrastructure/Compute/Galaxy/Scripts/install-docker-admin-docker.sh) added Docker's apt repository for `resolute` and installed `docker-ce`, `docker-ce-cli`, `containerd.io`, `docker-buildx-plugin` and `docker-compose-plugin`, and put `dkadi` in the `docker` group. It read back Engine `29.10.0`, matching the repository's candidate `5:29.10.0-1~ubuntu.26.04~resolute`, Compose `5.8.0`, Buildx `v0.39.0` and containerd `v2.4.2`. `docker run --rm hello-world` printed `Hello from Docker!` and I removed the image. `ai-agent` is not in the `docker` group, since that group is root-equivalent and `ai-agent` holds no sudo on a baseline host.

## 5. Monitoring

- `monitoring-exporters`: `node-exporter.yml` `ok=21 changed=8 failed=0`, `cadvisor.yml` `ok=14 changed=3 failed=0`.
- Prometheus on `monitor-01`: the live `prometheus.yml` matched the [tracked copy](../../../../../../Platforms/Prometheus/Configuration/prometheus-config/prometheus.yml) by SHA-256. I added `192.168.50.180:9100` to the `node` job and `192.168.50.180:9101` to `cadvisor`, both labelled `host: docker-admin, role: docker`, checked the file with `promtool check config` (`SUCCESS`), moved it into place and sent `HUP`. The targets API showed both `up`, 49 of 51 targets up overall; the two down are `app-01`, which is off. After the reboot `up{host="docker-admin"}` read `1` for both jobs.
- Wazuh: `wazuh-agent-deployment` `deploy.yml` with `wazuh_agent_version=4.14.10-1`, the manager's `dpkg-query` version. The `ssh` app call timed out at about 60 seconds while the play kept running, so I did not capture its recap. `wazuh-agent` 4.14.10-1 was `active` on the host and `agent_control -l` on `security-01` lists `ID: 023, Name: docker-admin, IP: any, Active`.

## 6. ssh-mcp

The live `config.unpinned.toml`, `Dockerfile` and `docker-compose.yml` on `docker-blue` matched the tracked files by SHA-256. I added profile `docker_admin` to [config.toml](../../../../../Platforms/SSH%20MCP/Configuration/config.toml) as `dkadi` with ssh-mcp's own key `/keys/ssh-mcp-docker-blue`, and no sudo password because `dkadi` needs none. I appended the host's three public keys, taken through the guest agent, to `/opt/docker/ssh-mcp/known_hosts`, ran the install script (`profiles: 26`, `pins: 26`, `sudo passwords: 12`) and sent `HUP`. The log printed `Profiles: added docker_admin.` The same three keys went into `ansible`'s `known_hosts` on `ansible-01` and `ai-agent`'s on `ubuntu-dev`.

Host key fingerprints: ED25519 `SHA256:RzPb3jrfuRLc…`, ECDSA `SHA256:V6hKaiEoDXIJ…`, RSA `SHA256:kNhEeaBCbm5W…`.

## 7. Cleanup and reboot

I deleted `ide2` from VM 114, the seed ISO, `/root/docker-admin-seed` and the downloaded cloud image on Grey, and the staged scripts and key copies in `/tmp` on `ansible-01` and `docker-blue`. `qm reboot 114` brought the guest back on kernel `7.0.0-44-generic` with no reboot pending.

## 8. Verification

[verify-docker-admin.sh](../../../../../../Infrastructure/Compute/Galaxy/Scripts/verify-docker-admin.sh) through ssh-mcp's `privileged-command` on profile `docker_admin`, after the reboot:

| Check | Result |
|---|---|
| OS | Ubuntu 26.04.1 LTS, kernel `7.0.0-44-generic`, 4 CPUs, 5,852 MiB, `/` 96G with 93G free |
| `dkadi` | in `sudo` and `docker`; `sudo -n id -un` returns `root` |
| `ai-agent` | `User ai-agent is not allowed to run sudo on docker-admin.` |
| `ansible` | `sudo -n true` exit 0 |
| `rootpw` | listed in `sudo -l -U dkadi` Defaults |
| `passwd -S` | root `P`, `dkadi` `P`, `ai-agent` `P`, `ansible` `L` |
| sshd | `permitrootlogin no`, `pubkeyauthentication yes`, `passwordauthentication no`, `kbdinteractiveauthentication no`, `x11forwarding no`, `allowagentforwarding no` |
| sudoers.d | `00-rootpw`, `90-ansible`, `90-dkadi`, all `0440` |
| `dkadi` keys | `ai-agent@ubuntu-dev`, `jedi-pc`, `mac-air3-dkadi`, `andor-parrotos-pc`, `parrot-os-mac`, `ssh-mcp@docker-blue` |
| `ansible` key | `ansible-control`, options `no-agent-forwarding,no-port-forwarding,no-X11-forwarding,no-pty` |
| `ai-agent` key | `ai-agent@ubuntu-dev` |
| cloud-init | disabled |
| Time, locale | `America/New_York`, `NTPSynchronized=yes`, `LANG=en_US.UTF-8` |
| Homes | all three `0700` |
| sudo | `/usr/bin/sudo.ws` |
| Desktop packages | none installed |
| Docker | `29.10.0`, Compose `5.8.0`; container `cadvisor` running |
| Services | `ssh`, `docker`, `containerd`, `wazuh-agent`, `qemu-guest-agent` active |
| Listeners | 22, 9100, 9101, and the local resolver |
| Network | `ens18` `192.168.50.180/24`, gateway and resolver `192.168.50.1` |

`ssh dkadi@192.168.50.180` from `ubuntu-dev` returned `docker-admin` and `dkadi`, and `ansible@192.168.50.180` from `ansible-01` returned `root` through `sudo -n`. The `jedi-pc`, `mac`, `andor-parrotos-pc` and `parrot-os-mac` keys are installed, but I did not log in from those machines.

On Grey afterwards `qm config 114` showed `boot: order=scsi0`, `onboot: 1` and no `ide2`.

## Left open

- Logging in once from Jedi PC and the MacBook Air, which I did not test here.
- Pre-existing drift on `ansible-01`: `fleet-updates` still listed `netbird` for `docker-network`, and `wazuh-agent-deployment` still listed the destroyed `e2b-01`. I fixed both later the same day, and `fleet-updates` there now matches the repository ([NetBird follow-up](../../../../../Platforms/Netbird/Documentation/Change%20Records/Retirement%20-%202026-11-12.md#follow-up---2026-11-19), [E2B retirement](../../../../../Platforms/E2B/Documentation/Change%20Records/Retirement%20-%202026-11-17.md)).
- The Linux Host Baseline Standard's step 5 still describes the `from=` restriction that the 2026-11-17 decision removed.
