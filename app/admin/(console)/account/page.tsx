import ChangePasswordForm from "@/components/admin/ChangePasswordForm";
import { createSupabaseServer } from "@/lib/supabase/server";

export default async function AccountPage() {
  const supabase = createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Account</h1>
      <p className="text-sm text-neutral-500">
        Signed in as <span className="text-neutral-800">{user?.email}</span>
      </p>
      <ChangePasswordForm email={user?.email ?? ""} />
    </div>
  );
}