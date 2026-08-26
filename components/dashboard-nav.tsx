import { Logo } from "@/components/logo";
import { signOut } from "@/lib/actions/auth";

export function DashboardNav({
  links,
  email,
}: {
  links: { href: string; label: string }[];
  email: string;
}) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden gap-1 sm:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-soft hover:bg-surface-raised hover:text-ink"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink-faint sm:inline">{email}</span>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-border px-3.5 py-2 text-sm font-semibold text-ink hover:bg-surface-raised"
            >
              Ieșire
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
