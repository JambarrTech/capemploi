# CAP EMPLOI — plateforme web emploi & employabilité

CAP EMPLOI est une application web full-stack pour connecter des candidats et des entreprises au Sénégal : publication d’offres, candidatures, activités d’employabilité et espace communautaire.

- **Stack** : Next.js 16 (App Router) + React 19 + TypeScript
- **Base de données** : PostgreSQL (Neon) via Prisma
- **Auth** : session cookie `httpOnly` (jeton hashé en base), rôles `CANDIDATE`, `COMPANY`, `ADMIN`, `MODERATOR`

## Fonctionnalités

### Espace public
- **Accueil** (`/`) : hero, recherche d’offres, carrousel des dernières offres publiées (9 plus récentes), mise en avant des activités, étapes « Comment ça marche », chiffres clés, partenaires et FAQ.
- **Carrousel « Dernières offres »** : 1 carte sur mobile, 2 sur tablette, 3 sur desktop ; défilement automatique toutes les 4 s (pause sur interaction/survol, reprise après 6 s), pause si onglet masqué ou section hors écran, respect de `prefers-reduced-motion`, navigation par flèches et points, lien « Voir plus » vers la liste complète.
- **Offres** (`/offres`) : liste des offres publiées avec filtres (`q`, ville, type de contrat : emploi/stage/alternance/freelance).
- **Détail d’une offre** (`/offres/[id]`) : description, profil recherché, conditions, salaire, date limite, informations entreprise, badge « Entreprise vérifiée » (NINEA contrôlé). Un candidat connecté peut postuler avec lettre de motivation ; le statut de candidature est affiché.
- **Employabilité** (`/employabilite`) : liste des activités publiées (atelier, formation, job dating, hackathon), filtre par type, inscription d’un candidat connecté, CTA de publication pour les entreprises.
- **Communauté** (`/communaute`) : publications (forum, projet, question, hackathon), filtre par catégorie, hackathons à venir, accès à la création de publication selon le rôle.
- **Entreprises** (`/entreprises`) : page de présentation du recrutement côté entreprise (bénéfices, étapes, tarifs/FAQ, CTA).
- **Authentification** : inscription candidat ou entreprise (`/inscription`), connexion (`/connexion`), mot de passe oublié / réinitialisation (`/mot-de-passe-oublie`, `/reinitialiser-mot-de-passe`), page d’attente après inscription entreprise (`/inscription/en-attente`).

### Espace candidat (protégé, rôle `CANDIDATE`)
- Tableau de bord (`/candidat`) : suivi des candidatures et des inscriptions aux activités.
- Profil (`/candidat/profil`) : informations personnelles/profil candidat (nom, téléphone, ville, titre, bio, compétences, CV URL).
- Publication (`/candidat/nouvelle-publication`) : créer une publication communauté.

### Espace entreprise (protégé, rôle `COMPANY` vérifiée)
- Tableau de bord (`/entreprise`).
- Publier une offre (`/entreprise/publier-offre`).
- Publier une activité (`/entreprise/publier-activite`).
- Gérer les candidatures reçues (`/entreprise/candidatures`) et consulter le profil candidat.
- Publier dans la communauté (`/entreprise/nouvelle-publication`).
- L’inscription entreprise collecte les informations légales (NINEA, RCCM, secteur, etc.). Le compte entreprise est utilisable pour les actions recruteur après validation admin.

### Back-office admin (protégé, rôle `ADMIN`)
- Connexion admin dédiée (`/admin/connexion`).
- Dashboard (`/admin`).
- Validation des entreprises / dossier NINEA (`/admin/entreprises`, `/admin/entreprises/dossier`).
- Gestion des utilisateurs (`/admin/utilisateurs`).
- Création, activation et suspension de modérateurs (`/admin/moderateurs`).
- Modération des offres (`/admin/offres`).
- Modération de la communauté (`/admin/communaute`) : masquage ou suppression avec justification obligatoire et journal d'audit.
- Paramètres (`/admin/parametres`).

## Démarrage

### Prérequis
- Node.js **>= 20.9** (voir `.nvmrc`, Node 22 recommandé)
- Une base PostgreSQL (Neon recommandé)

### Installation

```bash
npm ci
cp .env.example .env.local   # renseigner les variables
npx prisma generate
npm run dev                  # http://localhost:3000
```

