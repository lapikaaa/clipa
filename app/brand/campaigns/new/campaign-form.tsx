"use client";

import { useActionState } from "react";
import { createCampaign } from "@/lib/actions/campaigns";
import { Button, ErrorText, Field, inputClass } from "@/components/ui";

const platforms = [
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram Reels" },
  { value: "youtube", label: "YouTube Shorts" },
];

export function CampaignForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: { error?: string } | null, formData: FormData) =>
      (await createCampaign(formData)) ?? null,
    null
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Field label="Titlul campaniei" htmlFor="title">
        <input id="title" name="title" required className={inputClass} />
      </Field>

      <Field label="Descriere" htmlFor="description" hint="Ce conținut sursă oferi și ce vrei să iasă din el.">
        <textarea id="description" name="description" rows={4} required className={inputClass} />
      </Field>

      <Field
        label="Link material sursă"
        htmlFor="source_material_url"
        hint="Stream, podcast sau alt conținut din care se fac clipurile."
      >
        <input
          id="source_material_url"
          name="source_material_url"
          type="url"
          placeholder="https://…"
          className={inputClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="CPM (RON / 1.000 viziuni)" htmlFor="cpm_rate">
          <input
            id="cpm_rate"
            name="cpm_rate"
            type="number"
            min="0.01"
            step="0.01"
            required
            className={inputClass}
          />
        </Field>
        <Field label="Buget total (RON)" htmlFor="total_budget">
          <input
            id="total_budget"
            name="total_budget"
            type="number"
            min="1"
            step="1"
            required
            className={inputClass}
          />
        </Field>
      </div>

      <Field
        label="Plafon per clip (RON, opțional)"
        htmlFor="per_clip_cap"
        hint="Limitează cât poate încasa un singur clip viral."
      >
        <input
          id="per_clip_cap"
          name="per_clip_cap"
          type="number"
          min="0"
          step="1"
          className={inputClass}
        />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold text-ink">Platforme acceptate</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {platforms.map((p) => (
            <label key={p.value} className="flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="allowed_platforms" value={p.value} className="h-4 w-4 rounded border-border accent-[var(--violet)]" />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>

      <Field label="Ghid de conținut (opțional)" htmlFor="content_guidelines">
        <textarea id="content_guidelines" name="content_guidelines" rows={3} className={inputClass} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Start" htmlFor="start_date">
          <input id="start_date" name="start_date" type="date" className={inputClass} />
        </Field>
        <Field label="Final" htmlFor="end_date">
          <input id="end_date" name="end_date" type="date" className={inputClass} />
        </Field>
      </div>

      <ErrorText>{state?.error}</ErrorText>

      <p className="text-xs text-ink-faint">
        Campania intră în verificare manuală înainte să devină vizibilă clipperilor.
      </p>

      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Se trimite…" : "Trimite campania spre verificare"}
      </Button>
    </form>
  );
}
