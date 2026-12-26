"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { revalidateSite } from "@/app/admin/actions";
import type { StoreSettings } from "@/lib/store-settings";

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

export default function StoreSettingsForm({ initial }: { initial: StoreSettings }) {
  const router = useRouter();
  const [bankName, setBankName] = useState(initial.bank_name ?? "");
  const [accountName, setAccountName] = useState(initial.account_name ?? "");
  const [accountNumber, setAccountNumber] = useState(initial.account_number ?? "");
  const [pickupNote, setPickupNote] = useState(initial.pickup_note ?? "");
  const [deliveryNote, setDeliveryNote] = useState(initial.delivery_note ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const digits = accountNumber.replace(/\D/g, "");
    if (digits && digits.length !== 10) return setError("Nigerian account numbers have 10 digits.");

    setSaving(true);
    const { error: updateError } = await createSupabaseBrowser()
      .from("store_settings")
      .update({
        bank_name: bankName.trim() || null,
        account_name: accountName.trim() || null,
        account_number: digits || null,
        pickup_note: pickupNote.trim() || null,
        delivery_note: deliveryNote.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);

    setSaving(false);
    if (updateError) {
      console.error(updateError);
      setError("Couldn't save. Try again.");
      return;
    }
    setSaved(true);
    await revalidateSite();
    router.refresh();
  }

  return (
    <form onSubmit={handleSave} className="mt-6 max-w-xl space-y-5">
      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="font-display text-xl text-plum">Bank details</h2>
        <p className="text-xs text-neutral-500">Customers see these after placing an order. Double-check every digit.</p>

        <label className="mt-4 block text-sm text-neutral-700">
          Bank
          <input value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. GTBank" className={input} />
        </label>
        <label className="mt-4 block text-sm text-neutral-700">
          Account number
          <input
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            inputMode="numeric"
            placeholder="10 digits"
            className={input}
          />
        </label>
        <label className="mt-4 block text-sm text-neutral-700">
          Account name
          <input
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            placeholder="Exactly as it shows on bank transfers"
            className={input}
          />
        </label>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="font-display text-xl text-plum">Delivery and pickup</h2>
        <label className="mt-4 block text-sm text-neutral-700">
          Delivery note (shown at checkout)
          <textarea rows={2} value={deliveryNote} onChange={(e) => setDeliveryNote(e.target.value)} className={input} />
        </label>
        <label className="mt-4 block text-sm text-neutral-700">
          Pickup note (shown at checkout and on the order page)
          <textarea
            rows={2}
            value={pickupNote}
            onChange={(e) => setPickupNote(e.target.value)}
            placeholder="e.g. Pickup from Lekki Phase 1, Mon–Sat, 10am–6pm. We'll send the exact address on WhatsApp."
            className={input}
          />
        </label>
      </section>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {saved && (
        <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800" role="status">
          Saved. The website now shows these details.
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="min-h-12 w-full rounded-full bg-plum text-sm font-medium text-ivory disabled:opacity-60 sm:w-auto sm:px-10"
      >
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}