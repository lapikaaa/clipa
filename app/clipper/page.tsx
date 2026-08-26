import { createClient } from "@/lib/supabase/server";
import { Button, Card, EmptyState, StatTile, StatusBadge } from "@/components/ui";

const PAYOUT_MIN = 50;

const platformLabel: Record<string, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  youtube: "YouTube",
};

export default async function ClipperDashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: clipper } = await supabase
    .from("clippers")
    .select("id, display_name, verified")
    .eq("profile_id", user!.id)
    .single();

  if (!clipper) {
    return <EmptyState title="Profil lipsă" body="Nu am găsit un profil de clipper pentru contul tău." />;
  }

  if (!clipper.verified) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-lg font-semibold text-ink">
          Contul tău așteaptă aprobare
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">
          Verificăm manual fiecare clipper nou înainte să poată trimite clipuri — de obicei
          durează puțin. Revino în curând.
        </p>
      </Card>
    );
  }

  const { data: clips } = await supabase
    .from("clips")
    .select("*, clip_payout_amount, campaigns(title)")
    .eq("clipper_id", clipper.id)
    .order("submitted_at", { ascending: false });

  const totalEarned = (clips ?? [])
    .filter((c) => c.status === "approved" || c.status === "paid")
    .reduce((s, c) => s + Number(c.clip_payout_amount ?? 0), 0);
  const paidOut = (clips ?? [])
    .filter((c) => c.status === "paid")
    .reduce((s, c) => s + Number(c.clip_payout_amount ?? 0), 0);
  const available = totalEarned - paidOut;
  const totalViews = (clips ?? []).reduce((s, c) => s + c.view_count, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-ink-faint">Bine ai revenit</p>
          <h1 className="font-display text-2xl font-semibold text-ink">{clipper.display_name}</h1>
        </div>
        <Button href="/clipper/campaigns">Vezi campanii active</Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Câștigat total" value={`${totalEarned.toLocaleString("ro-RO")} RON`} />
        <StatTile
          label="Disponibil de retras"
          value={`${available.toLocaleString("ro-RO")} RON`}
          sublabel={
            available >= PAYOUT_MIN
              ? "Poți cere retragerea"
              : `Minim ${PAYOUT_MIN} RON pentru retragere`
          }
        />
        <StatTile label="Viziuni totale" value={totalViews.toLocaleString("ro-RO")} />
      </div>

      {available >= PAYOUT_MIN && (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-semibold text-ink">Ai {available.toLocaleString("ro-RO")} RON de retras</p>
            <p className="text-sm text-ink-soft">Trimitem plata manual, prin transfer bancar sau PayPal.</p>
          </div>
          <Button
            variant="amber"
            href={`mailto:norvinorbi@gmail.com?subject=${encodeURIComponent(
              "Clipa - Cerere de plata"
            )}&body=${encodeURIComponent(
              `Salut,\n\nVreau sa cer plata pentru ${available.toLocaleString("ro-RO")} RON castigati pe Clipa.\n\nNume: ${clipper.display_name}\n`
            )}`}
          >
            Cere retragerea
          </Button>
        </Card>
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-faint">
          Clipurile tale
        </h2>
        {!clips || clips.length === 0 ? (
          <EmptyState
            title="Niciun clip trimis încă"
            body="Alege o campanie activă și trimite primul tău clip."
          />
        ) : (
          <Card className="px-6">
            {clips.map((clip) => (
              <div
                key={clip.id}
                className="flex flex-col gap-2 border-b border-border py-4 last:border-none sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink-faint">
                      {platformLabel[clip.platform]}
                    </span>
                    <StatusBadge status={clip.status} />
                    <span className="text-sm text-ink-soft">
                      {(clip.campaigns as unknown as { title: string } | null)?.title}
                    </span>
                  </div>
                  <a
                    href={clip.posted_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block truncate text-sm text-violet-strong underline"
                  >
                    {clip.posted_url}
                  </a>
                </div>
                <div className="flex-none text-right">
                  <p className="font-mono text-sm font-semibold tabular-nums text-ink">
                    {clip.view_count.toLocaleString("ro-RO")} viziuni
                  </p>
                  <p className="text-xs text-ink-faint">
                    {Number(clip.clip_payout_amount ?? 0).toLocaleString("ro-RO")} RON
                  </p>
                </div>
              </div>
            ))}
          </Card>
        )}
      </div>
    </div>
  );
}
