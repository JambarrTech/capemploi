# Déploiement Render — CAP EMPLOI

Le fichier [`render.yaml`](../render.yaml) crée un service web Node.js et une base PostgreSQL Render. Docker Compose reste la voie recommandée pour le développement local ; le service Render utilise le runtime Node afin d'exécuter `prisma migrate deploy` dans l'étape `preDeploy` avant chaque mise en service.

## Variables à renseigner dans Render

Les deux URLs de base de données sont câblées par le Blueprint depuis `cap-emploi-db`. Ne les recopiez pas, ne les publiez pas et ne les placez jamais dans `NEXT_PUBLIC_*`.

| Variable | Valeur Render / finalité | Statut |
| --- | --- | --- |
| `DATABASE_URL` | `fromDatabase: cap-emploi-db.connectionString` ; connexion de l'application | Créée par `render.yaml` |
| `DATABASE_URL_UNPOOLED` | même connexion directe, utilisée par Prisma pour les migrations | Créée par `render.yaml` |
| `NEXT_PUBLIC_APP_URL` | URL HTTPS canonique, par ex. `https://capemploi.sn` | À saisir |
| `CSRF_ALLOWED_ORIGINS` | La même origine HTTPS que l'URL canonique. Plusieurs origines explicitement autorisées sont séparées par une virgule. | À saisir |
| `COOKIE_SECURE` | `true` | Créée par `render.yaml` |
| `TRUST_PROXY_HEADERS` | `true` ; Render termine TLS et relaie l'IP | Créée par `render.yaml` |
| `RATE_LIMIT_REQUIRED` | `true` ; l'API refuse les mutations si Redis est indisponible | Créée par `render.yaml` |
| `UPSTASH_REDIS_REST_URL` | URL REST de la base Upstash dédiée à CAP EMPLOI | À saisir (secret) |
| `UPSTASH_REDIS_REST_TOKEN` | Jeton REST Upstash | À saisir (secret) |
| `RESEND_API_KEY` | Clé Resend limitée à l'envoi depuis le domaine CAP EMPLOI | À saisir (secret) |
| `RESEND_FROM` | Expéditeur sur un domaine Resend vérifié, ex. `CAP EMPLOI <noreply@capemploi.sn>` | À saisir |
| `ANTHROPIC_API_KEY` | Clé serveur du fournisseur IA ; jamais `NEXT_PUBLIC_*` | À saisir (secret) |
| `CV_DIAGNOSTIC_MODEL` | Identifiant du modèle Anthropic validé pendant la recette | À saisir |
| `CV_DIAGNOSTIC_ENABLED` | `false` à la première mise en ligne ; passer à `true` seulement après la recette IA | Créée par `render.yaml` |
| `NODE_VERSION` | `22.17.0` | Créée par `render.yaml` |

`NODE_ENV`, `PORT` et `RENDER_EXTERNAL_URL` sont fournis par Render : ne les renseignez pas. `POSTGRES_DB`, `POSTGRES_USER` et `POSTGRES_PASSWORD` n'appartiennent qu'à Docker Compose local et ne doivent pas être créés sur Render.

## Mise en service

1. Poussez `render.yaml` et toutes les migrations Prisma sur la branche de déploiement.
2. Dans Render, créez le Blueprint depuis le dépôt. Render demandera les valeurs `sync: false` ; saisissez-les dans le tableau ci-dessus.
3. Ajoutez et vérifiez le domaine HTTPS, puis fixez exactement ce domaine dans `NEXT_PUBLIC_APP_URL` et `CSRF_ALLOWED_ORIGINS`. Redéployez après toute modification.
4. Configurez le domaine d'envoi dans Resend avant de fournir `RESEND_FROM`. La réinitialisation de mot de passe appelle l'API Resend directement, avec une clé d'idempotence ; aucun lien sensible n'est journalisé en production.
5. Créez une base Upstash distincte. Avec `RATE_LIMIT_REQUIRED=true`, une indisponibilité Redis renvoie `503` plutôt que de dégrader la protection anti-abus en mémoire locale.
6. Vérifiez `GET /api/health`, l'inscription, la connexion, la réinitialisation, les rôles, une candidature et la migration dans les logs de prédéploiement. Le diagnostic IA doit rester désactivé jusqu'à la recette fonctionnelle et métier.

## Ce que le Blueprint ne peut pas décider

Le Blueprint prépare l'infrastructure, mais ne remplace pas les décisions de mise en conformité : propriétaire du domaine, compte Upstash, domaine e-mail vérifié, clé IA, responsable de traitement, politique de conservation, stockage privé des CV et sauvegardes/restaurations testées. Ces points restent des conditions d'ouverture publique dans la roadmap.
