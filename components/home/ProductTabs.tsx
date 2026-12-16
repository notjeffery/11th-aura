"use client";

import Link from "next/link";
import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import type { ProductCardData } from "@/lib/products";

export type ProductTab = { key: string; label: string; products: ProductCardData[] };

export default function ProductTabs({ tabs }: { tabs: ProductTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const current = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!current) return null;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {tabs.length > 1 ? (
          <div role="tablist" aria-label="Product lists" className="flex gap-6">
            {tabs.map((t) => (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={t.key === current.key}
                onClick={() => setActive(t.key)}
                className={`border-b-2 pb-2 font-display text-2xl transition sm:text-4xl ${
                  t.key === current.key ? "border-gold text-plum" : "border-transparent text-plum/40 hover:text-plum/70"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : (
          <h2 className="font-display text-4xl text-plum sm:text-5xl">{current.label}</h2>
        )}
        <Link href="/shop" className="text-[15px] text-plum underline underline-offset-4 hover:text-gold-dark">
          Shop all
        </Link>
      </div>

      <div role="tabpanel" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
        {current.products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}