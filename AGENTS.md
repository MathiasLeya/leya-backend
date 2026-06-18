<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Leya

Lis `SPEC.md` en entier avant de coder. Règle de travail : **une phase à la
fois**, on valide chaque phase avant la suivante (Phase 0 ✅ → Phase 1 …).

Non négociable : multi-tenant (RLS par `agency_id`), secrets côté serveur
uniquement (jamais dans le bundle client / `NEXT_PUBLIC_*`), intégration PMS
par adaptateurs (Hospitable en premier), IA lean (Claude Haiku 4.5).
