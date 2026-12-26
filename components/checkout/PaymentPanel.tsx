"use client";

import { useState } from "react";
import { naira } from "@/lib/format";
import { whatsappLink } from "@/lib/site";

type Props = {
  reference: string;
  totalKobo: number;
  bankName: string;
  accountName: string;
  accountNumber: string;
  alreadyMarked: boolean;
  isDelivery: boolean;
};

function CopyRow({ label, value, copyValue }: { label: string; value: string; copyValue?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(copyValue ?? value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked: the value is still visible to copy by hand
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <dt className="text-xs uppercase tracking-[0.14em] text-gold-dark">{label}</dt>
        <dd className="mt-0.5 break-words text-[17px] text-plum">{value}</dd>
      </div>
      <button
        type="button"
        onClick={copy}
        className="min-h-10 shrink-0 rounded-full border border-neutral-300 px-4 text-sm text-neutral-700 hover:border-plum"
        aria-label={`Copy ${label.toLowerCase()}`}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function PaymentPanel(props: Props) {
  const { reference, totalKobo, bankName, accountName, accountNumber, isDelivery } = props;
  const [marked, setMarked] = useState(props.alreadyMarked);
  const [sending, setSending] = useState(false);

  async function markSent() {
    setSending(true);
    await fetch("/api/orders/transfer-sent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    }).catch(() => null);
    setMarked(true);
    setSending(false);
  }

  const receiptMessage = `Hi 11th Aura, I've paid ${naira(totalKobo)} for order ${reference}. Here is my transfer receipt.`;

  return (
    <div className="mt-8 rounded-2xl border-2 border-gold/50 bg-ivory p-5 sm:p-6">
      <h2 className="font-display text-2xl text-plum">Pay by bank transfer</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Transfer the exact amount below{isDelivery ? " (delivery fee is confirmed separately on WhatsApp)" : ""}, and
        use your order number as the narration.
      </p>

      <dl className="mt-4 divide-y divide-neutral-200 border-y border-neutral-200">
        <CopyRow label="Amount" value={naira(totalKobo)} copyValue={String(totalKobo / 100)} />
        <CopyRow label="Bank" value={bankName} />
        <CopyRow label="Account number" value={accountNumber} />
        <CopyRow label="Account name" value={accountName} />
        <CopyRow label="Narration / description" value={reference} />
      </dl>

      <div className="mt-6 grid gap-3">
        {marked ? (
          <p className="rounded-xl bg-white px-4 py-3 text-sm text-neutral-700" role="status">
            Thanks. We&apos;ll confirm your order as soon as the payment reflects in our account.
          </p>
        ) : (
          <button
            type="button"
            onClick={markSent}
            disabled={sending}
            className="min-h-12 rounded-full bg-plum text-[15px] font-medium text-ivory disabled:opacity-60"
          >
            {sending ? "Saving…" : "I've made the transfer"}
          </button>
        )}
        <a
          href={whatsappLink(receiptMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-center rounded-full bg-[#25D366] text-[15px] font-medium text-white"
        >
          Send receipt on WhatsApp
        </a>
      </div>
      <p className="mt-4 text-xs text-neutral-500">
        Your order is confirmed once we&apos;ve checked that the payment has arrived in our account.
      </p>
    </div>
  );
}