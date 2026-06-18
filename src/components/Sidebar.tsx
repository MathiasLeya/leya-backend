"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { NAV_ITEMS } from "@/lib/nav";
import { logout } from "@/app/(auth)/actions";

export function Sidebar({
  agencyName,
  userEmail,
}: {
  agencyName: string;
  userEmail: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-border bg-surface">
      <div className="px-5 py-5 text-xl">
        <Logo />
      </div>

      <div className="px-5 pb-4">
        <p className="truncate text-sm font-medium text-foreground">
          {agencyName}
        </p>
        <p className="truncate text-xs text-muted">{userEmail}</p>
      </div>

      <nav className="flex-1 space-y-0.5 px-3">
        {NAV_ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center justify-between rounded-md px-3 py-2 text-sm transition ${
                active
                  ? "bg-accent-dim text-accent"
                  : "text-subtle hover:bg-card hover:text-foreground"
              }`}
            >
              <span>{item.label}</span>
              {item.phase > 0 && (
                <span className="text-[10px] uppercase tracking-wide text-muted">
                  P{item.phase}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <form action={logout} className="border-t border-border p-3">
        <button
          type="submit"
          className="w-full rounded-md px-3 py-2 text-left text-sm text-subtle transition hover:bg-card hover:text-foreground"
        >
          Se déconnecter
        </button>
      </form>
    </aside>
  );
}