> Évitez de placer le projet dans un dossier synchronisé (OneDrive/Dropbox) : cela peut verrouiller `.next`/`node_modules` sous Windows. Ne lancez pas `next build` pendant qu’un `next dev` tourne sur le même dossier.

### Démarrage avec Docker (recommandé pour le local)

Prérequis : Docker Desktop avec Docker Compose v2. Aucun Node.js ni PostgreSQL n'est requis sur la machine hôte.

```bash
docker compose up --build
```

L'application est disponible sur `http://localhost:3000`. Compose démarre PostgreSQL sur son réseau interne, attend son état sain, applique les migrations Prisma, puis lance l'application. Seul le port web est lié à `127.0.0.1` : PostgreSQL n'est pas exposé à l'hôte ni au réseau local.

Pour charger les comptes et données de démonstration, dans un second terminal :

```bash
docker compose --profile seed run --rm seed
```

Le jeu de démonstration contient des mots de passe connus : ne l'utilisez jamais dans un environnement partagé ou de production. Pour arrêter l'environnement, utilisez `docker compose down`. La base est conservée dans le volume `postgres_data`; pour la supprimer volontairement avec les données locales, utilisez `docker compose down -v`.

Après le seed local, ouvrez `http://localhost:3000/admin/connexion` et connectez-vous avec `admin@jobsinc.sn` / `Password123!`. L'administrateur peut ensuite créer les modérateurs depuis `/admin/moderateurs` ; ce rôle est limité au tableau de bord et à la modération communautaire.

## Variables d’environnement

Voir `.env.example` :

```env
DATABASE_URL="postgresql://...pooler..."
DATABASE_URL_UNPOOLED="postgresql://...direct..."
# NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- `DATABASE_URL` : connexion PostgreSQL (pooler recommandé en production).
- `DATABASE_URL_UNPOOLED` : connexion directe (migrations Prisma).
- `NEXT_PUBLIC_APP_URL` : URL publique (utile pour les liens de réinitialisation de mot de passe).
- `CSRF_ALLOWED_ORIGINS` : liste d'origines séparées par des virgules autorisées à soumettre des requêtes mutantes. Docker local autorise `localhost:3000` et `127.0.0.1:3000` ; en production, conservez uniquement le domaine HTTPS public.
- `COOKIE_SECURE` : à laisser absent en production (cookie HTTPS obligatoire). Docker local le positionne à `false` uniquement parce qu'il sert l'application en HTTP sur `localhost`.
- `TRUST_PROXY_HEADERS` : à mettre à `true` uniquement derrière un reverse proxy de confiance qui remplace les en-têtes `X-Forwarded-*` envoyés par les clients.
- `RATE_LIMIT_REQUIRED` : `true` en production avec les deux variables Upstash ; une panne Redis protège alors l'API par un refus temporaire plutôt que par un fallback local.
- `RESEND_API_KEY` / `RESEND_FROM` : envoi transactionnel de la réinitialisation de mot de passe. L'adresse expéditrice doit appartenir à un domaine vérifié chez Resend.
- `ANTHROPIC_API_KEY`, `CV_DIAGNOSTIC_MODEL`, `CV_DIAGNOSTIC_ENABLED` : diagnostic CV côté serveur. L'interrupteur doit rester à `false` jusqu'à la recette IA.

La procédure complète et toutes les valeurs à saisir pour Render sont dans [docs/RENDER_DEPLOYMENT.md](docs/RENDER_DEPLOYMENT.md). Le Blueprint [render.yaml](render.yaml) ne contient aucun secret.

## Scripts

```bash
npm run dev          # serveur de développement
npm run build        # build de production
npm start            # serveur de production
npm run lint         # ESLint
npm run typecheck    # TypeScript (tsc --noEmit)
npm run test         # tests unitaires (node --test + tsx)
npm run test:watch   # tests en watch
npm run format       # formatage Prettier (src)
npm run format:check # vérification du formatage
npm run check        # lint + typecheck + test + build
```

## Architecture

```text
src/
  app/                       Routes App Router (composition fine)
    (home)/                  Accueil public
    (visitor)/               Pages publiques (offres, employabilité, communauté, auth, etc.)
    candidat/                Espace candidat
    entreprise/              Espace entreprise
    admin/                   Back-office admin + /admin/connexion
    api/                     Route Handlers
  features/<domaine>/        UI métier par domaine (pages/composants)
  components/
    ui/                      Composants UI réutilisables
    layout/                  Header, footer, shells, sidebars
  lib/
    routes.ts                Routes centralisées
    navigation.ts            Menus / état actif
    auth/                    Session, guards, hash tokens/mots de passe
    api/                     Helpers API (réponses, CSRF/origin, rate limit, erreurs)
    validation/              Schémas Zod
    db.ts                    Client Prisma
    format.ts                Formatage (dates, libellés, initiales)
  styles/                    tokens.css, base.css, components.css, layout.css
  proxy.ts                   Garde de premier niveau (cookie de session)
