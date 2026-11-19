#!/bin/sh
# Ubuntu 26.04 baseline preparation for docker-admin, run as root through
# Ansible's script module from ansible-01. Covers the Linux Host Baseline
# Standard's patch step and the three extra 26.04 steps.
set -eu
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get -y -q -o Dpkg::Options::=--force-confdef -o Dpkg::Options::=--force-confold full-upgrade
apt-get -y -q autoremove
# en_US.UTF-8 and America/New_York (cloud-init set both; assert, don't assume)
locale-gen en_US.UTF-8 >/dev/null
update-locale LANG=en_US.UTF-8
timedatectl set-timezone America/New_York
# sudo-rs does not report rootpw through sudo -l -U; use the classic sudo
update-alternatives --set sudo /usr/bin/sudo.ws
# 26.04 creates homes 0750
chmod 0700 /home/*
sed -i 's/^#\?DIR_MODE=.*/DIR_MODE=0700/' /etc/adduser.conf
if grep -q '^#\?HOME_MODE' /etc/login.defs; then sed -i 's/^#\?HOME_MODE.*/HOME_MODE\t0700/' /etc/login.defs; else printf 'HOME_MODE\t0700\n' >> /etc/login.defs; fi
echo "sudo=$(readlink -f /etc/alternatives/sudo) tz=$(timedatectl show -p Timezone --value) lang=$(. /etc/default/locale; echo $LANG)"
echo "homes=$(stat -c '%n:%a' /home/* | tr '\n' ' ')"
echo "dir_mode=$(grep '^DIR_MODE' /etc/adduser.conf) home_mode=$(grep '^HOME_MODE' /etc/login.defs | tr '\t' ' ')"
echo "upgradable=$(apt list --upgradable 2>/dev/null | tail -n +2 | cut -d/ -f1 | tr '\n' ' ')"
echo "reboot_required=$(test -f /var/run/reboot-required && echo yes || echo no)"
