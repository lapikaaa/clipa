"use client";

import { useActionState } from "react";
import { submitClip } from "@/lib/actions/clips";
import { Button, ErrorText, Field, inputClass } from "@/components/ui";
import type { Platform } from "@/lib/types";

const platformLabel: Record<Platform, string> = {
  tiktok: "TikTok",
  instagram: "Instagram Reels",
  youtube: "YouTube Shorts",
};

export function SubmitClipForm({
  campaignId,
  allowedPlatforms,
}: {
  campaignId: string;
  allowedPlatforms: Platform[];
}) {
  const [state, formAction, pending] = useActionState(
    async (_prev: { error: string | null } | null, formData: FormData) =>
      await submitClip(campaignId, formData),
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Platformă" htmlFor="platform">
        <select id="platform" name="platform" required className={inputClass} defaultValue="">
          <option value="" disabled>
            Alege platforma
          </option>
          {allowedPlatforms.map((p) => (
            <option key={p} value={p}>
              {platformLabel[p]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Link către clipul postat" htmlFor="posted_url">
        <input
          id="posted_url"
          name="posted_url"
          type="url"
          placeholder="https://…"
          required
          className={inputClass}
        />
      </Field>
      {state?.error && <ErrorText>{state.error}</ErrorText>}
      {state && !state.error && (
        <p className="rounded-lg bg-success-soft px-3.5 py-2.5 text-sm text-success">
          Clip trimis — apare la brand pentru verificare.
        </p>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Se trimite…" : "Trimite clipul"}
      </Button>
    </form>
  );
}
