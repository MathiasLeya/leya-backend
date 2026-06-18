import { PageHeader, ComingSoon } from "@/components/PageShell";

export default function MessagesPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Messages"
        subtitle="Conversations voyageurs et concierge IA (Claude), branchés sur le wedge."
      />
      <ComingSoon phase={3} />
    </div>
  );
}
