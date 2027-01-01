import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import SignOutButton from "@/components/admin/SignOutButton";
import { createSupabaseServer } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");

  if (!isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-neutral-50 px-4 text-center">
        <div>
          <p className="text-neutral-700">This account doesn&apos;t have admin access.</p>
          <SignOutButton className="mt-4 rounded-full bg-plum px-6 py-3 text-sm text-ivory" />
        </div>
      </main>
    );
  }

  // Orders she hasn't opened yet, for the badge on "Orders"
  const { count: newOrders } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .is("seen_at", null);

  return (
    <div className="min-h-screen bg-neutral-50">
      <AdminNav initialNewOrders={newOrders ?? 0} />
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}