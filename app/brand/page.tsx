import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button, Card, EmptyState, StatTile, StatusBadge } from "@/components/ui";

export default async function BrandDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: brand } = await supabase
    .from("brands")
    .select("id, company_name, verified")
    .eq("profile_id", user!.id)
    .single();

  if (!brand) {
    return <EmptyState title="Profil lipsă" body="Nu am găsit un profil de brand pentru contul tău." />;
  }

  if (!brand.verified) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-lg font-semibold text-ink">
          Contul tău așteaptă aprobare
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
          Verificăm manual fiecare brand nou înainte să poată lansa campanii — de obicei durează
          puțin. Revino în curând.
        </p>
      </Card>
    );
  }

  const { data: campaigns } = await supabase
    .from("campaigns")
    .select("*, campaign_budget_spent")
    .eq("brand_id", brand.id)
    .order("created_at", { ascending: false });

  const totalBudget = (campaigns ?? []).reduce((s, c) => s + Number(c.total_budget), 0);
  const totalSpent = (campaigns ?? []).reduce(
    (s, c) => s + Number(c.campaign_budget_spent ?? 0),
    0
  );
  const activeCount = (campaigns ?? []).filter((c) => c.status === "active").length;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ink-faint">Bine ai revenit</p>
          <h1 className="font-display text-2xl font-semibold text-ink">{brand.company_name}</h1>
        </div>
        <Button href="/brand/campaigns/new">Campanie nouă</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Campanii active" value={String(activeCount)} />
        <StatTile
          label="Buget total alocat"
          value={`${totalBudget.toLocaleString("ro-RO")} RON`}
        />
        <StatTile
          label="Cheltuit până acum"
          value={`${totalSpent.toLocaleString("ro-RO")} RON`}
          sublabel="Pe viziuni verificate ale clipurilor aprobate"
        />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-faint">
          Campaniile tale
        </h2>
        {!campaigns || campaigns.length === 0 ? (
          <EmptyState
            title="Nicio campanie încă"
            body="Lansează prima campanie ca să vezi clipuri și viziuni aici."
          />
        ) : (
          <div className="flex flex-col gap-3">
            {campaigns.map((c) => (
              <Link key={c.id} href={`/brand/campaigns/${c.id}`}>
                <Card className="flex items-center justify-between gap-4 p-5 transition-shadow hover:shadow-[var(--shadow-md)]">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <p className="font-semibold text-ink">{c.title}</p>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="mt-1 text-sm text-ink-faint">
                      {Number(c.cpm_rate).toLocaleString("ro-RO")} RON / 1.000 viziuni ·{" "}
                      {Number(c.campaign_budget_spent ?? 0).toLocaleString("ro-RO")} /{" "}
                      {Number(c.total_budget).toLocaleString("ro-RO")} RON cheltuiți
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
