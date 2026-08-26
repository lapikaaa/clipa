"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signUp } from "@/lib/actions/auth";
import { Button, ErrorText, Field, inputClass } from "@/components/ui";
import { Logo } from "@/components/logo";
import clsx from "clsx";

export function SignupForm() {
  const params = useSearchParams();
  const initialRole = params.get("role") === "brand" ? "brand" : "clipper";
  const [role, setRole] = useState<"brand" | "clipper">(initialRole);

  const [state, formAction, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) =>
      (await signUp(formData)) ?? null,
    null
  );

  return (
    <main className="flex flex-1 items-center justify-center bg-paper px-6 py-16">
      <div className="w-full max-w-md">
        <Logo className="mb-8" />
        <h1 className="font-display text-2xl font-semibold text-ink">Creează cont</h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Ai deja cont?{" "}
          <Link href="/login" className="font-semibold text-violet-strong underline">
            Autentifică-te
          </Link>
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-border bg-surface p-1.5">
          {(["clipper", "brand"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRole(r)}
              className={clsx(
                "rounded-lg py-2.5 text-sm font-semibold transition-colors",
                role === r ? "bg-violet text-on-violet" : "text-ink-soft hover:text-ink"
              )}
            >
              {r === "clipper" ? "Sunt clipper" : "Sunt brand"}
            </button>
          ))}
        </div>

        <form action={formAction} className="mt-6 flex flex-col gap-4">
          <input type="hidden" name="role" value={role} />

          <Field label="Email" htmlFor="email">
            <input id="email" name="email" type="email" required className={inputClass} />
          </Field>
          <Field label="Parolă" htmlFor="password" hint="Minimum 8 caractere.">
            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required
              className={inputClass}
            />
          </Field>

          {role === "brand" ? (
            <>
              <Field label="Nume companie" htmlFor="company_name">
                <input id="company_name" name="company_name" required className={inputClass} />
              </Field>
              <Field label="Persoană de contact" htmlFor="contact_name">
                <input id="contact_name" name="contact_name" required className={inputClass} />
              </Field>
              <Field label="Telefon (opțional)" htmlFor="phone">
                <input id="phone" name="phone" className={inputClass} />
              </Field>
              <Field label="Domeniu" htmlFor="vertical">
                <select id="vertical" name="vertical" className={inputClass} defaultValue="other">
                  <option value="igaming">iGaming / Betting</option>
                  <option value="fintech">Fintech</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="mobile_app">Aplicație mobilă / joc</option>
                  <option value="other">Altul</option>
                </select>
              </Field>
            </>
          ) : (
            <>
              <Field label="Nume afișat" htmlFor="display_name">
                <input id="display_name" name="display_name" required className={inputClass} />
              </Field>
              <Field label="Cont TikTok" htmlFor="tiktok_handle" hint="Completează cel puțin un cont.">
                <input id="tiktok_handle" name="tiktok_handle" placeholder="@handle" className={inputClass} />
              </Field>
              <Field label="Cont Instagram" htmlFor="instagram_handle">
                <input id="instagram_handle" name="instagram_handle" placeholder="@handle" className={inputClass} />
              </Field>
              <Field label="Cont YouTube" htmlFor="youtube_handle">
                <input id="youtube_handle" name="youtube_handle" placeholder="@handle" className={inputClass} />
              </Field>
              <Field label="Nișă principală" htmlFor="niche">
                <select id="niche" name="niche" className={inputClass} defaultValue="other">
                  <option value="gaming">Gaming</option>
                  <option value="lifestyle">Lifestyle</option>
                  <option value="comedy">Comedy</option>
                  <option value="finance">Finance / Crypto</option>
                  <option value="other">Altceva</option>
                </select>
              </Field>
            </>
          )}

          <ErrorText>{state?.error}</ErrorText>
          <Button type="submit" disabled={pending} className="mt-2 w-full">
            {pending ? "Se creează contul…" : "Creează cont"}
          </Button>
          <p className="text-xs text-ink-faint">
            Ai peste 18 ani și ești de acord cu termenii Clipa prin crearea contului.
          </p>
        </form>
      </div>
    </main>
  );
}
