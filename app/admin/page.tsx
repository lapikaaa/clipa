import { createClient } from "@/lib/supabase/server";
import { Card, EmptyState, StatusBadge } from "@/components/ui";
import {
  VerifyButton,
  CampaignApprovalButtons,
  ViewCountEditor,
  CreatePayoutButton,
  MarkPaidButton,
} from "./controls";

export default async function AdminPage() {
  const supabase = await createClient();

  const [
    { data: pendingBrands },
    { data: pendingClippers },
    { data: pendingCampaigns },
    { data: liveClips },
    { data: pendingPayouts },
  ] = await Promise.all([
    supabase.from("brands").select("*").eq("verified", false).order("created_at"),
    supabase.from("clippers").select("*").eq("verified", false).order("created_at"),
    supabase
      .from("campaigns")
      .select("*, brands(company_name)")
      .eq("status", "pending_review")
      .order("created_at"),
    supabase
      .from("clips")
      .select("*, clip_payout_amount, campaigns(title), clippers(display_name, payout_method, payout_details)")
      .in("status", ["submitted", "approved"])
      .order("submitted_at", { ascending: false }),
    supabase
      .from("payouts")
      .select("*, clippers(display_name, payout_method, payout_details)")
      .eq("status", "pending")
      .order("created_at"),
  ]);

  // Group approved-but-unpaid clips by clipper to build the "ready to pay" queue.
  const approvedClips = (liveClips ?? []).filter((c) => c.status === "approved");
  const byClipper = new Map<
    string,
    { name: string; amount: number; clipIds: string[] }
  >();
  for (const clip of approvedClips) {
    const clipperInfo = clip.clippers as unknown as { display_name: string } | null;
    const entry = byClipper.get(clip.clipper_id) ?? {
      name: clipperInfo?.display_name ?? "—",
      amount: 0,
      clipIds: [],
    };
    entry.amount += Number(clip.clip_payout_amount ?? 0);
    entry.clipIds.push(clip.id);
    byClipper.set(clip.clipper_id, entry);
  }

  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-display text-2xl font-semibold text-ink">Panou admin</h1>

      <Section title="Branduri în așteptare" count={pendingBrands?.length ?? 0}>
        {!pendingBrands || pendingBrands.length === 0 ? (
          <EmptyState title="Nimic de aprobat" body="Toate brandurile au fost verificate." />
        ) : (
          <Card className="divide-y divide-border px-6">
            {pendingBrands.map((b) => (
              <div key={b.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-ink">{b.company_name}</p>
                  <p className="text-sm text-ink-faint">
                    {b.contact_name} · {b.vertical}
                  </p>
                </div>
                <VerifyButton kind="brand" id={b.id} />
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Clipperi în așteptare" count={pendingClippers?.length ?? 0}>
        {!pendingClippers || pendingClippers.length === 0 ? (
          <EmptyState title="Nimic de aprobat" body="Toți clipperii au fost verificați." />
        ) : (
          <Card className="divide-y divide-border px-6">
            {pendingClippers.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-ink">{c.display_name}</p>
                  <p className="text-sm text-ink-faint">
                    {c.tiktok_handle || c.instagram_handle || c.youtube_handle || "—"} · {c.niche}
                  </p>
                </div>
                <VerifyButton kind="clipper" id={c.id} />
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Campanii de aprobat" count={pendingCampaigns?.length ?? 0}>
        {!pendingCampaigns || pendingCampaigns.length === 0 ? (
          <EmptyState title="Nimic de aprobat" body="Nicio campanie nouă în verificare." />
        ) : (
          <Card className="divide-y divide-border px-6">
            {pendingCampaigns.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-ink">{c.title}</p>
                  <p className="text-sm text-ink-faint">
                    {(c.brands as unknown as { company_name: string } | null)?.company_name} ·{" "}
                    {Number(c.cpm_rate).toLocaleString("ro-RO")} RON CPM ·{" "}
                    {Number(c.total_budget).toLocaleString("ro-RO")} RON buget
                  </p>
                  {c.brand_safety_notes && (
                    <p className="mt-1 text-xs text-amber">Notă: {c.brand_safety_notes}</p>
                  )}
                </div>
                <CampaignApprovalButtons campaignId={c.id} />
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Verificare viziuni" count={liveClips?.length ?? 0}>
        {!liveClips || liveClips.length === 0 ? (
          <EmptyState
            title="Niciun clip activ"
            body="Clipurile trimise sau aprobate apar aici pentru actualizarea manuală a viziunilor."
          />
        ) : (
          <Card className="divide-y divide-border px-6">
            {liveClips.map((clip) => (
              <div key={clip.id} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={clip.status} />
                    <span className="truncate text-sm font-medium text-ink">
                      {(clip.campaigns as unknown as { title: string } | null)?.title}
                    </span>
                  </div>
                  <a
                    href={clip.posted_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block truncate text-xs text-violet-strong underline"
                  >
                    {clip.posted_url}
                  </a>
                </div>
                <ViewCountEditor clipId={clip.id} currentViews={clip.view_count} />
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Plăți de pregătit" count={byClipper.size}>
        {byClipper.size === 0 ? (
          <EmptyState
            title="Nimic de plătit momentan"
            body="Clipperii cu clipuri aprobate neplătite apar aici."
          />
        ) : (
          <Card className="divide-y divide-border px-6">
            {Array.from(byClipper.entries()).map(([clipperId, info]) => (
              <div key={clipperId} className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-ink">{info.name}</p>
                  <p className="text-sm text-ink-faint">{info.clipIds.length} clipuri aprobate</p>
                </div>
                <CreatePayoutButton clipperId={clipperId} amount={info.amount} clipIds={info.clipIds} />
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Plăți în așteptarea confirmării" count={pendingPayouts?.length ?? 0}>
        {!pendingPayouts || pendingPayouts.length === 0 ? (
          <EmptyState
            title="Nimic în așteptare"
            body="Plățile marcate mai sus apar aici până confirmi transferul."
          />
        ) : (
          <Card className="divide-y divide-border px-6">
            {pendingPayouts.map((p) => {
              const clipperInfo = p.clippers as unknown as {
                display_name: string;
                payout_method: string | null;
                payout_details: string | null;
              } | null;
              return (
                <div key={p.id} className="flex items-center justify-between py-4">
                  <div>
                    <p className="font-semibold text-ink">
                      {clipperInfo?.display_name} — {Number(p.amount).toLocaleString("ro-RO")} RON
                    </p>
                    <p className="text-sm text-ink-faint">
                      {clipperInfo?.payout_method ?? "metodă nespecificată"}
                      {clipperInfo?.payout_details ? ` · ${clipperInfo.payout_details}` : ""}
                    </p>
                  </div>
                  <MarkPaidButton payoutId={p.id} />
                </div>
              );
            })}
          </Card>
        )}
      </Section>
    </div>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-ink-faint">
        {title}
        <span className="rounded-full bg-violet-soft px-2 py-0.5 font-mono text-xs text-violet-strong">
          {count}
        </span>
      </h2>
      {children}
    </div>
  );
}
