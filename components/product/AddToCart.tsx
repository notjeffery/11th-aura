"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_QTY, useCart } from "@/lib/cart";
import { naira } from "@/lib/format";
import { whatsappLink } from "@/lib/site";
import type { ProductVariant } from "@/lib/products";

type Props = {
  product: { slug: string; name: string; image_url: string | null };
  variants: ProductVariant[];
};

export default function AddToCart({ product, variants }: Props) {
  const router = useRouter();
  const add = useCart((s) => s.add);

  const firstAvailable = variants.find((v) => v.in_stock);
  const [selectedId, setSelectedId] = useState(firstAvailable?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = variants.find((v) => v.id === selectedId) ?? null;

  if (!firstAvailable) {
    return (
      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-5">
        <p className="font-display text-xl text-plum">Sold out</p>
        <p className="mt-1 text-sm text-neutral-600">This fragrance is out of stock in every size right now.</p>
        <a
          href={whatsappLink(`Hi 11th Aura, please let me know when ${product.name} is back in stock.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex min-h-11 items-center rounded-full border border-plum px-5 text-sm text-plum"
        >
          Ask when it&apos;s back
        </a>
      </div>
    );
  }

  function addSelected() {
    if (!selected) return false;
    add(
      {
        variantId: selected.id,
        slug: product.slug,
        name: product.name,
        imageUrl: product.image_url,
        sizeMl: selected.size_ml,
        priceKobo: selected.price_kobo,
      },
      quantity
    );
    return true;
  }

  function handleAdd() {
    if (addSelected()) setAdded(true);
  }

  function handleBuyNow() {
    if (addSelected()) router.push("/checkout");
  }

  return (
    <div className="mt-8">
      <p className="text-3xl text-plum">{selected ? naira(selected.price_kobo) : ""}</p>

      <fieldset className="mt-6">
        <legend className="text-sm text-neutral-600">Choose size</legend>
        <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {variants.map((v) => {
            const active = v.id === selectedId;
            return (
              <button
                key={v.id}
                type="button"
                disabled={!v.in_stock}
                onClick={() => {
                  setSelectedId(v.id);
                  setAdded(false);
                }}
                aria-pressed={active}
                className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-2 text-sm transition ${
                  active
                    ? "border-plum bg-plum text-ivory"
                    : "border-neutral-300 bg-white text-plum hover:border-plum"
                } disabled:cursor-not-allowed disabled:border-neutral-200 disabled:bg-neutral-50 disabled:text-neutral-400`}
              >
                <span className="font-medium">{v.size_ml}ml</span>
                <span className={`text-xs ${v.in_stock ? "" : "line-through"}`}>
                  {v.in_stock ? naira(v.price_kobo) : "Sold out"}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-center gap-4">
        <span className="text-sm text-neutral-600">Quantity</span>
        <div className="flex items-center rounded-full border border-neutral-300 bg-white">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="grid h-11 w-11 place-items-center text-lg text-plum"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(MAX_QTY, q + 1))}
            className="grid h-11 w-11 place-items-center text-lg text-plum"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAdd}
          className="min-h-12 rounded-full border border-plum text-[15px] text-plum transition hover:bg-plum hover:text-ivory"
        >
          Add to bag
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="min-h-12 rounded-full bg-gold text-[15px] font-medium text-plum-deep transition hover:bg-gold-light"
        >
          Buy now
        </button>
      </div>

      {added && (
        <p className="mt-4 text-sm text-neutral-700" role="status">
          Added to your bag.{" "}
          <Link href="/cart" className="text-plum underline underline-offset-4">
            View bag
          </Link>
        </p>
      )}
    </div>
  );
}