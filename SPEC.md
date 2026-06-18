# Leya — Cahier des charges (SPEC)

> Document de référence pour Claude Code et pour toute session de développement.
> Si tu reprends le projet sans contexte : lis ce fichier en entier avant d'écrire la moindre ligne.

---

## 1. Vision (North Star)

Leya est un **SaaS B2B vendu en abonnement à des property managers (PM)**.

Leya **ne remplace pas** le channel manager du PM : elle se **branche dessus**. Le PM garde et paie son propre PMS (Hospitable, Hostaway, etc.), qui reste connecté aux annonces Airbnb / Booking / Vrbo. Leya vient **par-dessus** comme un cockpit qui élimine le travail opérationnel non automatisé.

**Ce que Leya N'EST PAS :** une « IA qui répond aux voyageurs ». Cette fonction est commoditisée — les PMS la proposent déjà en natif, et des dizaines d'apps tierces aussi. On ne se bat pas là-dessus.

**Ce que Leya EST :** le **cockpit opérationnel du PM**. Elle orchestre ce que les autres n'automatisent pas :

- coordination du ménage et de la maintenance (le cœur),
- reporting et relation propriétaires,
- vue unifiée de toutes les villas du PM,
- une couche concierge premium (multilingue, upsells) comme module, pas comme cœur.

Promesse : **plus on réduit le travail manuel du PM, plus Leya devient indispensable** — et plus le PM peut gérer de logements sans embaucher.

---

## 2. Principes non négociables

1. **Multi-tenant dès la première ligne.** Chaque PM est un *tenant* isolé. Un PM ne voit jamais les données d'un autre.
2. **BYO-PMS.** Leya n'embarque jamais le PMS dans son offre. Coût PMS pour Leya = 0 €. Marge brute > 90 %.
3. **Intégration par adaptateurs.** Interface `PMSAdapter`, on implémente **Hospitable en premier**. Ajouter Hostaway/Guesty = un nouvel adaptateur.
4. **IA lean.** Haiku par défaut, prompt caching sur la config villa, réponses courtes, Batch API pour le non-temps-réel.
5. **Sécurité des secrets.** Toutes les clés vivent **uniquement côté serveur**. Jamais dans le bundle client.
6. **Onboarding sans friction.** Le PM connecte son PMS en un clic (OAuth).

---

## 3. Personas & rôles

- **Plateforme (toi)** — super-admin. (UI minimale, plus tard.)
- **Property Manager (le client payant)** — admin de son agence. **Utilisateur principal.**
- **Équipe du PM** — utilisateurs secondaires du même tenant. *Post-MVP.*
- **Propriétaire** — accès lecture seule à ses villas. *Post-MVP.*
- **Femme de ménage** — pas un utilisateur : reçoit des notifications (Phase 2).

---

## 4. Stack technique

| Couche | Choix |
|---|---|
| Front + back | Next.js (App Router) + TypeScript |
| UI | Tailwind CSS |
| DB + Auth + isolation | Supabase (Postgres + Auth + RLS) |
| Paiements | Stripe (abonnements récurrents) |
| IA | API Claude — Haiku 4.5 (`claude-haiku-4-5`) |
| Hébergement | Vercel (ou Netlify) |
| Intégration | adaptateur Hospitable (OAuth + webhooks) |

---

## 5. Architecture d'intégration (le cœur technique)

### 5.1 L'interface `PMSAdapter`

```ts
interface PMSAdapter {
  getAuthUrl(agencyId: string): string;
  handleOAuthCallback(code: string): Promise<Tokens>;
  listProperties(): Promise<Property[]>;
  listReservations(since?: Date): Promise<Reservation[]>;
  getConversation(reservationId: string): Promise<Message[]>;
  sendMessage(conversationId: string, body: string): Promise<void>;
  handleWebhook(payload: unknown): NormalizedEvent;
}
```

### 5.2 Premier adaptateur : Hospitable

- **Auth : OAuth.** Remplir le formulaire partenaire pour `client_id`/`client_secret` + redirect URL + webhook URL.
- **Webhooks** : `message.created`, `reservation.created`, `reservation.updated`, `property.*`. Répondre `200`. **Vérifier la signature / l'IP source.**
- **Envoi de message** : via l'API V2 (canal Airbnb/Booking/Vrbo).
- **Historique** : resynchroniser à la connexion via l'API messages (les webhooks ne renvoient pas les messages > 12 h).

---

## 6. Modèle de données (Supabase / Postgres)

