#!/bin/sh
# Usage: deploy.sh <commit>. Run on the server by .github/workflows/deploy.yml.
set -eu
# The braces make sh read everything before git rewrites this very file.
{
  cd "$(dirname "$0")/.."
  git fetch origin main
  git merge --ff-only "$1"
  docker compose config -q
  # The running site is not touched until the rollouts: a failed build or migration stops here.
  docker compose build migrate api frontend admin
  docker compose up -d --wait postgres redis
  docker compose run --rm migrate
  sh deploy/rollout.sh api
  sh deploy/rollout.sh frontend
  sh deploy/rollout.sh admin
  docker compose up -d --no-deps --remove-orphans caddy
  docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile
  docker image prune -f
  exit
}
