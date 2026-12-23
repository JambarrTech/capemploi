# Performance et supervision

## Correctifs livrés

- Les données publiques de l'accueil sont conservées 60 secondes dans le cache Next.js : neuf offres et les compteurs ne déclenchent plus cinq requêtes PostgreSQL à chaque visite.
- Les favoris ne déclenchent plus une requête HTTP par carte d'offre. Ils sont chargés avec la requête des offres pour un candidat connecté.
- L'en-tête public ne bloque plus le rendu initial sur une lecture de session ; il récupère la session après l'affichage.
- Les index `pg_trgm` accélèrent les recherches partielles de poste, ville et entreprise après application de la migration.

## Vérification en production

1. Surveiller `GET /api/health` depuis Render toutes les 60 secondes et déclencher une alerte après deux réponses non-`200`.
2. Suivre p50/p95/p99 des routes `/`, `/offres`, `/api/offers` et `/api/cv-diagnostic`, avec le taux d'erreur et la latence PostgreSQL.
3. Alerter si le taux de `5xx` dépasse 1 % sur 5 minutes, si la santé est indisponible ou si la connexion PostgreSQL approche sa limite.
4. Ne jamais enregistrer de CV, jeton, mot de passe ou contenu de candidature dans les logs.

## Diagnostic local

```powershell
docker compose up -d
curl http://localhost:3000/api/health
docker compose logs --tail=100 app
```

Après toute migration :

```powershell
docker compose up -d --build
```
