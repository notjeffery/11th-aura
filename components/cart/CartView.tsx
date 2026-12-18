"use client";

import Image from "next/image";
import Link from "next/link";
import { cartSubtotal, cartWhatsAppMessage, useCart, useHydrated } from "@/lib/cart";
import { DELIVERY_FEE_KOBO } from "@/lib/delivery";
import { naira } from "@/lib/format";
import { whatsappLink } from "@/lib/site";

export default function CartView() {
  const hydrated = useHydrated();
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);

  if (!hydrated) {
    return <div className="mx-auto h-64 max-w-6xl animate-pulse rounded-2xl bg-white" aria-busy="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-gold/30 bg-white p-10 text-center">
        <p className="font-display text-2xl text-plum">Your bag is empty</p>
        <p className="mt-2 text-neutral-600">Find a fragrance you love and it&apos;ll show up here.</p>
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
  const total = subtotal + DELIVERY_FEE_KOBO;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <ul className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-4 p-4 sm:p-5">
            <Link
              href={`/shop/${item.slug}`}
              className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-b from-plum-light to-plum"
            >
              {item.imageUrl && <Image src={item.imageUrl} alt={item.name} fill sizes="96px" className="object-cover" />}
            </Link>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/shop/${item.slug}`} className="font-display text-lg leading-snug text-plum">
                    {item.name}
                  </Link>
                  <p className="text-sm text-neutral-500">
                    {item.sizeMl}ml · {naira(item.priceKobo)}
                  </p>
                </div>
                <p className="shrink-0 text-[15px] text-neutral-800">{naira(item.priceKobo * item.quantity)}</p>
              </div>

              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-full border border-neutral-300">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                    className="grid h-10 w-10 place-items-center text-plum"
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    −
                  </button>
                  <span className="w-7 text-center text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                    className="grid h-10 w-10 place-items-center text-plum"
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(item.variantId)}
                  className="min-h-10 px-2 text-sm text-neutral-500 underline underline-offset-2 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl text-plum">Summary</h2>
        <dl className="mt-5 space-y-3 text-[15px]">
          <div className="flex justify-between">
            <dt className="text-neutral-600">Subtotal</dt>
            <dd>{naira(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-600">Delivery</dt>
            <dd>{DELIVERY_FEE_KOBO ? naira(DELIVERY_FEE_KOBO) : "Confirmed after order"}</dd>
          </div>
          <div className="flex justify-between border-t border-neutral-200 pt-3 text-lg text-plum">
            <dt>Total</dt>
            <dd>{naira(total)}</dd>
          </div>
        </dl>

        <Link
          href="/checkout"
          className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-gold text-[15px] font-medium text-plum-deep transition hover:bg-gold-light"
        >
          Checkout
        </Link>
        <a
          href={whatsappLink(cartWhatsAppMessage(items))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-12 items-center justify-center rounded-full border border-plum text-[15px] text-plum"
        >
          Order on WhatsApp instead
        </a>
        <Link href="/shop" className="mt-4 block text-center text-sm text-neutral-500 underline underline-offset-4">
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}