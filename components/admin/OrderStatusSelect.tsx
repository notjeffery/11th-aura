"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

export const ORDER_STATUSES = [
  { value: "pending", label: "Awaiting payment" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "delivered", label: "Delivered" },
  { value: "review", label: "Check payment" },
  { value: "failed", label: "Payment failed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrderStatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  async function change(next: string) {
    const previous = value;
    setValue(next);
    setSaving(true);
    const { error } = await createSupabaseBrowser().from("orders").update({ status: next }).eq("id", id);
    setSaving(false);
    if (error) {
      setValue(previous);
      window.alert("Couldn't update the status. Try again.");
      return;
    }
    router.refresh();
  }

  return (
    <select
      value={value}
      disabled={saving}
      onChange={(e) => change(e.target.value)}
      aria-label="Order status"
      className="min-h-10 rounded-full border border-neutral-300 bg-white px-3 text-sm text-plum outline-none focus:border-gold disabled:opacity-60"
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}