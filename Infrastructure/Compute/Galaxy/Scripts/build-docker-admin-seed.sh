#!/bin/bash
# Render docker-admin's cloud-init seed and write the NoCloud ISO on grey-server.
# Run from ubuntu-dev.
# Needs root SSH to the node and dkadi SSH to ansible-01.
# Only public keys are substituted; the rendered seed exists only on the node
# and is deleted after first boot.
set -euo pipefail
NODE=${NODE:-192.168.70.10}
NAME=docker-admin
DIR="$(dirname "$0")/../Configuration/${NAME}"
# The controller key: copy /home/ansible/.ssh/id_ed25519.pub to /tmp/ansible-control.pub
# on ansible-01 as ansible first (its home is 0700), and delete that copy afterwards.
CK=$(ssh -o BatchMode=yes dkadi@192.168.40.36 'cat /tmp/ansible-control.pub' | cut -d' ' -f1,2,3)
[ "$(echo "$CK" | cut -d' ' -f3)" = ansible-control ] || { echo "controller key not found" >&2; exit 1; }
UK=$(cut -d' ' -f1,2,3 ~/.ssh/id_ed25519.pub)
python3 - "$DIR/user-data.yaml" "$UK" "$CK" <<'PY' > /tmp/${NAME}-user-data.$$
import sys, yaml
t = open(sys.argv[1]).read().replace("__UBUNTU_DEV_KEY__", sys.argv[2]).replace("__CONTROLLER_KEY__", sys.argv[3])
assert "__" not in "".join(l for l in t.splitlines(True) if not l.lstrip().startswith("#")), "placeholder left"
yaml.safe_load(t)
sys.stdout.write(t)
PY
ssh -o BatchMode=yes root@"$NODE" "umask 077; d=/root/${NAME}-seed; rm -rf \$d; mkdir -p \$d; cat > \$d/user-data" < /tmp/${NAME}-user-data.$$
rm -f /tmp/${NAME}-user-data.$$
ssh -o BatchMode=yes root@"$NODE" "cat > /root/${NAME}-seed/network-config" < "$DIR/network-config.yaml"
ssh -o BatchMode=yes root@"$NODE" "d=/root/${NAME}-seed; printf 'instance-id: ${NAME}-$(date +%Y%m%d)\nlocal-hostname: ${NAME}\n' > \$d/meta-data; rm -f /var/lib/vz/template/iso/${NAME}-seed.iso; genisoimage -quiet -output /var/lib/vz/template/iso/${NAME}-seed.iso -volid CIDATA -joliet -rock \$d/user-data \$d/meta-data \$d/network-config; ls -l /var/lib/vz/template/iso/${NAME}-seed.iso"
