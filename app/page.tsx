import Link from "next/link";
import { Button, Card } from "@/components/ui";
import { Logo } from "@/components/logo";

const stats = [
  {
    value: "€130M",
    label:
      "piața de influencer marketing din România, estimată pentru 2026 — de la €18–23M în 2020",
  },
  {
    value: "22–30%",
    label: "din bugetul digital al brandurilor mari se duce deja spre creatori, peste media UE",
  },
  {
    value: "−51%",
    label: "cost pe impresie față de Europa de Vest — bugetul brandului merge mai departe aici",
  },
];

export default function LandingPage() {
  return (
    <>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Logo />
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-raised"
            >
              Autentificare
            </Link>
            <Link
              href="/signup?role=clipper"
              className="rounded-full bg-violet px-4 py-2 text-sm font-semibold text-on-violet hover:bg-violet-strong"
            >
              Devino clipper
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-3xl px-6 pb-16 pt-20">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-strong">
            Prima platformă de clipping făcută pentru România
          </p>
          <h1 className="mt-4 text-balance font-display text-5xl font-bold leading-[1.05] text-ink sm:text-6xl">
            Fiecare clipă contează.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
            Clipa leagă branduri care vor viziuni reale de clipperi care știu să le aducă.
            Brandul plătește pe 1.000 de viziuni verificate, clipperul e plătit pentru fiecare
            clip bun — fără urmăritori mulți, fără cont de brand personal.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/signup?role=brand">Sunt brand →</Button>
            <Button href="/signup?role=clipper" variant="ghost">
              Vreau să fiu clipper →
            </Button>
          </div>
          <p className="mt-4 text-sm text-ink-faint">
            Pornim cu un grup mic, ca să facem lucrurile corect înainte să creștem.
          </p>
        </section>

        <section className="mx-auto grid max-w-5xl gap-5 px-6 pb-20 md:grid-cols-2">
          <Card className="p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-strong">
              Pentru branduri
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink">
              Plătești pe viziuni, nu pe presupuneri.
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-ink-soft">
              Trimiți materialul sursă — stream, podcast, conținut video — și un buget per 1.000
              de viziuni. Rețeaua de clipperi Clipa îl transformă în zeci de clipuri scurte.
            </p>
            <ol className="mt-6 flex flex-col gap-3">
              {[
                "Trimiți materialul sursă și bugetul campaniei",
                "Clipperii din rețea creează și postează clipuri",
                "Plătești doar pe viziunile verificate, nu în avans",
              ].map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-violet-soft font-mono text-xs font-semibold text-violet-strong">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Button href="/signup?role=brand" className="mt-7">
              Lansează o campanie
            </Button>
          </Card>

          <Card className="p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-strong">
              Pentru clipperi
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-ink">
              Editezi, postezi, ești plătit.
            </h2>
            <p className="mt-3.5 text-sm leading-relaxed text-ink-soft">
              Nu ai nevoie de mii de urmăritori sau de un brand personal. Iei materialul unei
              campanii active, faci clipuri scurte, le postezi pe conturile tale.
            </p>
            <ol className="mt-6 flex flex-col gap-3">
              {[
                "Te alături rețelei de clipperi Clipa",
                "Alegi o campanie activă și materialul potrivit",
                "Postezi clipuri și încasezi pe viziuni verificate",
              ].map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-violet-soft font-mono text-xs font-semibold text-violet-strong">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <Button href="/signup?role=clipper" className="mt-7">
              Aplică ca și clipper
            </Button>
          </Card>
        </section>

        <section className="border-t border-border">
          <div className="mx-auto max-w-5xl px-6 py-16">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-strong">
              De ce România, acum
            </p>
            <h2 className="mt-3 max-w-lg text-balance font-display text-3xl font-semibold text-ink">
              Piața crește repede, iar clippingul de-abia începe.
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {stats.map((s) => (
                <Card key={s.value} className="p-6">
                  <div className="font-mono text-3xl font-semibold tabular-nums text-violet-strong">
                    {s.value}
                  </div>
                  <p className="mt-2.5 text-sm text-ink-soft">{s.label}</p>
                </Card>
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-faint">
              Surse: Keepface, Statista — piața de creator marketing din România, 2026. Cifre
              despre piața generală de influencer marketing, nu specifice clippingului.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 pb-24">
          <div className="flex flex-col items-start gap-8 rounded-3xl bg-ink px-10 py-12 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="max-w-[24ch] text-balance font-display text-3xl font-semibold text-paper">
                Suntem la început — intenționat.
              </h2>
              <p className="mt-3.5 max-w-md text-sm text-paper/70">
                Clipa pornește cu un grup mic de branduri și clipperi fondatori, ca să stabilim
                regulile jocului împreună, nu în avans.
              </p>
            </div>
            <div className="flex flex-none flex-col gap-2.5 sm:min-w-[200px]">
              <Link
                href="/signup?role=brand"
                className="rounded-lg bg-amber px-5 py-2.5 text-center text-sm font-semibold text-on-amber hover:brightness-95"
              >
                Sunt brand
              </Link>
              <Link
                href="/signup?role=clipper"
                className="rounded-lg border border-paper/30 px-5 py-2.5 text-center text-sm font-semibold text-paper hover:bg-white/5"
              >
                Sunt clipper
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-8 text-sm text-ink-faint">
          <span>Clipa — proiect în lansare, România, 2026</span>
          <Link href="/login" className="font-medium text-ink-soft underline">
            Autentificare
          </Link>
        </div>
      </footer>
    </>
  );
}
