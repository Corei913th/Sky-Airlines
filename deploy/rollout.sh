#!/bin/sh
# Usage: rollout.sh <service>. The old container is removed only once the new one, started beside it, is healthy.
set -eu
cd "$(dirname "$0")/.."
old=$(docker compose ps -q "$1")
count=$(echo "$old" | grep -c . || true)

if ! docker compose up -d --no-deps --no-recreate --wait --wait-timeout 120 --scale "$1=$((count + 1))" "$1"; then
  for id in $(docker compose ps -aq "$1"); do
    echo "$old" | grep -q "$id" || docker rm -f "$id"
  done
  echo "$1: the new version is not healthy, the previous one keeps running" >&2
  exit 1
fi

for id in $old; do
  docker stop "$id"
  docker rm "$id"
done
