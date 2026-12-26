import StoreSettingsForm from "@/components/admin/StoreSettingsForm";
import { createSupabaseServer } from "@/lib/supabase/server";
import type { StoreSettings } from "@/lib/store-settings";

export default async function SettingsPage() {
  const supabase = createSupabaseServer();
  const { data } = await supabase
    .from("store_settings")
    .select("bank_name, account_name, account_number, pickup_note, delivery_note")
    .eq("id", 1)
    .maybeSingle();

  const settings: StoreSettings = (data as StoreSettings | null) ?? {
    bank_name: null,
    account_name: null,
    account_number: null,
    pickup_note: null,
    delivery_note: null,
  };

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Settings</h1>
      <p className="text-sm text-neutral-500">Payment and delivery details shown to customers.</p>
      <StoreSettingsForm initial={settings} />
    </div>
  );
}