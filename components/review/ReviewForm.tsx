"use client";

import { useState } from "react";
import { supabasePublic } from "@/lib/supabase-public";

const input =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

type ProductOption = { id: string; name: string };

export default function ReviewForm({ products }: { products: ProductOption[] }) {
  const [name, setName] = useState("");
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // hidden trap field for spam bots
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (website) return setStatus("sent"); // a bot filled the hidden field
    if (message.trim().length < 10) return setError("Please write a little more (at least 10 characters).");

    setError(null);
    setStatus("sending");
    const { error: insertError } = await supabasePublic.from("testimonials").insert({
      name: name.trim().slice(0, 60),
      message: message.trim().slice(0, 600),
      rating,
      product_id: productId || null,
    });

    if (insertError) {
      console.error(insertError);
      setStatus("error");
      setError("Couldn't send your review. Please try again.");
      return;
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-gold/30 bg-white p-8 text-center">
        <p className="font-display text-2xl text-plum">Thank you</p>
        <p className="mt-2 text-neutral-600">Your review has been sent. It&apos;ll appear on the site once it&apos;s approved.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
      <label className="block text-sm text-neutral-700">
        Your name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          maxLength={60}
          autoComplete="given-name"
          placeholder="First name is fine"
          className={input}
        />
      </label>

      {products.length > 0 && (
        <label className="mt-4 block text-sm text-neutral-700">
          Which fragrance? (optional)
          <select value={productId} onChange={(e) => setProductId(e.target.value)} className={input}>
            <option value="">Not specific</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <fieldset className="mt-5">
        <legend className="text-sm text-neutral-700">Rating</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="peer sr-only"
              />
              <span
                className={`grid h-11 w-11 place-items-center rounded-full text-2xl peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-gold ${
                  n <= rating ? "text-gold" : "text-neutral-300"
                }`}
                aria-hidden="true"
              >
                ★
              </span>
              <span className="sr-only">{n} out of 5</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 block text-sm text-neutral-700">
        Your review
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={5}
          maxLength={600}
          placeholder="How does it smell, how long does it last, how was delivery?"
          className={input}
        />
        <span className="mt-1 block text-right text-xs text-neutral-400">{message.length}/600</span>
      </label>

      {/* Hidden from people; bots tend to fill it in */}
      <label className="hidden" aria-hidden="true">
        Website
        <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </label>

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-5 min-h-12 w-full rounded-full bg-plum text-[15px] font-medium text-ivory disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send review"}
      </button>
    </form>
  );
}