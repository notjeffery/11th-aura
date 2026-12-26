"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { ORDER_STATUSES, statusLabel } from "@/lib/order-status";

export default function OrderStatusSelect({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [saving, setSaving] = useState(false);

  async function change(next: string) {
    if (
      next === "paid" &&
      value === "pending" &&
      !window.confirm("Only mark as paid after you've seen the money in your bank account. Continue?")
    ) {
      return;
    }

    const previous = value;
    setValue(next);
    setSaving(true);
    const patch: Record<string, unknown> = { status: next };
    if (next === "paid") patch.paid_at = new Date().toISOString();

    const { error } = await createSupabaseBrowser().from("orders").update(patch).eq("id", id);
    setSaving(false);
    if (error) {
      setValue(previous);
      window.alert("Couldn't update the status. Try again.");
      return;
    }
    router.refresh();
  }

  // Keep an older status visible in the list if an order still has one
  const options = ORDER_STATUSES.some((s) => s.value === value)
    ? ORDER_STATUSES
    : [{ value, label: statusLabel(value) }, ...ORDER_STATUSES];

  return (
    <select
      value={value}
      disabled={saving}
      onChange={(e) => change(e.target.value)}
      aria-label="Order status"
      className="min-h-10 rounded-full border border-neutral-300 bg-white px-3 text-sm text-plum outline-none focus:border-gold disabled:opacity-60"
    >
      {options.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}