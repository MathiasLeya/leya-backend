import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/PageShell";
import type { Agency } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: agency } = await supabase
    .from("agencies")
    .select("*")
    .single<Agency>();

  const stats = [
    { label: "Villas", value: agency?.villa_quantity ?? 0, hint: "Phase 1" },
    { label: "Arrivées aujourd'hui", value: 0, hint: "Phase 1" },
    { label: "Ménages à planifier", value: 0, hint: "Phase 2" },
    { label: "Messages à traiter", value: 0, hint: "Phase 3" },
  ];

  return (
    <>
      <PageHeader
        title={`Bonjour, ${agency?.name ?? "votre agence"}`}
        subtitle="Votre cockpit opérationnel. Pour l'instant vide — connectez votre channel manager en Phase 1 pour le remplir."
      />

      <div className="grid grid-cols-1 gap-4 p-8 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-border bg-card p-5"
          >
            <p className="text-xs text-subtle">{s.label}</p>
            <p className="mt-2 text-3xl font-semibold text-foreground">
              {s.value}
            </p>
            <p className="mt-2 text-[10px] uppercase tracking-wide text-muted">
              {s.hint}
            </p>
          </div>
        ))}
      </div>

      <div className="px-8 pb-8">
        <div className="rounded-xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <p className="text-sm text-subtle">
            Prochaine étape : <span className="text-accent">Phase 1</span> —
            connecter Hospitable (OAuth) et synchroniser vos villas et
            réservations.
          </p>
        </div>
      </div>
    </>
  );
}
