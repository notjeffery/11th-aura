import { supabasePublic } from "./supabase-public";

export type StoreSettings = {
  bank_name: string | null;
  account_name: string | null;
  account_number: string | null;
  pickup_note: string | null;
  delivery_note: string | null;
};

const EMPTY: StoreSettings = {
  bank_name: null,
  account_name: null,
  account_number: null,
  pickup_note: null,
  delivery_note: null,
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const { data, error } = await supabasePublic
    .from("store_settings")
    .select("bank_name, account_name, account_number, pickup_note, delivery_note")
    .eq("id", 1)
    .maybeSingle();

  if (error) console.error(error);
  return (data as StoreSettings | null) ?? EMPTY;
}

export function hasBankDetails(s: StoreSettings) {
  return Boolean(s.bank_name && s.account_name && s.account_number);
}