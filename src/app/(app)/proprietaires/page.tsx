import { PageHeader, ComingSoon } from "@/components/PageShell";

export default function ProprietairesPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Propriétaires"
        subtitle="Reporting et relation propriétaires (occupation, revenus, messages traités)."
      />
      <ComingSoon phase={2} />
    </div>
  );
}
