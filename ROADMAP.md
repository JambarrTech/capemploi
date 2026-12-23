# Roadmap CAP EMPLOI

> Mise à jour du 23 décembre 2026 : le CRUD offre/parcours/publication est maintenant livré (édition, suppression et contrôle de propriété). Le back-office permet de valider les entreprises, gérer les comptes, créer/suspendre des modérateurs et conserver une justification auditée lors du masquage ou de la suppression d'une publication. Les favoris sont synchronisés, les alertes et notifications ont une API. Le dépôt sécurisé de CV reste dépendant d'un stockage objet privé et d'un antivirus ; quiz, attestations vérifiables, référentiel administrable et suivi des coûts IA restent à construire avant d'être présentés comme terminés.

Ce document reflète l'état réel du projet au 23 décembre 2026. Une fonctionnalité est marquée **réalisée** uniquement lorsqu'elle possède une interface, une API, des contrôles d'accès et une persistance en base ; les éléments de démonstration ou de production incomplète restent dans les priorités à livrer.

## Fonctionnalités réalisées

### Comptes et espaces

- [x] Inscription, connexion et déconnexion avec sessions serveur `httpOnly`.
- [x] Rôles **étudiant / élève**, **entreprise**, **administrateur** et **modérateur** ; le modérateur est limité à la modération des publications et le profil étudiant conserve aussi l'historique des comptes candidats existants.
- [x] Réinitialisation de mot de passe avec jeton expirant, à usage unique, révocation des sessions et e-mail transactionnel Resend (configuration requise en production).
- [x] Espace candidat : tableau de bord, profil, candidatures, parcours de formation, diagnostic CV et publication communauté.
- [x] Espace entreprise : tableau de bord, validation du dossier par l'administration, publication d'offres et d'activités, consultation des candidatures, création de parcours et publication communauté.
- [x] Back-office : validation/rejet des entreprises, gestion et suspension des comptes, création/suspension des modérateurs et modération justifiée/auditée des publications.

### Emploi, stages et missions freelance

- [x] Publication d'offres par les entreprises vérifiées.
- [x] Types d'offres : emploi, stage, alternance, freelance, stage de vacances, job étudiant et mission freelance étudiante.
- [x] Recherche, filtres par mot-clé, ville et type de contrat ; détail d'offre.
- [x] Candidature candidat avec lettre de motivation et suivi des statuts par l'entreprise.
- [x] Contrôle des entreprises avant publication et modération administrateur.

### Formation pré-emploi et accompagnement

- [x] Catalogue de parcours de formation pré-emploi avec niveaux.
- [x] Étapes de formation : leçon, atelier, projet et simulation d'entretien.
- [x] Inscription, progression, rendu de projet et validation/commentaire par entreprise ou administrateur.
- [x] Activités d'employabilité : atelier, formation, job dating, hackathon et concours ; inscription avec contrôle de capacité.
- [x] Communauté : forum, projets, questions et publications de type hackathon.

### Diagnostic CV assisté par IA

- [x] Diagnostic à partir de texte collé ou d'un PDF de 5 Mo maximum.
- [x] Masquage des données personnelles avant l'appel à l'IA.
- [x] Analyse structurée : structure, clarté, pertinence, mots-clés, rédaction et potentiel ; score global, points forts, améliorations et conseils.
- [x] Recommandation de zéro à trois parcours déjà publiés dans CAP EMPLOI.
- [x] Validation stricte de la réponse IA, quota par candidat, délai maximal et conservation de l'historique.

### Socle technique et sécurité

- [x] Exécution locale Docker : application Next.js, PostgreSQL, migrations et endpoint de santé.
- [x] Contrôles d'autorisation par rôle, validation Zod, protection d'origine sur les mutations et rate limiting partagé imposable (`RATE_LIMIT_REQUIRED=true`).
- [x] En-têtes de sécurité, mots de passe hashés, cookies sécurisés par défaut en production et jetons de session/réinitialisation hashés.
- [x] Identité visuelle CAP EMPLOI : logo, accueil et palette de la maquette de référence.

