"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createSupabaseBrowser } from "@/lib/supabase/client";

const POLL_MS = 30_000;
export const ORDERS_SEEN_EVENT = "aura:orders-seen";

// A short two-note chime, made in the browser so there's no sound file to load
function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.18;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  } catch {
    // Some browsers block sound until she taps the page; the badge still updates
  }
}

function notifyDevice(count: number) {
  try {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    new Notification("11th Aura: new order", {
      body: count === 1 ? "You have 1 new order to check." : `You have ${count} new orders to check.`,
      tag: "aura-new-order",
    });
  } catch {
    // Not supported on this device
  }
}

// Counts orders she hasn't looked at yet, checks again every 30 seconds while the
// admin is open, and plays a chime and shows the count in the tab when one arrives.
export function useNewOrders(initial: number) {
  const [count, setCount] = useState(initial);
  const last = useRef(initial);
  const router = useRouter();
  const pathname = usePathname();
  const onOrders = pathname?.startsWith("/admin/orders") ?? false;

  useEffect(() => {
    const supabase = createSupabaseBrowser();
    let cancelled = false;

    async function check() {
      const { count: unseen, error } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .is("seen_at", null);
      if (cancelled || error || unseen === null) return;

      if (unseen > last.current) {
        chime();
        notifyDevice(unseen);
        if (onOrders) router.refresh(); // show the new order in the list
      }
      last.current = unseen;
      setCount(unseen);
    }

    const timer = setInterval(check, POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener(ORDERS_SEEN_EVENT, check);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener(ORDERS_SEEN_EVENT, check);
    };
  }, [onOrders, router]);

  // "(2) Admin" in the browser tab, so she can see it from another tab
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = count > 0 ? `(${count}) ${base}` : base;
  }, [count, pathname]);

  return count;
}