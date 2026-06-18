import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/Sidebar";
import type { Agency, Profile } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // RLS garantit qu'on ne lit que le profil / l'agence de cet utilisateur.
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  const { data: agency } = await supabase
    .from("agencies")
    .select("*")
    .single<Agency>();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        agencyName={agency?.name ?? "Mon agence"}
        userEmail={profile?.email ?? user.email ?? ""}
      />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
