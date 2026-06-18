import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="text-xl">
          <Logo />
        </span>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/login" className="text-subtle hover:text-foreground">
            Connexion
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-accent px-4 py-2 font-medium text-black transition hover:opacity-90"
          >
            Créer une agence
          </Link>
        </nav>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-accent">
          Cockpit pour property managers
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
          Le cockpit opérationnel qui se branche sur votre channel manager.
        </h1>
        <p className="mt-6 max-w-xl text-base text-subtle">
          Leya orchestre ce que les autres n&apos;automatisent pas : coordination
          du ménage, reporting propriétaires, vue unifiée de toutes vos villas,
          et une couche concierge IA premium. Vous gardez votre PMS — Leya vient
          par-dessus.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/signup"
            className="rounded-md bg-accent px-6 py-3 text-sm font-medium text-black transition hover:opacity-90"
          >
            Démarrer
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-border-strong px-6 py-3 text-sm text-foreground transition hover:border-accent"
          >
            J&apos;ai déjà un compte
          </Link>
        </div>
        <p className="mt-10 text-xs text-muted">
          Vue 3D du portefeuille « village » à venir en Phase 4.
        </p>
      </main>

      <footer className="px-6 py-6 text-center text-xs text-muted">
        © {new Date().getFullYear()} Leya — Conciergerie IA
      </footer>
    </div>
  );
}
