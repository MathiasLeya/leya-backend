"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signup, type AuthState } from "../actions";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signup,
    null,
  );

  return (
    <div>
      <h1 className="text-lg font-medium text-foreground">Créer une agence</h1>
      <p className="mt-1 text-sm text-subtle">
        Votre espace Leya, isolé et privé.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        <Field
          label="Nom de l'agence"
          name="agency_name"
          placeholder="Ma Conciergerie"
        />
        <Field
          label="Votre nom"
          name="full_name"
          placeholder="Prénom Nom"
          required={false}
        />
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
          placeholder="8 caractères minimum"
          autoComplete="new-password"
        />

        {state && "error" in state && (
          <p className="text-sm text-red-400">{state.error}</p>
        )}
        {state && "notice" in state && (
          <p className="text-sm text-emerald-400">{state.notice}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-md bg-accent px-4 py-2 text-sm font-medium text-black transition hover:opacity-90 disabled:opacity-50"
        >
          {pending ? "Création…" : "Créer mon agence"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-subtle">
        Déjà un compte ?{" "}
        <Link href="/login" className="text-accent hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  required = true,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-subtle">{label}</span>
      <input
        {...props}
        required={required}
        className="w-full rounded-md border border-border-strong bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
      />
    </label>
  );
}
