import Link from "next/link";
import clsx from "clsx";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={clsx(
        "font-display text-xl font-bold text-ink inline-flex items-baseline",
        className
      )}
    >
      Clipa<span className="text-violet">.</span>
    </Link>
  );
}
