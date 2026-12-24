# Mise en production Sky Airlines

Ce guide décrit la configuration complète du VPS. Les valeurs réelles ne doivent jamais être ajoutées dans Git.

## 1. Secrets interdits dans le dépôt

La racine accepte un seul fichier local : `.env`. Il est ignoré par Git par la règle `.env` de `.gitignore`.

Ne stockez jamais les secrets dans :

- `docker-compose.yml` ;
- `caddy/Caddyfile` ;
- `deploy/env.example` ;
- les fichiers `.env.example` ;
- les logs, captures d’écran ou scripts commités.

Avant chaque commit :

```sh
chmod 600 .env
git check-ignore -v .env
git ls-files '.env*'
```

La commande `git ls-files '.env*'` ne doit afficher que des fichiers se terminant par `.env.example`, jamais `.env`.

## 2. DNS

Créez deux enregistrements A chez o2switch, ou chez le fournisseur DNS utilisé :

```text
skyairlines.cdwfs.net     A  IP_PUBLIQUE_DU_VPS
api.skyairlines.cdwfs.net A  IP_PUBLIQUE_DU_VPS
```

Le TTL peut rester à `300` secondes pendant la mise en ligne. Les deux domaines doivent résoudre vers la même IPv4 du VPS. Si les DNS sont modifiés, testez depuis plusieurs résolveurs :

```sh
nslookup skyairlines.cdwfs.net ns1.o2switch.net
nslookup api.skyairlines.cdwfs.net ns1.o2switch.net
nslookup skyairlines.cdwfs.net 1.1.1.1
nslookup skyairlines.cdwfs.net 8.8.8.8
```

## 3. Installation VPS

Sur Ubuntu :

```sh
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo systemctl enable --now docker
```

Reconnectez-vous au shell après avoir ajouté l’utilisateur au groupe Docker.

Configurez ensuite les limites de logs Docker :

```sh
sudo tee /etc/docker/daemon.json >/dev/null <<'EOF'
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
EOF
sudo systemctl restart docker
```

## 4. Dépôt sur le serveur

Pour un dépôt public :

```sh
cd /opt
git clone <URL_DU_DEPOT> /opt/Sky-Airlines
cd /opt/Sky-Airlines
```

Pour un dépôt privé, utilisez une clé de déploiement GitHub en lecture seule. Ne placez jamais cette clé dans Git ou dans `.env`.

## 5. Création du `.env` serveur

```sh
cd /opt/Sky-Airlines
cp deploy/env.example .env
chmod 600 .env
```

Renseignez uniquement les variables nécessaires dans `.env` : domaines, base PostgreSQL, JWT, Duffel, NotchPay, Gmail SMTP et paiement sandbox lorsque la clé est `pk_test`.

Générez les secrets indépendants :

```sh
openssl rand -hex 24
openssl rand -hex 48
```

Ne réutilisez ni `JWT_SECRET`, ni le mot de passe PostgreSQL, ni les clés NotchPay.

Les domaines doivent être :

```dotenv
FRONTEND_ADDRESS=skyairlines.cdwfs.net
API_ADDRESS=api.skyairlines.cdwfs.net
APP_URL=https://skyairlines.cdwfs.net
NEXT_PUBLIC_API_BASE_URL=https://api.skyairlines.cdwfs.net/api/v1
FRONTEND_URL=https://skyairlines.cdwfs.net
```

La même valeur peut être utilisée pour `APP_URL` et `FRONTEND_URL`.

Pour PostgreSQL :

```dotenv
DATABASE_NAME=sky_airlines
DATABASE_USER=sky_airlines
DATABASE_PASSWORD=<mot-de-passe-généré>
```

Avant le démarrage :

```sh
docker compose config -q
```

Cette commande doit réussir sans afficher les valeurs secrètes.

## 6. Démarrage initial

```sh
cd /opt/Sky-Airlines
docker compose up -d --build --remove-orphans
docker compose ps
docker compose logs --tail=100 caddy api
```

