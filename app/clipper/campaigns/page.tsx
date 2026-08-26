import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card, EmptyState } from "@/components/ui";

const platformLabel: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram Reels",
  youtube: "YouTube Shorts",
};

export default async function BrowseCampaignsPage() {
  const supabase = await createClient();
  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("*, campaign_budget_spent, brands(company_name)")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Campanii active</h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Alege o campanie, citește ghidul de conținut și trimite un clip.
        </p>
      </div>

      {!campaigns || campaigns.length === 0 ? (
        <EmptyState
          title="Nicio campanie activă momentan"
          body="Revino curând — campaniile noi apar aici imediat ce sunt aprobate."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {campaigns.map((c) => {
            const remaining = Number(c.total_budget) - Number(c.campaign_budget_spent ?? 0);
            return (
              <Link key={c.id} href={`/clipper/campaigns/${c.id}`}>
                <Card className="flex h-full flex-col p-6 transition-shadow hover:shadow-[var(--shadow-md)]">
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink-faint">
                    {(c.brands as unknown as { company_name: string } | null)?.company_name}
                  </p>
                  <h2 className="mt-2 font-display text-lg font-semibold text-ink">{c.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{c.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(c.allowed_platforms as string[]).map((p) => (
                      <span
                        key={p}
                        className="rounded-full bg-violet-soft px-2.5 py-1 text-xs font-semibold text-violet-strong"
                      >
                        {platformLabel[p] ?? p}
                      </span>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                      {Number(c.cpm_rate).toLocaleString("ro-RO")} RON / 1k viziuni
                    </span>
                    <span className="text-xs text-ink-faint">
                      {remaining.toLocaleString("ro-RO")} RON rămași
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
