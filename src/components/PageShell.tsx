export function PageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <header className="border-b border-border px-8 py-6">
      <h1 className="text-xl font-medium text-foreground">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-subtle">{subtitle}</p>}
    </header>
  );
}

export function ComingSoon({ phase }: { phase: number }) {
  return (
    <div className="flex flex-1 items-center justify-center px-8 py-20">
      <div className="max-w-md text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">
          Phase {phase}
        </p>
        <p className="mt-3 text-sm text-subtle">
          Cette section arrive dans une phase ultérieure. Le shell est en place,
          le contenu se branchera ici une fois la phase {phase} développée.
        </p>
      </div>
    </div>
  );
}