Attendez que `postgres`, `redis`, `api` et `frontend` soient `healthy`.

Testez :

```sh
curl -I https://skyairlines.cdwfs.net
curl -I https://api.skyairlines.cdwfs.net/api/v1/flights/places
curl -I https://api.skyairlines.cdwfs.net/api/v1/auth/me
```

Caddy doit obtenir automatiquement les certificats Let’s Encrypt dès que les deux A records sont actifs.

## 7. NotchPay

Configurez dans NotchPay :

```text
https://api.skyairlines.cdwfs.net/api/v1/webhooks/notchpay
```

Utilisez une clé sandbox `pk_test` pour les tests. Avec une clé sandbox, ces numéros peuvent être configurés :

```dotenv
NOTCHPAY_SANDBOX_MTN_PHONE=+237670000000
NOTCHPAY_SANDBOX_ORANGE_PHONE=+237690000000
```

La valeur doit correspondre à la clé publique du même compte. La signature du webhook doit être celle du compte NotchPay configuré dans `NOTCHPAY_WEBHOOK_HASH`.

Pour passer en production, remplacez la clé publique et le hash webhook par ceux du compte live. Ne conservez pas les numéros sandbox avec une clé live : ils seront ignorés par le code et le mode live utilisera le numéro saisi par le client.

## 8. Déploiement automatique GitHub

Dans GitHub :

- variable `DEPLOY_ENABLED=true`;
- secret `VPS_HOST` : adresse IP ou nom DNS du VPS;
- secret `VPS_USER` : utilisateur SSH autorisé;
- secret `VPS_SSH_KEY` : clé privée Ed25519 dédiée au déploiement.

Générez la clé locale :

```sh
ssh-keygen -t ed25519 -f ~/.ssh/sky-airlines-deploy -C sky-airlines-github-actions
cat ~/.ssh/sky-airlines-deploy.pub
```

Ajoutez uniquement la clé publique à `~/.ssh/authorized_keys` sur le VPS :

```sh
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
```

Ne copiez jamais la clé privée dans le dépôt.

La CI doit avoir également réussi les secrets de test :

- `TEST_DB_USER` ;
- `TEST_DB_PASSWORD` ;
- `DUFFEL_TEST_TOKEN`.

Chaque push sur `main` déclenche CI puis déploiement seulement si tous les jobs CI réussissent et si `DEPLOY_ENABLED=true`.

## 9. Sauvegardes

Planifiez le script fourni :

```sh
crontab -e
```

Ajoutez :

```cron
0 3 * * * sh /opt/Sky-Airlines/deploy/backup.sh
```

La sauvegarde quotidienne reste sur le disque du VPS. Copiez régulièrement les dumps PostgreSQL et les archives `storage` vers un stockage hors serveur.

Ne lancez jamais `docker compose down -v` : cela supprime les volumes PostgreSQL, Redis, PDF et Caddy.

## 10. Diagnostiquer un échec

```sh
docker compose ps
docker compose config -q
docker compose logs --tail=200 api
docker compose logs --tail=100 caddy
docker compose logs --tail=100 postgres
```

Si Caddy ne charge pas les certificats :

```sh
ufw allow 80/tcp
ufw allow 443/tcp
curl -I http://skyairlines.cdwfs.net
curl -I http://api.skyairlines.cdwfs.net
```

Si l’API échoue au démarrage : vérifiez `DATABASE_URL`, `JWT_SECRET`, les clés NotchPay et les identifiants SMTP dans le `.env`, puis recréez l’API :

```sh
docker compose up -d --build --force-recreate api
```

Pour relancer entièrement une configuration corrigée :

```sh
docker compose up -d --build --remove-orphans
docker compose restart caddy
```

## 11. Avant chaque commit

```sh
git status --short
git diff --stat
git diff --check
git ls-files '.env*'
```

Le dépôt ne doit contenir que les modèles `.env.example`, jamais `.env` ni aucun secret réel.
