"use client";

import { useActionState } from "react";
import Link from "next/link";
import { login, type AuthState } from "../actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    login,
    null,
  );

  return (
    <div>
      <h1 className="text-lg font-medium text-foreground">Connexion</h1>
      <p className="mt-1 text-sm text-subtle">
        Accédez au cockpit de votre agence.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <Field
          label="Email"
          name="email"
          type="email"
          placeholder="vous@agence.com"
          autoComplete="email"
        />
        <Field
          label="Mot de passe"
          name="password"
          type="password"
          placeholder="••••••••"
          autoComplete="current-password"
        />

        {state && "error" in state && (
          <p className="text-sm text-red-400">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-black transition hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-subtle">
        Pas encore de compte ?{" "}
        <Link href="/signup" className="text-accent hover:underline">
          Créer une agence
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-subtle">{label}</span>
      <input
        {...props}
        required
        className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
      />
    </label>
  );
}