**Isolation multi-tenant :** chaque table porte `agency_id`. RLS : `agency_id = (son agence)`. Le `service_role` (serveur) bypass la RLS pour les jobs système.

- `agencies` — `id, name, owner_user_id, stripe_customer_id, stripe_subscription_id, plan, villa_quantity, subscription_status, created_at`
- `profiles` — `id (=auth uid), agency_id, role (admin|staff), name, email`
- `pms_connections` — `id, agency_id, provider, access_token (chiffré), refresh_token (chiffré), status, connected_at`
- `owners` — `id, agency_id, name, email, phone`
- `properties` — `id, agency_id, owner_id, external_id, name, address, capacity, checkin_time, checkout_time, access_info, wifi_name, wifi_pass, channels[], leya_active, concierge_config (jsonb), synced_at`
- `reservations` — `id, agency_id, property_id, external_id, guest_name, channel, check_in, check_out, pax, status, synced_at`
- `messages` — `id, agency_id, property_id, reservation_id, external_conversation_id, direction (guest|leya|host), channel, body, ai_generated, sent_at`
- `cleaning_jobs` — **le wedge.** `id, agency_id, property_id, reservation_id, scheduled_date, status (pending|scheduled|confirmed|done), cleaner_id, notified_at, notes`
- `cleaners` — `id, agency_id, name, phone, notice_required, default_property_ids[]`

`concierge_config` (jsonb sur `properties`) : ton, signature, langues, règles d'escalade, recommandations/partenaires locaux.

---

## 7. Périmètre par phases

### Phase 0 — Fondations
Scaffold Next.js + TS + Tailwind. Projet Supabase. Auth email. Tables `agencies` + `profiles` + RLS multi-tenant. Shell de l'app. Déploiement Vercel.

### Phase 1 — Connexion PMS + synchro (Hospitable)
Interface `PMSAdapter` + `HospitableAdapter`. Flux OAuth. Endpoint webhook. Sync `properties` + `reservations`. Cockpit en lecture : villas + arrivées/départs.

### Phase 2 — Cockpit opérationnel (LE wedge)
- Coordination ménage : détecter les check-outs, créer les `cleaning_jobs`, assigner, gérer les statuts.
- Notification ménage : éviter la WhatsApp Business API au MVP. Démarrer simple : lien `wa.me`, SMS (Twilio) ou email.
- Vue planning / aujourd'hui.
- Reporting propriétaire basique.

### Phase 3 — Concierge + messagerie (IA lean)
Remonter les conversations. Réponses concierge via Claude (Haiku + prompt caching) selon `concierge_config`, avec escalade. Déléguer le trivial au PMS. Envoi via l'adaptateur.

### Phase 4 — Facturation + polish + signature
Stripe (abonnement par quantité de villas, webhooks). Polish onboarding. **Puis** la carte 3D du portefeuille (React Three Fiber) comme signature visuelle de la home.

> **Note carte 3D :** identité visuelle, pas la navigation du travail quotidien. Codée en Phase 4 — ne doit jamais bloquer le MVP.

---

## 8. Variables d'environnement (toutes côté serveur sauf mention)

```
NEXT_PUBLIC_SUPABASE_URL=        # client OK
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # client OK
SUPABASE_SERVICE_ROLE_KEY=       # SERVEUR UNIQUEMENT — secret
ANTHROPIC_API_KEY=               # SERVEUR UNIQUEMENT — secret
HOSPITABLE_CLIENT_ID=
HOSPITABLE_CLIENT_SECRET=        # secret
HOSPITABLE_WEBHOOK_SECRET=       # secret
STRIPE_SECRET_KEY=               # secret
STRIPE_WEBHOOK_SECRET=           # secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
APP_URL=
```

---

## 9. Règles de coût (à respecter dans le code)

- **Haiku 4.5 uniquement** pour la messagerie/concierge.
- **Prompt caching** sur le system prompt + la config villa.
- **Réponses courtes** : l'output coûte 5× l'input.
- **Batch API (-50 %)** pour le non-temps-réel.
- N'appeler le modèle **que sur un vrai nouveau message voyageur**.

---

## 10. Hors périmètre (pour l'instant)

- Construire un channel manager. Supporter d'autres PMS que Hospitable. Portail propriétaire self-serve. WhatsApp Business API officielle. Comptabilité avancée. La carte 3D avant la Phase 4.

---

> Règle de travail : une phase à la fois. On valide chaque phase avant la suivante.
