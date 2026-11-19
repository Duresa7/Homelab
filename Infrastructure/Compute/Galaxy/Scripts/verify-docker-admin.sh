#!/bin/sh
# Read back docker-admin against the Linux Host Baseline Standard, with the
# media-01-style dkadi NOPASSWD exception, plus Docker and the agents. Run as root.
echo "uptime: $(uptime -p) kernel=$(uname -r) os=$(. /etc/os-release; echo $PRETTY_NAME)"
echo "id dkadi: $(id dkadi)"
echo "dkadi sudo -n: $(su -s /bin/sh dkadi -c 'sudo -n id -un' 2>&1)"
echo "sudo -l -U ai-agent: $(sudo -l -U ai-agent 2>&1 | tail -1)"
echo "ansible sudo -n: $(su -s /bin/sh ansible -c 'sudo -n true' && echo rc0)"
echo "rootpw in Defaults: $(sudo -l -U dkadi | grep -c rootpw)"
echo "passwd -S: root=$(passwd -S root | awk '{print $2}') dkadi=$(passwd -S dkadi | awk '{print $2}') ai-agent=$(passwd -S ai-agent | awk '{print $2}') ansible=$(passwd -S ansible | awk '{print $2}')"
sshd -T 2>/dev/null | grep -E '^(permitrootlogin|pubkeyauthentication|passwordauthentication|kbdinteractiveauthentication|allowagentforwarding|x11forwarding) ' | tr '\n' ' '; echo
ls -l /etc/sudoers.d/ | tail -n +2 | awk '{print $1,$NF}' | tr '\n' ' '; echo
echo "dkadi keys: $(ssh-keygen -lf /home/dkadi/.ssh/authorized_keys | awk '{print $3}' | tr '\n' ' ')"
echo "ansible keys: $(ssh-keygen -lf /home/ansible/.ssh/authorized_keys | awk '{print $3}')"
echo "ai-agent keys: $(ssh-keygen -lf /home/ai-agent/.ssh/authorized_keys | awk '{print $3}')"
echo "cloud-init disabled: $(test -f /etc/cloud/cloud-init.disabled && echo yes)"
echo "time: $(timedatectl show -p Timezone --value) ntp=$(timedatectl show -p NTPSynchronized --value) lang=$(. /etc/default/locale; echo $LANG)"
echo "homes: $(stat -c '%n=%a' /home/* | tr '\n' ' ')"
echo "sudo is: $(readlink -f /usr/bin/sudo)"
echo "desktop packages: $(dpkg -l 'xserver-xorg-core' 'gnome-shell' 'xfce4-session' 'gdm3' 'lightdm' 2>/dev/null | grep -c '^ii')"
echo "docker: $(docker version --format '{{.Server.Version}}') compose=$(docker compose version --short) groups(docker)=$(getent group docker | cut -d: -f4)"
echo "services: $(systemctl is-active ssh docker containerd wazuh-agent qemu-guest-agent prometheus-node-exporter cadvisor 2>&1 | tr '\n' ' ')"
echo "containers: $(docker ps --format '{{.Names}}' | tr '\n' ' ')"
echo "listeners: $(ss -ltnH | awk '{print $4}' | sort -u | tr '\n' ' ')"
echo "disk: $(df -h / | tail -1 | awk '{print $2, $3, $4}') mem: $(free -m | awk '/Mem/{print $2"M"}') cpus: $(nproc)"
echo "net: $(ip -4 -br addr show ens18) gw=$(ip route | awk '/default/{print $3}') dns=$(resolvectl dns ens18 | cut -d: -f2)"
echo "reboot_required: $(test -f /var/run/reboot-required && echo yes || echo no)"
