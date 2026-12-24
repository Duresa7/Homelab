# Linux Host Baseline Walkthrough

**Created:** 2026-07-20  
**Last updated:** 2026-12-24

## What This Guide Covers

I apply this baseline to every new Linux VM or LXC before it carries a workload. The finish line is a patched host with one administrative account, `dkadi`, that logs in only with a key from one of my five admin devices and gets root through `sudo` without a password. Root cannot log in over SSH, nothing accepts a password over SSH, and time and locale match the rest of the fleet.

## Current Status and Verified Versions

On 2026-12-06 I moved the whole fleet to this model. Before that, `dkadi`'s sudo prompt asked for root's password, and ssh-mcp answered it from stored passwords. I retired ssh-mcp the same day, and a key login as `dkadi` plus passwordless sudo replaced it.

That day I logged in from `ubuntu-dev` as `dkadi` on 19 hosts: the five Proxmox nodes, all eight LXCs and the six running Linux VMs other than `ubuntu-dev` itself. Every login used a key, and `sudo -n id -un` returned `root` on all 19 ([change record](../Platforms/Ansible/Documentation/Change%20Records/dkadi%20Passwordless%20Sudo%20and%20Node%20Accounts%20-%202026-12-06.md)). With password and keyboard-interactive login offered and keys withheld, every one of them answered `Permission denied (publickey)`.

CT 107 `docker-network` is the reference host I copy key files from.

## What You Need

- Hypervisor console access.
- A hostname, address, gateway, DNS server, and time zone.
- The six admin device public keys: `<JEDI_PC_PUBLIC_KEY>`, `<MACBOOK_AIR_PUBLIC_KEY>`, `<ANDOR_PUBLIC_KEY>`, `<UBUNTU_DEV_PUBLIC_KEY>`, `<TITUS_PUBLIC_KEY>` and `<ROOKIE_PUBLIC_KEY>`.
- A password for root, kept for the console only.

## How the Pieces Fit Together

![Linux host baseline hardening steps from fresh guest to workload-ready](../Assets/Diagrams/linux-baseline.svg)

## Walkthrough

### Step 1: Patch the Host

```sh
apt update
apt upgrade -y
```

On an RHEL-family host, use `dnf upgrade -y`. I don't install the workload until the package transaction exits `0`.

### Step 2: Create dkadi With Passwordless Sudo

The username is always `dkadi`, on every host.

```sh
adduser dkadi
usermod -aG sudo dkadi
```

Then write `/etc/sudoers.d/90-dkadi`, mode `0440`, owned by root. Check it with `visudo -cf` at a temporary path before moving it into place, because a sudoers file that does not parse takes sudo away from every account on the host:

```text
dkadi ALL=(ALL:ALL) NOPASSWD: ALL
```

On my fleet `host-access-baseline`'s `sudoers-dkadi-nopasswd.yml` writes this file from `ansible-01`, one host at a time, and proves `sudo -k -n id -un` as `dkadi` returns `root` before it moves on.

The cost is that a stolen admin key is root on its own. I accept that because the keys are the only way in: SSH takes no passwords, and each key lives on one device I control.

### Step 3: Install the Admin Device Keys

Create `/home/dkadi/.ssh/authorized_keys` with one key per line, in this order. The comment on the end of each line names the device, so the file reads without a lookup table:

```text
ssh-ed25519 <JEDI_PC_PUBLIC_KEY> jedi-pc
ssh-ed25519 <MACBOOK_AIR_PUBLIC_KEY> mac-air3-dkadi
ssh-ed25519 <ANDOR_PUBLIC_KEY> andor
ssh-ed25519 <UBUNTU_DEV_PUBLIC_KEY> ai-agent@ubuntu-dev
ssh-ed25519 <TITUS_PUBLIC_KEY> titus-macbook-air
ssh-ed25519 <ROOKIE_PUBLIC_KEY> rookie
```

`jedi-pc` is Jedi PC, `mac-air3-dkadi` is the MacBook Air M3, `andor` is Andor, `ai-agent@ubuntu-dev` is the `ai-agent` account on `ubuntu-dev`, `titus-macbook-air` is the Titus MacBook Air, and `rookie` is Rookie, my MSI laptop. A key my password manager generates has no comment, so I add the device name by hand when I paste it in. Every Linux host carries the same file, which makes a stray key easy to spot with `ssh-keygen -lf`.

