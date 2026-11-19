#!/bin/sh
# Install Docker Engine and the Compose and Buildx plugins on docker-admin from
# Docker's own apt repository, and put dkadi in the docker group. Run as root.
set -eu
export DEBIAN_FRONTEND=noninteractive
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
. /etc/os-release
printf 'Types: deb\nURIs: https://download.docker.com/linux/ubuntu\nSuites: %s\nComponents: stable\nSigned-By: /etc/apt/keyrings/docker.asc\n' "$VERSION_CODENAME" \
  > /etc/apt/sources.list.d/docker.sources
apt-get update -q
apt-get install -y -q docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
usermod -aG docker dkadi
systemctl enable --now docker containerd
echo "engine=$(docker version --format '{{.Server.Version}}') compose=$(docker compose version --short) buildx=$(docker buildx version | awk '{print $2}') containerd=$(containerd --version | awk '{print $3}')"
echo "candidate=$(apt-cache policy docker-ce | awk '/Candidate/{print $2}')"
docker run --rm hello-world | grep -m1 'Hello from Docker'
docker image rm hello-world >/dev/null && echo cleaned
