import { createClient } from "@/lib/supabase/server";
import { DashboardNav } from "@/components/dashboard-nav";

export default async function BrandLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex flex-1 flex-col bg-paper">
      <DashboardNav
        email={user?.email ?? ""}
        links={[
          { href: "/brand", label: "Campanii" },
          { href: "/brand/campaigns/new", label: "Campanie nouă" },
        ]}
      />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
    </div>
  );
}
