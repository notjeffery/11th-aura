"use client";

import { useState } from "react";
import { whatsappLink } from "@/lib/site";

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

// Writes the message into WhatsApp, so it reaches her phone straight away
export default function MessageForm() {
  const [name, setName] = useState("");
  const [orderRef, setOrderRef] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = [
      `Hi 11th Aura, this is ${name.trim()}.`,
      orderRef.trim() ? `Order: ${orderRef.trim()}` : "",
      "",
      message.trim(),
    ]
      .filter((line, i) => line !== "" || i === 2)
      .join("\n");
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
      <h2 className="font-display text-2xl text-plum">Send us a message</h2>
      <p className="mt-1 text-sm text-neutral-500">It opens in WhatsApp so you get a reply on your phone.</p>

      <label className="mt-6 block text-sm text-neutral-700">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={input} />
      </label>

      <label className="mt-4 block text-sm text-neutral-700">
        Order reference (optional)
        <input
          value={orderRef}
          onChange={(e) => setOrderRef(e.target.value)}
          placeholder="e.g. 11A-M4X9K2-7F3A1B2C"
          className={input}
        />
      </label>

      <label className="mt-4 block text-sm text-neutral-700">
        Message
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={4}
          placeholder="How can we help?"
          className={input}
        />
      </label>

      <button
        type="submit"
        className="mt-6 min-h-12 w-full rounded-full bg-[#25D366] text-[15px] font-medium text-white transition hover:brightness-95"
      >
        Send on WhatsApp
      </button>
    </form>
  );
}