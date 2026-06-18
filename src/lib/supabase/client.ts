import { createBrowserClient } from "@supabase/ssr";

/**
 * Client Supabase pour les composants côté navigateur.
 * N'utilise QUE les clés publiques (anon). Jamais le service_role ici.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
