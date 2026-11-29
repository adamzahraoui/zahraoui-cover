<p align="center">
  <img src="frontend/src/assets/logos/logo.svg" width="80" alt="Monogramme ZC de Zahraoui Cover">
</p>

# Zahraoui Cover

[![CI](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/ci.yml)
[![Sécurité](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/security.yml)
[![Tests navigateur](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/e2e.yml/badge.svg?branch=main)](https://github.com/adamzahraoui/zahraoui-cover/actions/workflows/e2e.yml)
![React 19](https://img.shields.io/badge/React-19-1B378A)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript-5.9-1B378A)
![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-1B378A)
![Docker Compose v2](https://img.shields.io/badge/Docker_Compose-v2-1B378A)

[Présentation](#présentation-du-projet) · [Démarrage](#installation-et-démarrage) · [Administration](#accès-à-ladministration) · [Captures](#aperçu-de-lapplication) · [Documentation](#documentation)

## Présentation du projet

Zahraoui Cover est une plateforme de courtage en assurances destinée aux particuliers et aux professionnels au Maroc. Elle centralise les demandes, le suivi des clients, les devis, les contrats et les tâches de l’agence.

Le courtier conseille ses clients et étudie avec eux les offres des compagnies d’assurance. La compagnie porte le risque, fixe les garanties et confirme la couverture. Dans l’application, l’agence peut préparer une proposition et consigner le retour de l’assureur. La couverture prend effet selon les conditions du contrat confirmé par l’assureur.

## Fonctionnalités

| Site public | Espace d’administration |
| --- | --- |
| Catalogue filtrable de six catégories et fiches d’assurance | Tableau de bord, gestion du catalogue et publication des catégories |
| Demande de devis en quatre étapes, avec référence de suivi | Traitement, affectation et suivi des demandes de devis |
| Formulaires de contact et d’assistance | Gestion des messages, des dossiers d’assistance et de leurs statuts |
| Pages Particuliers, Professionnels, À propos et FAQ | CRM avec fiches clients, détection des doublons et vérification |
| Informations de l’agence, partenaires publiés et contenus légaux | Devis, révisions, PDF, suivi des envois et des décisions |
| | Contrats, renouvellements et rappels internes |
| | Vérification des partenaires, catégories et activation |
| | Documents privés, historique et téléchargements contrôlés |
| | Imports Excel et CSV avec prévisualisation, validation et historique. Exports selon les droits. |
| | Paramètres d’agence, contenus légaux versionnés, notifications, comptes du personnel, rôles et journal d’audit |

Les flux métier sont implémentés et peuvent être testés en staging avec des données fictives. Les approbations et les conditions d’ouverture au public sont détaillées dans l’[état du projet](#état-du-projet).

## Technologies utilisées

| Domaine | Versions et outils du dépôt |
| --- | --- |
| Interface | React 19.3.1, React Router 7.18.6, TypeScript 5.9.3, Vite 8.3.8 et Tailwind CSS 4.3.5 |
| API et tâches de fond | Express 5.2.1, TypeScript 5.9.3 et Zod 4.6.7. Node.js 22.12 minimum selon les manifestes, 24.18.0 en CI et 24.22.3 dans les images de staging. |
| Données | PostgreSQL 18 et Prisma 6.19.3. Les migrations SQL sont versionnées. |
| Authentification | Argon2id via `argon2` 0.44.0. Sessions opaques côté serveur et protection CSRF. |
| Documents et courriels | PDFKit 0.21.0, Nodemailer 10.6.1 et Mailpit 1.34.0 en staging. Imports et exports Excel et CSV traités côté serveur. |
| Infrastructure | Docker Compose v2, images multi-étapes et Nginx 1.30.8 Alpine. |
| Qualité et intégration continue | ESLint 9.39.5, `node:test`, Playwright 1.64.1, axe-core 4.11.1, GitHub Actions, npm audit et Gitleaks. |

## Architecture technique

```mermaid
flowchart LR
    browser["Navigateur — application React"]
    subgraph staging["Docker Compose — staging"]
        subgraph entry["Réseau entry · entrée locale"]
            nginx["Nginx"]
        end
        subgraph web["Réseau web · interne"]
            express["Express — API et HTML"]
        end
        subgraph data["Réseau data · interne"]
            database[("PostgreSQL")]
            worker["Worker"]
            migration["Prisma migrate"]
        end
        subgraph mail["Réseau mail · interne"]
            mailbox["Mailpit"]
        end
        assets["Fichiers React compilés"]
        privateFiles[("Volume privé des documents")]
    end
    browser <-->|"HTTP · 127.0.0.1:8088"| nginx
    nginx -->|"fichiers /assets/"| assets
    nginx <-->|"HTML et /api via web"| express
    express <-->|"Prisma via data"| database
    migration -->|"migrations via data"| database
    worker <-->|"tâches persistées via data"| database
    worker -->|"SMTP via mail"| mailbox
    express <-->|"accès contrôlé"| privateFiles
    worker -->|"écriture des PDF"| privateFiles
```

Nginx sert les fichiers compilés et transmet les pages HTML et l’API à Express. Le navigateur exécute React. Nginx rejoint `entry` et `web`, Express rejoint `web` et `data`, et le worker rejoint `data` et `mail`. PostgreSQL, le worker, Mailpit et le volume privé sont accessibles uniquement par les voies prévues dans la configuration. L’API et le worker partagent le volume privé. [Architecture](docs/02-ARCHITECTURE.md) · [Infrastructure Docker](docs/39-DOCKER-INFRASTRUCTURE-GUIDE.md)

## Structure du projet

```text
.
├── frontend/src/          Interface publique, administration et médias locaux
├── backend/src/           API Express, services métier et worker
├── backend/prisma/        Schéma, migrations SQL et données de référence
├── backend/tests/         Tests unitaires et d’intégration
├── e2e/                   Parcours Playwright et vérifications d’accessibilité
├── docker/staging/        Configuration Nginx et scripts des conteneurs
├── scripts/               Sauvegarde et restauration de staging
├── docs/                  Documentation et captures de l’application
├── .github/workflows/     Contrôles GitHub Actions
├── docker-compose.yml     PostgreSQL et Mailpit pour le développement
├── compose.staging.yml    Application complète de staging
└── Dockerfile             Images compilées de staging
```

## Installation et démarrage

### Prérequis

Installez Git, Docker avec Compose v2 et Buildx, OpenSSL, curl et Python 3. Python sert notamment aux opérations de restauration. Sur Ubuntu 24.04 à jour, les commandes ci-dessous utilisent les paquets de la distribution sur une machine où Docker reste à installer. Pour le développement local et les tests, installez aussi Node.js et npm. Node.js 24 correspond à la version majeure utilisée en CI et dans les images. Les guides officiels couvrent les autres systèmes et l’installation de Node.js. [Docker Engine](https://docs.docker.com/engine/install/) · [Node.js](https://nodejs.org/en/download)

```bash
sudo apt update
sudo apt install git curl openssl python3 docker.io docker-buildx docker-compose-v2
sudo systemctl enable --now docker
docker version
docker compose version
docker buildx version
# Pour le développement local et les tests
node --version
npm --version
```

Exécutez les commandes suivantes depuis Bash, avec un compte autorisé à utiliser Docker.

```bash
git clone https://github.com/adamzahraoui/zahraoui-cover.git
cd zahraoui-cover
```

### Staging Docker complet

Créez `.env.staging` une seule fois. Le bloc génère six valeurs indépendantes sans les afficher. Le port local par défaut est `8088`. Le fichier est ignoré par Git.

```bash
(
  set -euo pipefail
  umask 077
  set -o noclobber
  exec > .env.staging
  for name in POSTGRES_PASSWORD APP_DB_PASSWORD RATE_KEY_SECRET CSRF_SECRET RESET_JOB_KEY IDEMPOTENCY_KEY_SECRET; do
    value="$(openssl rand -hex 32)"
    printf '%s=%s\n' "$name" "$value"
  done
  printf 'STAGING_PORT=8088\n'
)
```

Si le fichier existe déjà, réutilisez-le. Consultez [.env.staging.example](.env.staging.example) pour retrouver les noms des variables. Conservez les mots de passe de la base avec les volumes initialisés.

```bash
stage=(docker compose --env-file .env.staging -f compose.staging.yml)
"${stage[@]}" config --quiet
"${stage[@]}" build
"${stage[@]}" up -d --wait --wait-timeout 120
"${stage[@]}" ps -a
curl -fsS http://127.0.0.1:8088/robots.txt
"${stage[@]}" exec -T backend node -e "fetch('http://127.0.0.1:3000/api/health/ready').then(async r=>{ console.log(await r.text()); if(!r.ok) process.exit(1) })"
"${stage[@]}" exec -T worker node worker-health.mjs
```

Ouvrez [http://127.0.0.1:8088/](http://127.0.0.1:8088/). Les cinq services permanents doivent être sains et le service `migrate` doit avoir terminé avec le code 0. Le catalogue d’une base neuve est vide. L’administrateur peut créer et publier des catégories fictives pour une démonstration.

Pour arrêter le staging en conservant la base et les documents, utilisez `stop`.

```bash
docker compose --env-file .env.staging -f compose.staging.yml stop
```

### Développement local

Le Compose local lance PostgreSQL et Mailpit sur la boucle locale. L’API, le worker et Vite s’exécutent sur la machine hôte. Créez `backend/.env` une seule fois et réutilisez-le aux démarrages suivants. Ce fichier est distinct du fichier de staging.

```bash
(
  set -euo pipefail
  umask 077
  set -o noclobber
  exec > backend/.env
  password="$(openssl rand -hex 32)"
  printf 'POSTGRES_PASSWORD=%s\n' "$password"
  printf 'DATABASE_URL=postgresql://zahraoui_cover:%s@127.0.0.1:5432/zahraoui_cover\n' "$password"
  for name in RATE_KEY_SECRET CSRF_SECRET RESET_JOB_KEY; do
    value="$(openssl rand -hex 32)"
    printf '%s=%s\n' "$name" "$value"
  done
  sed -E '/^(POSTGRES_PASSWORD|DATABASE_URL|RATE_KEY_SECRET|CSRF_SECRET|RESET_JOB_KEY)=/d' backend/.env.example
)

docker compose --env-file backend/.env --profile mail up -d --wait
npm --prefix backend ci
npm --prefix frontend ci
npm --prefix backend run db:generate
npm --prefix backend run db:validate
npm --prefix backend run db:migrate
npm --prefix backend run db:seed
```

Lancez ensuite les trois commandes dans des terminaux séparés, depuis la racine.

```bash
npm --prefix backend run dev
npm --prefix backend run worker:dev
npm --prefix frontend run dev -- --strictPort
```

Ouvrez [http://localhost:5173/](http://localhost:5173/), l’origine attendue par l’API avec le fichier exemple. Mailpit est disponible en local sur [http://127.0.0.1:8025/](http://127.0.0.1:8025/). Le seed crée des catégories de référence non publiées. Le [guide du backend](backend/README.md) explique comment activer les formulaires avec des notices fictives et configurer le stockage privé des PDF. Pour arrêter, interrompez les trois processus, puis exécutez `docker compose --env-file backend/.env --profile mail stop`.

## Accès à l’administration

Après le démarrage du staging, créez le premier administrateur depuis la racine. Utilisez une adresse de démonstration terminée par `.invalid` et un nom d’affichage fictif. L’invitation est traitée par le worker et reçue dans Mailpit, sur le réseau interne. [Procédure d’exploitation](docs/40-OPERATIONS-RUNBOOK.md#health-migrations-and-first-administrator)

```bash
stage=(docker compose --env-file .env.staging -f compose.staging.yml)
"${stage[@]}" exec backend node dist/src/modules/auth/create-admin.js
"${stage[@]}" exec -T worker node -e "fetch('http://mailpit:8025/api/v1/messages').then(r=>r.json()).then(d=>console.table(d.messages.map(m=>({ID:m.ID,Subject:m.Subject}))))"
```

Si le message vient d’être mis en file, attendez quelques secondes puis relancez la commande de liste. Remplacez `MAIL_ID` par l’identifiant du message. Exécutez la commande suivante dans un terminal privé car elle affiche le lien de configuration.

```bash
"${stage[@]}" exec -T worker node -e "fetch('http://mailpit:8025/api/v1/message/' + process.argv[1]).then(r=>r.json()).then(m=>console.log(m.Text))" MAIL_ID
```

Ouvrez l’URL reçue dans le navigateur sur la même origine locale. Le lien est à usage unique et expire après 30 minutes. Définissez un mot de passe d’au moins 15 caractères, puis connectez-vous à [http://127.0.0.1:8088/admin/login](http://127.0.0.1:8088/admin/login). La page de récupération permet de demander un nouveau lien si besoin. En développement local, utilisez `npm --prefix backend run admin:create` et ouvrez Mailpit sur le port `8025`.

## Aperçu de l’application

Captures Playwright Chromium réalisées sur une instance Docker de staging isolée. Le catalogue, les clients et les devis visibles utilisent des données fictives.

### Site public

<table>
  <tr>
    <td width="72%"><strong>Accueil sur ordinateur</strong><br><a href="docs/screenshots/accueil-bureau.jpg"><img src="docs/screenshots/accueil-bureau.jpg" alt="Page d’accueil de Zahraoui Cover sur ordinateur"></a></td>
    <td width="28%"><strong>Accueil sur mobile</strong><br><a href="docs/screenshots/accueil-mobile.jpg"><img src="docs/screenshots/accueil-mobile.jpg" alt="Page d’accueil de Zahraoui Cover sur mobile"></a></td>
  </tr>
</table>

| Catalogue | Fiche automobile | Demande de devis |
| --- | --- | --- |
| [![Catalogue des assurances](docs/screenshots/catalogue.jpg)](docs/screenshots/catalogue.jpg) | [![Fiche de l’assurance automobile](docs/screenshots/assurance-automobile.jpg)](docs/screenshots/assurance-automobile.jpg) | [![Première étape de la demande de devis](docs/screenshots/demande-de-devis.jpg)](docs/screenshots/demande-de-devis.jpg) |

### Administration

| Tableau de bord | Clients | Devis |
| --- | --- | --- |
| [![Tableau de bord de l’agence](docs/screenshots/tableau-de-bord.jpg)](docs/screenshots/tableau-de-bord.jpg) | [![Gestion des clients fictifs](docs/screenshots/gestion-clients.jpg)](docs/screenshots/gestion-clients.jpg) | [![Gestion des devis de démonstration](docs/screenshots/gestion-devis.jpg)](docs/screenshots/gestion-devis.jpg) |

## Sécurité

- **Authentification du personnel.** Les mots de passe sont hachés avec Argon2id. Les sessions opaques sont contrôlées côté serveur, expirent et peuvent être révoquées. Le cookie de session est `HttpOnly` avec `SameSite` et devient `Secure` sous HTTPS en production.
- **Droits et intégrité.** Les routes privées vérifient la session et les rôles. Les actions sensibles contrôlent l’origine et le jeton CSRF. Des limites de débit protègent notamment la connexion, la récupération et les formulaires publics.
- **Documents et traçabilité.** Les documents sont conservés hors de la racine web et téléchargés via des routes autorisées. Les événements sensibles sont journalisés. Les garde-fous de production couvrent notamment les téléversements, les imports et certains envois.
- **Isolation.** En staging, seul Nginx publie un port, sur `127.0.0.1`. PostgreSQL et Mailpit restent sur des réseaux internes séparés. L’API s’exécute avec un rôle PostgreSQL distinct du rôle de migration.

Les contrôles et les résultats documentés éclairent la mise en production. Ils ne constituent aucune certification. [Sécurité](docs/08-SECURITY.md) · [Audit](docs/32-FINAL-SECURITY-AUDIT.md)

## Tests et qualité

Depuis la racine, après l’installation des dépendances et la configuration locale :

```bash
npm --prefix backend run db:generate
npm --prefix frontend run typecheck
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix backend run typecheck
npm --prefix backend run lint
npm --prefix backend run build
npm --prefix backend test
```

Les tests d’intégration nécessitent une base locale jetable dont le nom se termine par `_test`. Configurez `backend/.env.test` avec `NODE_ENV=test` et des ports distincts. Les deux URL `DATABASE_URL` et `TEST_DATABASE_URL` doivent correspondre aux valeurs `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` et `POSTGRES_PORT` de ce fichier. Utilisez exclusivement des données fictives. Le guide détaille la configuration de Mailpit et des clés temporaires. [Tests d’intégration](backend/README.md#checks-and-production-build)

```bash
docker compose -p zahraoui-cover-tests --env-file backend/.env.test --profile mail up -d --wait
(cd backend && node --env-file=.env.test node_modules/prisma/build/index.js migrate deploy)
npm --prefix backend run test:integration
```

Pour reproduire les tests navigateur, reprenez les variables de la configuration e2e pour une base jetable, avec chemins locaux et secrets générés. Le script démarre son API et son worker et utilise des adresses de boucle locale. [Configuration e2e](.github/workflows/e2e.yml) · [Guide CI](docs/37-GITHUB-ACTIONS-CI-CD.md#reproduce-locally)

```bash
npm --prefix backend run db:seed
npm --prefix backend run build
NODE_ENV=production npm --prefix frontend run build
npm --prefix e2e ci
(cd e2e && npx --no-install playwright install chromium)
npm --prefix e2e test
```

Les trois workflows GitHub Actions valident les builds et les tests, effectuent l’audit des dépendances et recherchent les secrets. Ils ne déploient pas l’application. Sur la révision `72fa664`, les exécutions hébergées ont validé **12 tests unitaires**, **72 tests d’intégration** et **44 routes pour chacune des quatre largeurs** de 390, 768, 1024 et 1440 px. Le contrôle de sécurité a également réussi sur cette révision. [CI](https://github.com/adamzahraoui/zahraoui-cover/actions/runs/46216746508) · [Régression navigateur](https://github.com/adamzahraoui/zahraoui-cover/actions/runs/46216746486) · [Sécurité](https://github.com/adamzahraoui/zahraoui-cover/actions/runs/46216746502)

## Déploiement

| Environnement | Usage |
| --- | --- |
| Développement local | Vite, Express et le worker sur l’hôte. PostgreSQL et Mailpit via Compose. |
| Staging Docker | Pile complète sur boucle locale avec des données fictives, indexation désactivée et courriels captés par Mailpit. |
| Production future | Infrastructure à approuver avec HTTPS, réseaux privés, secrets gérés, stockage chiffré, sauvegardes, supervision et courriels transactionnels. |

**Démonstration temporaire.** Un Quick Tunnel Cloudflare crée une adresse Internet temporaire. Toute personne ayant l’URL peut accéder au service exposé en l’absence d’une politique d’accès. Pour une démonstration interactive avec des données fictives, configurez l’origine HTTPS exacte et utilisez des comptes dédiés. Pour montrer uniquement l’interface, servez les captures statiques avec les commandes ci-dessous. Arrêtez le tunnel à la fin de la démonstration. [Procédure interactive](docs/40-OPERATIONS-RUNBOOK.md#https-demonstration-with-cloudflare-tunnel) · [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)

```bash
# Terminal 1, depuis la racine
python3 -m http.server 8091 --bind 127.0.0.1 --directory docs/screenshots
# Terminal 2, avec cloudflared installé
cloudflared tunnel --url http://127.0.0.1:8091
```

## État du projet

- [x] Site public et console d’administration reliés à l’API.
- [x] CRM, demandes, devis PDF, contrats, renouvellements, partenaires, documents et imports/exports implémentés.
- [x] Gestion du personnel, paramètres d’agence, journalisation, tests automatisés et staging Docker.
- [ ] Valider les coordonnées officielles, les identifiants réglementaires et les textes juridiques, de confidentialité et de cookies.
- [ ] Approuver les descriptions du catalogue et vérifier les partenariats avant publication.
- [ ] Confirmer les droits et l’autorisation de publication des photos, puis approuver le logo maître et l’identité visuelle des PDF.
- [ ] Valider le fournisseur SMTP, le domaine d’envoi et le suivi des livraisons.
- [ ] Préparer l’analyse antimalware, la quarantaine et le stockage privé avant l’ouverture des téléversements.
- [ ] Valider l’hébergement, TLS, les accès, la supervision, la restauration, la conservation des données et l’inventaire de sécurité.

Le projet est prêt pour les essais en staging contrôlé. La mise en production dépend de ces validations. [État détaillé](docs/15-IMPLEMENTATION-STATUS.md) · [Conditions de mise en production](docs/34-PRODUCTION-READINESS.md)

## Documentation

| Thème | Références |
| --- | --- |
| Produit et architecture | [Vue d’ensemble](docs/00-PROJECT-OVERVIEW.md) · [Architecture](docs/02-ARCHITECTURE.md) · [Frontend](docs/03-FRONTEND.md) |
| Données et API | [Base de données](docs/05-DATABASE.md) · [Routes API](docs/06-API-ENDPOINTS.md) · [Guide du backend](backend/README.md) |
| Authentification et sécurité | [Authentification](docs/07-AUTHENTICATION.md) · [Audit](docs/32-FINAL-SECURITY-AUDIT.md) |
| Tests et livraison | [Rapport de tests](docs/36-FINAL-TEST-REPORT.md) · [GitHub Actions](docs/37-GITHUB-ACTIONS-CI-CD.md) |
| Déploiement et exploitation | [Staging](docs/38-STAGING-DEPLOYMENT.md) · [Docker](docs/39-DOCKER-INFRASTRUCTURE-GUIDE.md) · [Exploitation](docs/40-OPERATIONS-RUNBOOK.md) · [Sauvegarde et restauration](docs/35-BACKUP-AND-RECOVERY.md) |
| Identité visuelle | [Audit Stitch, logo et photographie](docs/14-DESIGN-AUDIT.md#stitch-asset-recovery-and-frontend-integration) |

## Licence et propriété

Le dépôt ne contient aucun fichier de licence et GitHub ne recense aucune licence. La visibilité du dépôt ne vaut pas autorisation de réutiliser ou de redistribuer le code, le logo, les maquettes ou les images. Consultez le titulaire des droits concerné avant toute réutilisation ou diffusion.
