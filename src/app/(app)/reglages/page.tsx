import { PageHeader, ComingSoon } from "@/components/PageShell";

export default function ReglagesPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Réglages"
        subtitle="Connexion au channel manager, équipe, et configuration de l'agence."
      />
      <ComingSoon phase={1} />
    </div>
  );
}
