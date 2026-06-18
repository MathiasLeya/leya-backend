import { PageHeader, ComingSoon } from "@/components/PageShell";

export default function VillasPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Villas"
        subtitle="Le portefeuille de logements, synchronisé depuis votre channel manager."
      />
      <ComingSoon phase={1} />
    </div>
  );
}
