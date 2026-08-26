import Link from "next/link";
import { type ReactNode } from "react";
import clsx from "clsx";

// Small shared primitives used across every dashboard and the landing page,
// built directly on the Tailwind color tokens defined in app/globals.css
// (bg-paper, text-ink, border-border, bg-violet, ... come from @theme inline).

export function Button({
  href,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  children,
  disabled,
  className,
}: {
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "ghost" | "amber" | "danger";
  size?: "sm" | "md";
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3.5 py-2 text-sm", md: "px-5 py-2.5 text-sm" };
  const variants = {
    primary: "bg-violet text-on-violet hover:bg-violet-strong",
    amber: "bg-amber text-on-amber hover:brightness-95",
    ghost: "bg-transparent text-ink border border-border hover:bg-surface-raised",
    danger: "bg-transparent text-danger border border-danger/30 hover:bg-danger-soft",
  };
  const classes = clsx(base, sizes[size], variants[variant], className);

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "bg-surface border border-border rounded-2xl shadow-[var(--shadow-sm)]",
        className
      )}
    >
      {children}
    </div>
  );
}

const statusStyles: Record<string, string> = {
  draft: "bg-ink-faint/10 text-ink-faint",
  pending_review: "bg-amber-soft text-amber",
  active: "bg-success-soft text-success",
  paused: "bg-ink-faint/10 text-ink-faint",
  completed: "bg-violet-soft text-violet-strong",
  rejected: "bg-danger-soft text-danger",
  submitted: "bg-amber-soft text-amber",
  approved: "bg-success-soft text-success",
  paid: "bg-violet-soft text-violet-strong",
  pending: "bg-amber-soft text-amber",
};

const statusLabels: Record<string, string> = {
  draft: "Ciornă",
  pending_review: "În verificare",
  active: "Activă",
  paused: "Pausată",
  completed: "Încheiată",
  rejected: "Respinsă",
  submitted: "Trimis",
  approved: "Aprobat",
  paid: "Plătit",
  pending: "În așteptare",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        statusStyles[status] ?? "bg-ink-faint/10 text-ink-faint"
      )}
    >
      {statusLabels[status] ?? status}
    </span>
  );
}

export function StatTile({
  label,
  value,
  sublabel,
}: {
  label: string;
  value: string;
  sublabel?: string;
}) {
  return (
    <Card className="p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
        {label}
      </div>
      <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-ink">
        {value}
      </div>
      {sublabel && <div className="mt-1 text-xs text-ink-soft">{sublabel}</div>}
    </Card>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-ink-faint">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-violet/40 focus:border-violet";

export function ErrorText({ children }: { children?: string | null }) {
  if (!children) return null;
  return (
    <p className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
      {children}
    </p>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <Card className="p-10 text-center">
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm text-ink-soft">{body}</p>
    </Card>
  );
}
