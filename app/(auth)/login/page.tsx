"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/lib/actions/auth";
import { Button, ErrorText, Field, inputClass } from "@/components/ui";
import { Logo } from "@/components/logo";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) =>
      (await signIn(formData)) ?? null,
    null
  );

  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-6 py-16">
      <div className="w-full max-w-sm">
        <Logo className="mb-8" />
        <h1 className="font-display text-2xl font-semibold text-ink">Autentificare</h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Nu ai cont încă?{" "}
          <Link href="/signup" className="font-semibold text-violet-strong underline">
            Creează unul
          </Link>
        </p>

        <form action={formAction} className="mt-8 flex flex-col gap-4">
          <Field label="Email" htmlFor="email">
            <input id="email" name="email" type="email" required className={inputClass} />
          </Field>
          <Field label="Parolă" htmlFor="password">
            <input
              id="password"
              name="password"
              type="password"
              required
              className={inputClass}
            />
          </Field>
          <ErrorText>{state?.error}</ErrorText>
          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Se autentifică…" : "Autentificare"}
          </Button>
        </form>
      </div>
    </main>
  );
}
