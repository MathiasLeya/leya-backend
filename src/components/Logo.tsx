export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-semibold tracking-[0.2em] text-foreground ${className}`}
    >
      LEYA<span className="text-accent">✦</span>
    </span>
  );
}
