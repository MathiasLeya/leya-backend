import { createClient } from "@supabase/supabase-js";

/**
 * Client Supabase "service_role" — BYPASS la RLS.
 *
 * ⚠️ SERVEUR UNIQUEMENT. Ne JAMAIS importer ce fichier dans un composant
 * client. Réservé aux jobs système (webhooks, sync PMS) qui doivent écrire
 * pour le compte de n'importe quel tenant. Toujours filtrer manuellement par
 * agency_id dans ces jobs puisque la RLS ne le fait plus.
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
