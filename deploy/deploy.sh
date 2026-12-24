#!/bin/sh
# Usage: deploy.sh <commit>. Run on the server by .github/workflows/deploy.yml.
set -eu
# The braces make sh read everything before git rewrites this very file.
{
  cd "$(dirname "$0")/.."
  git fetch origin main
  git merge --ff-only "$1"
  docker compose config -q
  docker compose up -d --build --remove-orphans
  # A single mounted file is only re-read after a restart.
  docker compose restart caddy
  docker image prune -f
  exit
}