prisma/
  schema.prisma              Modèle de données
```

Principes :
- **Routes centralisées** dans `src/lib/routes.ts`.
- **Protection en profondeur** : `src/proxy.ts` (présence cookie) + layouts serveur (`requireUser`) + API (`requireApiSession` / `requireVerifiedCompany`).
- **Validation** des entrées API avec Zod.
- **Mutations API** protégées par contrôle d’origine (same-origin) et rate limiting.
- **Styles** pilotés par variables CSS (`src/styles/tokens.css`).

## Modèle de données (aperçu)

Entités principales (Prisma) :
- `User` : compte, rôle (`CANDIDATE`/`COMPANY`/`ADMIN`), statut, profil candidat.
- `Company` : entreprise liée à un owner, NINEA/RCCM, statut de vérification (`PENDING`/`VERIFIED`/`REJECTED`).
- `Offer` : offre publiée par une entreprise (type, ville, description, profil, conditions, salaire, date limite, statut).
- `Application` : candidature candidat ↔ offre (statut `SENT`/`REVIEWING`/`INTERVIEW`/`HIRED`/`REJECTED`, unique par offre+candidat).
- `Activity` / `ActivityRegistration` : activité d’employabilité et inscriptions.
- `Post` : publication communauté (catégorie/statut/modération).
- `Session` / `PasswordResetToken` : sessions et réinitialisation de mot de passe (jetons hashés).

## API (aperçu)

- **Auth** : `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- **Offres** : `GET/POST /api/offers`, `GET/PATCH/DELETE /api/offers/[id]`, `POST /api/offers/[id]/apply`
- **Candidatures** : `PATCH /api/applications/[id]` (mise à jour statut côté entreprise)
- **Profil** : `PATCH /api/profile`
- **Activités** : `GET/POST /api/activities`, `POST /api/activities/[id]/register`
- **Communauté** : `GET/POST /api/posts`
- **Admin** : `PATCH/DELETE /api/admin/companies/[id]`, `/api/admin/users/[id]`, `/api/admin/offers/[id]`, `/api/admin/posts/[id]`, `/api/admin/activities/[id]`

## Sécurité

- Sessions `httpOnly` (hash SHA-256 en base, expiration, révocation), mots de passe hashés (`bcryptjs`).
- Contrôles d’accès serveur (proxy + layouts + handlers API) selon rôle/statut.
- Vérification stricte de l'origine sur les mutations et rate limiting.
- Jetons de réinitialisation à usage unique, non journalisés en production ; cookies sécurisés par défaut en production.
- En-têtes de sécurité dans `next.config.mjs` (CSP, HSTS en production, X-Frame-Options, nosniff, Referrer/Permissions-Policy).
- Réponses sensibles en `no-store`.

> Note : la CSP autorise encore `'unsafe-inline'` (scripts/styles inline Next.js). Pour une exposition production à fort risque, prévoir un durcissement (nonce).

## Qualité

- CI GitHub Actions (`.github/workflows/ci.yml`) : lint, format check, typecheck, tests, build.
- `npm run check` exécute la vérification complète en local.
- Tests unitaires Node (`node --test` + `tsx`) sur utilitaires critiques (format, routes, validation, helpers API/sécurité).

## Notes de développement

- Le client Prisma est généré dans `src/generated/prisma` (`npx prisma generate`).
- Le rate limit API utilise Upstash Redis lorsqu'il est configuré ; `RATE_LIMIT_REQUIRED=true` l'impose en production. Sans cette option, le fallback mémoire n'est adapté qu'au développement local ou à une instance unique.
- Le détail d’offre est servi par la route dynamique `/offres/[id]`.
- Les fonctionnalités et prérequis de production restants sont suivis dans [ROADMAP.md](ROADMAP.md).
