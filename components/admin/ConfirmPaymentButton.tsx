"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { naira } from "@/lib/format";

export default function ConfirmPaymentButton({ id, totalKobo }: { id: string; totalKobo: number }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function confirmPaid() {
    if (!window.confirm(`Have you seen ${naira(totalKobo)} arrive in your bank account for this order?`)) return;
    setSaving(true);
    const { error } = await createSupabaseBrowser()
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "pending");
    setSaving(false);
    if (error) {
      window.alert("Couldn't update the order. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={confirmPaid}
      disabled={saving}
      className="inline-flex min-h-10 items-center rounded-full bg-plum px-4 text-sm font-medium text-ivory disabled:opacity-60"
    >
      {saving ? "Saving…" : "Payment received"}
    </button>
  );
}