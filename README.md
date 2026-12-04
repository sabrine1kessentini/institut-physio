# Centre Institut Physio · site web

Site vitrine du Centre Institut Physio (kinésithérapie, Centre Ville, Sfax), avec prise de rendez-vous en ligne sans compte.

**Stack :** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Drizzle ORM + SQLite/Turso. C'est le framework créé par Vercel : le déploiement ne demande aucune configuration.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de production (le même que Vercel)
```

## Avant la mise en ligne : à compléter

Tout est centralisé, il n'y a pas besoin de toucher aux composants.

| Fichier | Quoi |
|---|---|
| `src/lib/site.ts` | Téléphone, WhatsApp, adresse exacte, liens Google Maps et avis, réseaux sociaux, **horaires** |
| `src/lib/services.ts` | Liste des soins réellement pratiqués (grille, carte du corps, formulaire) |
| `src/lib/reviews.ts` | Vrais avis Google à afficher (vide = note globale + lien Google) |
| `src/components/Logo.tsx` + `src/app/icon.svg` | Remplacer le logo provisoire par le vrai logo |
| `src/components/Faq.tsx` | Faire relire les réponses par l'équipe |
| `public/images/` | Photos du centre, puis renseigner `heroImage` et `gallery` dans `site.ts` |

Recherchez `TODO` dans le projet pour retrouver chaque point.

## Espace admin (`/admin`)

Accessible sur `https://votre-site/admin`, protégé par e-mail et mot de passe.

| Page | Contenu |
|---|---|
| Tableau de bord | RDV du jour, demandes à confirmer, encaissé du mois, reste à encaisser, rappels pour demain, charge de l'équipe |
| Rendez-vous | Planning du jour en colonnes (une par membre) et liste filtrable ; affectation d'un membre en un clic, détection des conflits d'horaire |
| Fiche RDV | Statut, modification, prix, acompte, encaissements, relance WhatsApp, historique |
| Clients | Fidélité (Nouveau → Régulier → Fidèle → VIP), séances, absences, total payé, clients inactifs |
| Paiements | Acomptes à percevoir, soldes impayés, relances WhatsApp avec suivi, derniers paiements |
| Équipe | Les 5 membres : nom, rôle, couleur, actif ou non |
| Paramètres | Mot de passe, comptes administrateurs supplémentaires |

En local, la base est le fichier `local.db` (créé tout seul). Identifiants par défaut en développement : `admin@institutphysio.tn` / `admin1234`.

Les relances ouvrent WhatsApp avec un message prérempli, puis sont enregistrées dans l'historique. L'envoi reste manuel (un clic).

## Rendez-vous : comment ça marche

1. Le visiteur choisit un soin, un jour, un créneau et laisse ses coordonnées.
2. Une Server Action (`src/app/actions.ts`) valide la demande côté serveur (anti-spam inclus) et l'enregistre dans l'admin avec le statut « À confirmer ».
3. **Si l'e-mail est configuré**, la demande est envoyée au centre via [Resend](https://resend.com) (offre gratuite). Le patient peut aussi confirmer sur WhatsApp.
4. **Sinon**, le patient finalise en envoyant le message pré-rempli sur WhatsApp.
5. Chaque demande est aussi écrite dans les logs Vercel (`[RDV] …`).

Le créneau est une préférence : le centre rappelle pour confirmer, puis passe le RDV en « Confirmé » dans l'admin.

## Déployer sur Vercel

1. Pousser le projet sur GitHub.
2. Sur [vercel.com](https://vercel.com) : **Add New → Project**, importer le dépôt. Vercel détecte Next.js automatiquement.
3. Créer la base de données : dans Vercel, **Storage → Marketplace → Turso** (offre gratuite), ou sur [turso.tech](https://turso.tech). Récupérer l'URL et le jeton.
4. Dans **Settings → Environment Variables**, ajouter les variables de `.env.example` :
   - `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` : la base (obligatoire, Vercel ne peut pas écrire de fichier)
   - `SESSION_SECRET` : 32 caractères aléatoires
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` : le premier compte admin
   - `NEXT_PUBLIC_SITE_URL` : l'URL finale du site
   - `RESEND_API_KEY`, `BOOKING_EMAIL_TO`, `BOOKING_EMAIL_FROM` : facultatif, e-mail à chaque demande
5. Déployer. Les tables et l'équipe initiale sont créées automatiquement au premier accès. Chaque `git push` redéploie le site.
6. Se connecter sur `/admin`, puis changer le mot de passe dans Paramètres.
7. Optionnel : brancher un nom de domaine (ex. `institutphysio.tn`) dans **Settings → Domains**.
