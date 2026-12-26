"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cartSubtotal, useCart, useHydrated } from "@/lib/cart";
import { naira } from "@/lib/format";

const input =
  "w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none focus:border-gold";

type Props = { pickupNote: string | null; deliveryNote: string | null };

export default function CheckoutView({ pickupNote, deliveryNote }: Props) {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [fulfillment, setFulfillment] = useState<"delivery" | "pickup">("delivery");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!hydrated) {
    return <div className="mx-auto h-64 max-w-6xl animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-gold/30 bg-white p-10 text-center">
        <p className="font-display text-2xl text-plum">Your bag is empty</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-12 items-center rounded-full bg-plum px-7 text-[15px] text-ivory"
        >
          Shop the collection
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const isDelivery = fulfillment === "delivery";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
          fulfillment,
          customer: {
            name: form.get("name"),
            phone: form.get("phone"),
            email: form.get("email"),
            area: form.get("area"),
            address: form.get("address"),
            notes: form.get("notes"),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.redirectUrl) throw new Error(json.error ?? "Something went wrong. Please try again.");
      clear(); // the order is saved, so empty the bag
      router.push(json.redirectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const optionClass = (active: boolean) =>
    `flex cursor-pointer flex-col rounded-xl border p-4 transition ${
      active ? "border-plum bg-plum/5 ring-1 ring-plum" : "border-neutral-300 bg-white hover:border-plum"
    }`;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl text-plum">Your details</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-neutral-700 sm:col-span-2">
              Full name
              <input name="name" required autoComplete="name" className={`mt-1 ${input}`} />
            </label>
            <label className="block text-sm text-neutral-700">
              Phone (WhatsApp)
              <input
                name="phone"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0803 000 0000"
                className={`mt-1 ${input}`}
              />
            </label>
            <label className="block text-sm text-neutral-700">
              Email (optional)
              <input name="email" type="email" autoComplete="email" className={`mt-1 ${input}`} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
          <h2 className="font-display text-2xl text-plum">Delivery or pickup</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery or pickup">
            <label className={optionClass(isDelivery)}>
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="fulfillment"
                  checked={isDelivery}
                  onChange={() => setFulfillment("delivery")}
                  className="h-5 w-5 accent-[#3E1A3D]"
                />
                <span className="font-medium text-plum">Deliver to me</span>
              </span>
              <span className="mt-1 pl-8 text-xs text-neutral-500">Fee confirmed on WhatsApp</span>
            </label>
            <label className={optionClass(!isDelivery)}>
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="fulfillment"
                  checked={!isDelivery}
                  onChange={() => setFulfillment("pickup")}
                  className="h-5 w-5 accent-[#3E1A3D]"
                />
                <span className="font-medium text-plum">I&apos;ll pick it up</span>
              </span>
              <span className="mt-1 pl-8 text-xs text-neutral-500">No delivery fee</span>
            </label>
          </div>

          {isDelivery ? (
            <div className="mt-5 grid gap-4">
              {deliveryNote && <p className="rounded-xl bg-ivory px-4 py-3 text-sm text-neutral-700">{deliveryNote}</p>}
              <label className="block text-sm text-neutral-700">
                Area / city
                <input
                  name="area"
                  required
                  autoComplete="address-level2"
                  placeholder="e.g. Lekki Phase 1, Lagos"
                  className={`mt-1 ${input}`}
                />
              </label>
              <label className="block text-sm text-neutral-700">
                Delivery address
                <textarea name="address" required rows={3} autoComplete="street-address" className={`mt-1 ${input}`} />
              </label>
              <label className="block text-sm text-neutral-700">
                Notes for delivery (optional)
                <textarea name="notes" rows={2} placeholder="Landmark, gate code, best time" className={`mt-1 ${input}`} />
              </label>
            </div>
          ) : (
            <div className="mt-5 grid gap-4">
              {pickupNote && <p className="rounded-xl bg-ivory px-4 py-3 text-sm text-neutral-700">{pickupNote}</p>}
              <label className="block text-sm text-neutral-700">
                Notes (optional)
                <textarea name="notes" rows={2} placeholder="Anything we should know" className={`mt-1 ${input}`} />
              </label>
            </div>
          )}
        </section>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full min-h-14 rounded-full bg-plum text-[15px] font-medium tracking-wide text-ivory disabled:opacity-60"
        >
          {loading ? "Placing your order…" : "Place order"}
        </button>
        <p className="text-center text-xs text-neutral-500">
          Next, you&apos;ll see our bank details and your order number. Pay by bank transfer.
        </p>
      </form>

      <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-plum">Your order</h2>
        <ul className="mt-5 space-y-4">
          {items.map((i) => (
            <li key={i.variantId} className="flex items-center gap-3">
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-plum">
                {i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="56px" className="object-cover" />}
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] text-plum-deep">
                  {i.quantity}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-plum">{i.name}</span>
                <span className="block text-xs text-neutral-500">{i.sizeMl}ml</span>
              </span>
              <span className="text-sm">{naira(i.priceKobo * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-neutral-200 pt-4 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Subtotal</dt>
            <dd>{naira(subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-neutral-600">{isDelivery ? "Delivery" : "Pickup"}</dt>
            <dd className="text-right text-neutral-600">{isDelivery ? "Confirmed on WhatsApp" : "Free"}</dd>
          </div>
          <div className="flex justify-between pt-2 text-lg text-plum">
            <dt>Total</dt>
            <dd>{naira(subtotal)}</dd>
          </div>
        </dl>
        {isDelivery && <p className="mt-2 text-xs text-neutral-500">Total excludes delivery.</p>}
        <Link href="/cart" className="mt-5 block text-center text-sm text-neutral-500 underline underline-offset-4">
          Edit bag
        </Link>
      </aside>
    </div>
  );
}