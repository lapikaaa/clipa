import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card, EmptyState, StatTile, StatusBadge } from "@/components/ui";
import { ClipRow } from "./clip-row";

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: campaign } = await supabase
    .from("campaigns")
    .select("*, campaign_budget_spent")
    .eq("id", id)
    .single();

  if (!campaign) notFound();

  const { data: clips } = await supabase
    .from("clips")
    .select("*, clip_payout_amount")
    .eq("campaign_id", id)
    .order("submitted_at", { ascending: false });

  const totalViews = (clips ?? []).reduce((s, c) => s + c.view_count, 0);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="font-display text-2xl font-semibold text-ink">{campaign.title}</h1>
          <StatusBadge status={campaign.status} />
        </div>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">{campaign.description}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile
          label="Buget"
          value={`${Number(campaign.campaign_budget_spent ?? 0).toLocaleString("ro-RO")} / ${Number(campaign.total_budget).toLocaleString("ro-RO")} RON`}
        />
        <StatTile label="CPM" value={`${Number(campaign.cpm_rate).toLocaleString("ro-RO")} RON`} />
        <StatTile label="Viziuni totale" value={totalViews.toLocaleString("ro-RO")} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-faint">
          Clipuri trimise
        </h2>
        <Card className="px-6">
          {!clips || clips.length === 0 ? (
            <div className="py-6">
              <EmptyState
                title="Niciun clip încă"
                body="Clipurile trimise de clipperi pentru această campanie apar aici."
              />
            </div>
          ) : (
            clips.map((clip) => <ClipRow key={clip.id} clip={clip} />)
          )}
        </Card>
      </div>
    </div>
  );
}