## Écarts identifiés dans la demande produit

| Besoin | État actuel | Travail restant |
| --- | --- | --- |
| Analyse et débouchés de toutes les filières | Partiel | La page Débouchés couvre six domaines avec métiers, compétences et étapes. Il manque le référentiel administrable, sourcé et versionné, ainsi que le moteur de correspondance explicable. |
| Analyse du CV | V1 protégée | Le CV est masqué avant l'IA, le consentement versionné est obligatoire et l'interrupteur d'urgence est disponible. Il manque le rapprochement avec le référentiel de métiers, la justification par compétence et une revue qualité humaine. |
| Préparation aux certifications | Partiel | Un catalogue initial de préparation est disponible. Restent organismes validés, examens blancs, coûts/dates et attestations vérifiables. |
| Stages de vacances et petits jobs étudiants | V1 | Catégories dédiées, durée, volume horaire, télétravail, âge minimum et charte entreprise sont disponibles. Restent signalement, information candidat et contrôles métier par secteur. |
| Événements, concours et hackathons | V1 | Concours, date limite, organisateur, conditions, récompense, lien d'inscription et résultats sont disponibles. Restent rappels et export calendrier. |
| Espace entreprise | V1 | Publication, activités, candidatures et validation administrative sont disponibles. Restent statistiques, vivier candidat, messagerie et gestion d'équipe. |
| Formation pré-emploi | V1 | Parcours, étapes, progression et validation sont disponibles. Restent contenu multimédia, évaluations, attestations et préparation aux certifications. |
| Connexion/déconnexion entreprise ou étudiant/élève | Réalisé | Rôles, sessions sécurisées et profil étudiant/élève (établissement, filière, disponibilités, intérêts) sont disponibles. La confirmation de compte par e-mail reste à ajouter. |
| Demande d'emploi ou stage | V1 | La candidature avec lettre et suivi de statut est disponible. Restent CV privé, pièces jointes sécurisées, brouillon et notifications. |
| Publication d'offres par les entreprises | V1 | Publication contrôlée par entreprise vérifiée et modération sont disponibles. Restent planification, expiration, duplication et statistiques de performance. |

## État réel des CRUD métier

