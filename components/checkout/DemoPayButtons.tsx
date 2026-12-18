"use client";

import { useState } from "react";

export default function DemoPayButtons({ reference }: { reference: string }) {
  const [busy, setBusy] = useState(false);

  async function finish(outcome: "success" | "fail") {
    setBusy(true);
    await fetch("/api/pay/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference, outcome }),
    });
    window.location.href = `/order/${reference}`;
  }

  return (
    <div className="mt-8 grid gap-3">
      <button
        type="button"
        disabled={busy}
        onClick={() => finish("success")}
        className="min-h-12 rounded-full bg-plum text-[15px] font-medium text-ivory disabled:opacity-60"
      >
        Simulate successful payment
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => finish("fail")}
        className="min-h-12 rounded-full border border-neutral-300 text-[15px] text-neutral-700 disabled:opacity-60"
      >
        Simulate failed payment
      </button>
    </div>
  );
}