import { PageHeader, ComingSoon } from "@/components/PageShell";

export default function PlanningPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Planning"
        subtitle="Qui part, qui arrive, quels ménages — sur toutes vos villas."
      />
      <ComingSoon phase={2} />
    </div>
  );
}