| Domaine | Créer | Lire | Modifier | Supprimer | Écart à fermer |
| --- | --- | --- | --- | --- | --- |
| Profil candidat | Oui | Oui | Oui | Non applicable | CV privé et pièces jointes sécurisées restent à livrer. |
| Publications communauté | Oui | Oui | API prête | API prête | Ajouter les boutons Modifier/Supprimer réservés à l'auteur dans l'interface. |
| Offres entreprise | Oui | Oui | Statut seulement | Non | Édition complète, brouillon, fermeture et suppression sécurisée à exposer dans l'espace entreprise. |
| Activités / concours | Oui | Oui | Non | Non | Ajouter routes propriétaire, écran de gestion, édition, annulation et suppression. |
| Parcours de formation | Oui | Oui | Statut seulement | Non | Ajouter édition des informations et étapes, archivage/suppression et confirmations. |
| Candidatures | Oui | Oui | Statut seulement | Non applicable | Ajouter notes recruteur, historique et notifications. |
| Administration | Modération, validation entreprise et comptes | Oui | Oui | Oui pour les publications (motif + journal d'audit) | Ajouter l'interface de consultation/recherche du journal d'audit et une procédure « break-glass » pour les administrateurs. |

## P0 — prérequis avant ouverture publique

Le contexte et les limites du diagnostic IA sont documentés dans [`docs/AI_CONTEXT.md`](docs/AI_CONTEXT.md). Les points ci-dessous restent bloquants avant toute ouverture au public.

- [~] Brancher l'e-mail transactionnel : la réinitialisation utilise désormais Resend et ne journalise aucun lien en production. Restent confirmation de compte, validation entreprise et notifications de candidature.
- [ ] Configurer l'URL HTTPS canonique (`NEXT_PUBLIC_APP_URL`), le TLS au reverse proxy et les cookies sécurisés ; ne définir `TRUST_PROXY_HEADERS=true` que derrière un proxy qui nettoie ces en-têtes.
- [~] Installer le rate limit Redis partagé : l'intégration Upstash et le mode de refus sécurisé sont prêts, mais les secrets, alertes 401/403/429/5xx et le journal d'audit administrateur restent à configurer.
- [ ] Mettre en place sauvegardes PostgreSQL chiffrées, restauration testée, rétention et supervision.
- [ ] Remplacer l'URL de CV libre par un stockage privé : dépôt direct signé, antivirus, contrôle MIME/taille, suppression et export des données.
- [ ] Écrire les pages légales : confidentialité, consentement IA, conditions d'utilisation, signalement, politique de conservation et droit de suppression/export.
- [ ] Réaliser une recette sécurité : contrôle d'accès candidat/entreprise/admin, tests de reset, abus de formulaires, CSP et audit de dépendances.
- [ ] Désigner un responsable de traitement et un responsable sécurité ; documenter la procédure d'incident, la suppression/export des données et les contacts utilisateurs.
- [~] Obtenir et stocker le consentement explicite, versionné et révocable avant tout envoi d'informations de profil à l'IA : le consentement et sa version sont désormais contrôlés côté serveur. Restent validation juridique du texte et voie d'orientation complète sans IA.
- [~] Mettre en place un interrupteur d'urgence pour désactiver le diagnostic IA, des plafonds de coût, le suivi des erreurs fournisseur et une revue humaine d'échantillons anonymisés : l'interrupteur est livré ; les plafonds, métriques et revue restent à faire.
- [ ] Valider le parcours complet en préproduction : inscription, rôles, publication, candidature, modération, diagnostic CV, restauration de sauvegarde et charge attendue.

## P1 — orientation, emploi étudiant et événements

- [x] Créer les profils **élève/étudiant** : établissement, niveau, filière, année de fin d'études prévue et ville.
- [x] Ajouter au profil étudiant les disponibilités, centres d'intérêt, le diplôme préparé et un consentement IA révocable.
- [~] Créer le référentiel des filières : la première version visible couvre six domaines ; restent administration, sources, diplômes et versionnage.
- [x] Ajouter la page « Débouchés » : métiers possibles par domaine, compétences à acquérir et prochaines étapes.
- [x] Ajouter les catégories d'offre `STAGE_VACANCES`, `JOB_ETUDIANT` et `MISSION_FREELANCE_ETUDIANTE` avec durée, volume horaire, rémunération et télétravail.
- [~] Ajouter les garde-fous emploi étudiant : âge minimum, volume horaire et charte entreprise sont requis à la publication. Restent signalement et information dédiée des candidats.
- [x] Ajouter `CONCOURS` aux activités, plus date limite, organisateur, conditions, prix/récompense, lien d'inscription et résultats.
- [~] Créer un calendrier filtrable : la liste chronologique est filtrable par type ; restent rappel e-mail/push et export calendrier.
- [~] Mettre en place les favoris : favoris locaux d'offres disponibles ; restent synchronisation de compte, alertes et recommandations personnalisées.
- [ ] Ajouter recherche avancée et pagination pour offres, entreprises, événements et communauté.

## P1 — formation et certifications

- [~] Créer un catalogue de certifications : fiches de préparation disponibles ; restent organisme validé, coût, date et lien officiel.
- [ ] Associer chaque parcours pré-emploi à des certifications et à des métiers cibles.
- [ ] Ajouter quiz, évaluations, examens blancs, correction, seuil de réussite et plan de rattrapage.
- [ ] Générer une attestation CAP EMPLOI vérifiable après parcours validé ; ajouter code/URL de vérification public.
- [ ] Ajouter vidéos, documents, liens externes validés et progression détaillée par étape.

## P1 — méthode IA : CV, filières et débouchés

### Principe

L'IA ne doit pas décider d'une embauche ni inventer un débouché. Elle assiste le candidat avec des recommandations explicables, fondées sur un référentiel CAP EMPLOI validé par des conseillers emploi et établissements partenaires.

### Flux à mettre en œuvre

1. **Référentiel structuré** — administrer les filières, diplômes, compétences, métiers, secteurs, certifications et parcours ; chaque relation est sourcée, datée et validée par un responsable.
2. **Extraction protégée** — lire le texte du CV, supprimer nom, e-mail, téléphone, adresse et identifiants ; refuser les fichiers non conformes.
3. **Extraction de compétences** — détecter études, expériences, projets, outils, langues et compétences transférables dans un format JSON validé.
4. **Moteur déterministe de correspondance** — comparer les compétences extraites au référentiel ; calculer un score explicable par métier (compétences présentes, à développer, niveau et intérêts déclarés).
5. **IA générative contrôlée** — utiliser le modèle uniquement pour reformuler les conseils, expliquer les écarts et proposer un plan d'action ; lui fournir exclusivement les métiers et parcours récupérés du référentiel, jamais une liste inventée.
6. **Résultat vérifié** — valider la réponse par schéma, conserver la version du référentiel et du modèle, afficher les sources et un avertissement : « recommandation d'orientation, pas une garantie d'emploi ».
7. **Amélioration continue** — recueillir l'avis du candidat (« utile / non utile »), échantillonner les résultats pour revue humaine et mesurer les erreurs par filière, genre, zone et niveau afin de détecter les biais.

### Données et garde-fous indispensables

- [ ] Ajouter les tables de référentiel : `StudyField`, `Qualification`, `Skill`, `Occupation`, `Certification` et leurs relations versionnées.
- [x] Ajouter au profil étudiant : établissement, niveau, filière et année de fin d'études prévue.
- [x] Ajouter le diplôme préparé, les intérêts et le consentement explicite, versionné et révocable au traitement IA.
- [ ] Ajouter au diagnostic : débouchés recommandés, compétences détectées, compétences manquantes, justification, version du modèle et version du référentiel.
- [ ] Mettre en file les traitements IA longs, prévoir reprise/annulation, coût maximal par candidat et cache des diagnostics identiques.
- [~] Ne jamais envoyer le CV brut à un modèle sans anonymisation ; le masquage et le contrôle du consentement sont livrés. Reste à formaliser l'interdiction d'entraînement et son contrôle fournisseur.
- [ ] Prévoir une voie sans IA : questionnaire d'orientation et consultation du référentiel par l'utilisateur.
- [ ] Tester les réponses avec un jeu de CV anonymisés, revus par des conseillers, en français et selon les filières réellement couvertes.

## P2 — montée en puissance

- [ ] Messagerie ou prise de rendez-vous candidat–recruteur avec signalement et modération.
- [ ] Gestion d'équipe entreprise, rôles recruteur et historique des actions.
- [ ] Tableaux de bord : entonnoir de candidature, activité recruteur, suivi des formations, insertion et export CSV.
- [ ] Paiements/abonnements entreprise, factures et droits par plan.
- [ ] Intégrations ATS, calendriers, organismes de formation et import d'offres.
- [ ] PWA/mobile, mode faible connexion et notifications push avec consentement.
- [ ] Accessibilité WCAG 2.2 AA, français/Wolof, tests end-to-end et tests de charge.

## Ordre recommandé de réalisation

1. Fermer P0, en particulier e-mail, stockage CV, conformité et sécurité.
2. Construire le référentiel filières/métiers avant d'étendre l'IA : c'est la source de vérité des débouchés.
3. Livrer profils élève/étudiant, stages de vacances, jobs étudiants et calendrier concours/événements.
4. Ajouter certifications, évaluations et attestations vérifiables.
5. Mettre en production le moteur IA contrôlé, avec tests métier, consentement et suivi des biais.
