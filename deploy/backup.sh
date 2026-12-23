#!/bin/sh
# Backs up the database and the e-ticket PDFs, keeps 7 days.
set -eu
umask 077
cd "$(dirname "$0")/.."
dir="${BACKUP_DIR:-$HOME/backups}"
day=$(date +%F)
mkdir -p "$dir"

docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB"' > "$dir/db-$day.dump"
docker compose exec -T api tar -C /app/storage -czf - . > "$dir/storage-$day.tar.gz"
find "$dir" -type f \( -name 'db-*.dump' -o -name 'storage-*.tar.gz' \) -mtime +7 -delete