Set `/home/dkadi/.ssh` to `0700`, the file to `0600`, and both to `dkadi` ownership. `sshd` refuses a key file that other accounts can write to, and it says so only in its own log.

Jedi PC holds its private key in my password manager's SSH agent, not in a file, so a login from it works from my desktop session with the password manager unlocked and fails from a remote session on that PC, which cannot reach the agent. The Titus MacBook Air's key was made in the password manager too. Andor, `ubuntu-dev` and Rookie keep theirs as files. I test new hosts from `ubuntu-dev`.

### Step 4: Disable Password and Root SSH

Write `/etc/ssh/sshd_config.d/99-hardening.conf`:

```text
PermitRootLogin no
PubkeyAuthentication yes
PasswordAuthentication no
KbdInteractiveAuthentication no
```

Then turn off forwarding in a second file, `/etc/ssh/sshd_config.d/10-no-forwarding.conf`:

```text
AllowAgentForwarding no
X11Forwarding no
```

The name matters. sshd keeps the first value it reads for most settings and loads drop-ins in name order, so a `99-` file loses to a distribution's `50-redhat.conf` or `50-cloud-init.conf`. Leave out the X11 line on a workstation that needs forwarded windows.

Run `sshd -t` before restarting SSH. Keep the console open until a second session connects as `dkadi` with a key.

### Step 5: Give Root a Console Password

Set root's password with `passwd root` and prove it with `su -` from another account. Root cannot log in over SSH after Step 4, so this password is only for the hypervisor console when SSH or sudo is broken. I don't lock root: a locked root and a bad sudoers file together leave no way in short of rebuilding the host.

### Step 6: Set Time and Locale

```sh
timedatectl set-timezone America/New_York
```

Generate `en_US.UTF-8` and make it active through the distribution's locale tools.

## What I Checked After Each Step

From `ubuntu-dev`:

```sh
ssh -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519 dkadi@<host> 'hostname; id; sudo -k -n id -un'
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive dkadi@<host> true
```

On the host:

```sh
sudo sshd -T | grep -E 'permitrootlogin|pubkeyauthentication|passwordauthentication|kbdinteractiveauthentication|allowagentforwarding|x11forwarding'
ssh-keygen -lf /home/dkadi/.ssh/authorized_keys
passwd -S root
timedatectl
locale
```

The expected state is a login as `dkadi` with `sudo` in its groups, `root` from `sudo -n`, `Permission denied (publickey)` for the password attempt, five fingerprints ending in `jedi-pc`, `mac-air3-dkadi`, `andor`, `ai-agent@ubuntu-dev` and `titus-macbook-air`, `permitrootlogin no`, both password methods and both forwarding settings `no`, and root status `P`.

## Troubleshooting and Recovery

If `sshd -t` fails, do not restart SSH. Fix the reported file and line from the console. If the second session can't connect, restore the previous drop-in while the first session remains open.

If `sudo -n` asks for a password, read `/etc/sudoers.d/` as root: a file that sorts after `90-dkadi` can override it, and `visudo -c` names any file that does not parse.

## Known Limits

Windows hosts follow separate records. The five Proxmox nodes carry `dkadi` with the same keys and grant, but they keep root key login for the cluster, so Step 4's `PermitRootLogin no` does not apply to them. The `ansible` account Ansible runs as is set up separately, with its own key and its own passwordless grant.

## Source Records

- [dkadi passwordless sudo and node accounts](../Platforms/Ansible/Documentation/Change%20Records/dkadi%20Passwordless%20Sudo%20and%20Node%20Accounts%20-%202026-12-06.md)
- [docker-network LXC deployment](../Infrastructure/Compute/Galaxy/Documentation/Change%20Records/Docker-Network%20LXC%20Deployment%20-%202026-07-10.md)
- [Media Stack deployment](../Platforms/Media%20Stack/Documentation/Change%20Records/Deployment%20-%202026-07-17.md)
