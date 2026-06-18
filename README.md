# Leya — Cockpit pour property managers

SaaS B2B qui se branche sur le channel manager du property manager (PMS) et
orchestre l'opérationnel : coordination ménage, reporting propriétaires, vue
unifiée des villas, et concierge IA premium.

> Lis `SPEC.md` en entier avant de coder. Règle de travail : **une phase à la
> fois**, on valide chaque phase avant la suivante.

## Stack

- **Next.js 16 (App Router) + TypeScript + Tailwind v4**
- **Supabase** — Postgres + Auth + Row Level Security (isolation multi-tenant)
- IA (Phase 3) : **Claude Haiku 4.5**
- Paiements (Phase 4) : **Stripe**
- Intégration (Phase 1) : adaptateur **Hospitable** (OAuth + webhooks)

## État : Phase 0 — Fondations ✅

- Scaffold Next.js + TS + Tailwind
- Clients Supabase (browser / server / service_role)
- Auth email (signup / login / logout) + middleware de protection des routes
- Tables `agencies` + `profiles` avec **RLS multi-tenant**
- Trigger : création auto de l'agence + du profil à l'inscription
- Shell de l'app : barre latérale, cockpit vide, pages placeholder par phase

Prochaine étape : **Phase 1** — adaptateur Hospitable (OAuth) + sync villas /
réservations.

## Démarrage local

1. Installer les dépendances :
   ```bash
   npm install
   ```
2. Créer un projet [Supabase](https://supabase.com), puis copier
   `.env.example` vers `.env.local` et renseigner :
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...      # secret, serveur uniquement
   ```
3. Appliquer le schéma : dans le SQL Editor de Supabase, exécuter
   `supabase/migrations/0001_init_multitenant.sql`.
4. (Recommandé pour le dev) Désactiver la confirmation d'email dans
   Supabase → Authentication → Providers → Email, pour pouvoir se connecter
   immédiatement après l'inscription.
5. Lancer le serveur :
   ```bash
   npm run dev
   ```

## Sécurité des secrets

Toutes les clés secrètes (`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`,
clés Stripe / Hospitable) vivent **uniquement côté serveur**. Jamais dans le
bundle client, jamais commitées. Seules les variables `NEXT_PUBLIC_*` sont
exposées au navigateur.
