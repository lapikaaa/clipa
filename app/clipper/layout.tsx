import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";

export default async function ClipperLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex flex-1 flex-col bg-paper">
      <DashboardNav
        email={user?.email ?? ""}
        links={[
          { href: "/clipper", label: "Panoul meu" },
          { href: "/clipper/campaigns", label: "Campanii active" },
        ]}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
