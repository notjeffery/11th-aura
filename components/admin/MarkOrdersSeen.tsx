"use client";

import { useEffect } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";
import { ORDERS_SEEN_EVENT } from "./useNewOrders";

// Once she's had the orders page open for a few seconds, the new ones count as seen.
// They keep their "New" badge on this visit and lose it next time.
export default function MarkOrdersSeen({ ids }: { ids: string[] }) {
  const key = ids.join(",");

  useEffect(() => {
    if (!key) return;
    const timer = setTimeout(async () => {
      const { error } = await createSupabaseBrowser()
        .from("orders")
        .update({ seen_at: new Date().toISOString() })
        .in("id", key.split(","))
        .is("seen_at", null);
      if (!error) window.dispatchEvent(new Event(ORDERS_SEEN_EVENT));
    }, 3000);
    return () => clearTimeout(timer);
  }, [key]);

  return null;
}