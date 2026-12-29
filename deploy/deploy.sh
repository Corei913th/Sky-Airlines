#!/bin/sh
# Usage: deploy.sh <commit>. Run on the server by .github/workflows/deploy.yml, logged in to ghcr.io.
set -eu
# The braces make sh read everything before git rewrites this very file.
{
  cd "$(dirname "$0")/.."
  registry=ghcr.io/corei913th
  images="sky-airlines-migrate sky-airlines-api sky-airlines-frontend sky-airlines-admin"
  # The running site is not touched until the rollouts: a failed download or migration stops here.
  for image in $images; do
    docker pull -q "$registry/$image:$1"
  done
  git fetch origin main
  git merge --ff-only "$1"
  docker compose config -q
  # These are the names Compose gives the images it builds: it finds them and builds nothing.
  for image in $images; do
    docker tag "$registry/$image:$1" "$image:latest"
    docker rmi "$registry/$image:$1"
  done
  docker compose up -d --wait postgres redis
  docker compose run --rm migrate
  sh deploy/rollout.sh api
  sh deploy/rollout.sh frontend
  sh deploy/rollout.sh admin
  docker image prune -f
  exit
}
