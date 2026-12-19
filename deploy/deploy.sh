#!/bin/sh

set -eu

tag="${SSH_ORIGINAL_COMMAND:-}"
# the tag comes from outside: accept exactly 40 hex characters
[ "${#tag}" -eq 40 ] || { echo "bad tag" >&2; exit 1; }
echo "$tag" | grep -Eq '^[0-9a-f]{40}$' || { echo "bad tag" >&2; exit 1; }

cd /home/deploy/flower-shop

docker login ghcr.io -u kirilokk --password-stdin   # token arrives on stdin
trap 'docker logout ghcr.io' EXIT                             # runs even if a later step fails

git pull --ff-only

sed -i '/^IMAGE_TAG=/d' .env              # drop the old value
echo "IMAGE_TAG=$tag" >> .env                        # write the new one

docker compose pull
docker compose up -d --no-build --wait
