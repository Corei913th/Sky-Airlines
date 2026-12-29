# Deploying to the VPS (Ubuntu)

## First time

Create three DNS `A` records pointing to the server: the web app, the API and the administration. They are
`FRONTEND_ADDRESS`, `API_ADDRESS` and `ADMIN_ADDRESS` in `.env`. Caddy is a separate project, `/opt/corei913th/proxy`,
shared with the other applications: its routes are in `caddy/sites/skyairlines.caddy` there (`caddy/` here is for local development). Caddy cannot obtain the certificates until they resolve.

1. Install Docker, open the firewall, cap container logs:

   ```sh
   curl -fsSL https://get.docker.com | sudo sh
   sudo usermod -aG docker "$USER"   # log out and back in
   sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable
   echo '{"log-driver":"json-file","log-opts":{"max-size":"10m","max-file":"3"}}' | sudo tee /etc/docker/daemon.json
   sudo systemctl restart docker
   ```

2. Clone the repository into `/opt/corei913th/Sky-Airlines` (branch `main`), owned by the user that deploys:
   `sudo install -d /opt/corei913th && sudo install -d -o "$USER" -g "$USER" /opt/corei913th/Sky-Airlines && git clone <repository URL> /opt/corei913th/Sky-Airlines`. For a private repository, add a read-only
   [deploy key](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/managing-deploy-keys).
3. `cp deploy/env.example .env && chmod 600 .env`, then fill it in.
4. `docker compose up -d --build --remove-orphans`, then `docker compose ps`.
5. Daily backup at 03:00 (`crontab -e`):

   ```
   0 3 * * * sh /opt/corei913th/Sky-Airlines/deploy/backup.sh
   ```

   The backups stay on the same disk: copy them off the server from time to time.
6. Set `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` in `.env` before starting: the API sets that account up at
   startup. Use an address that never booked on the web app.
7. In the NotchPay dashboard, set the webhook to `https://<api-domain>/api/v1/webhooks/notchpay`.

## Automatic deployment

`.github/workflows/deploy.yml` runs after the CI workflow finishes on `main`: if every CI job passed, it builds the images
of that commit, pushes them to `ghcr.io/corei913th/sky-airlines-{api,migrate,frontend,admin}`, then runs [`deploy.sh`](deploy.sh) on
the server, which downloads them. Otherwise it does nothing. The server builds nothing, except on the first start above.

The new API and web containers start beside the old ones ([`rollout.sh`](rollout.sh)), which are removed only once the new ones are
healthy. A failed build, download or health check leaves the previous version running. Migrations are applied first and are not rolled back: each
one must keep the previous version working. In the GitHub repository settings:

| Kind | Name | Value |
| :-- | :-- | :-- |
| Secret | `VPS_HOST` | server IP |
| Secret | `VPS_USER` | SSH user |
| Secret | `VPS_SSH_KEY` | private key made for this job only (`ssh-keygen -t ed25519 -f deploy_key`), public half in `~/.ssh/authorized_keys` |
| Secret | `NEXT_PUBLIC_API_BASE_URL` | public API address, written into the web app when its image is built (the server's `.env` has no effect on it) |
| Secret | `NEXT_PUBLIC_SITE_URL` | public address of the web app, without a trailing slash (sitemap, `robots.txt`, link previews) |
| Variable | `DEPLOY_ENABLED` | `true` |
