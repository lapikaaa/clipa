import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui";
import { SubmitClipForm } from "./submit-form";
import type { Platform } from "@/lib/types";

export default async function CampaignBrowseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*, brands(company_name)")
    .eq("id", id)
    .eq("status", "active")
    .single();

  if (!campaign) notFound();

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-faint">
          {(campaign.brands as unknown as { company_name: string } | null)?.company_name}
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-ink">{campaign.title}</h1>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
          {campaign.description}
        </p>

        {campaign.source_material_url && (
          <a
            href={campaign.source_material_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-violet-strong underline"
          >
            Materialul sursă →
          </a>
        )}

        {campaign.content_guidelines && (
          <Card className="mt-6 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
              Ghid de conținut
            </p>
            <p className="mt-2 whitespace-pre-line text-sm text-ink-soft">
              {campaign.content_guidelines}
            </p>
          </Card>
        )}
      </div>

      <div>
        <Card className="p-6">
          <p className="font-mono text-2xl font-semibold tabular-nums text-violet-strong">
            {Number(campaign.cpm_rate).toLocaleString("ro-RO")} RON
          </p>
          <p className="text-sm text-ink-soft">per 1.000 de viziuni verificate</p>
          {campaign.per_clip_cap && (
            <p className="mt-3 text-xs text-ink-faint">
              Plafon per clip: {Number(campaign.per_clip_cap).toLocaleString("ro-RO")} RON
            </p>
          )}
          <div className="mt-6 border-t border-border pt-6">
            <p className="mb-3 text-sm font-semibold text-ink">Trimite un clip</p>
            <SubmitClipForm
              campaignId={campaign.id}
              allowedPlatforms={campaign.allowed_platforms as Platform[]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
