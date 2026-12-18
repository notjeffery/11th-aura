"use client";

import { useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export default function ShopSort({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();

  function change(next: string) {
    const p = new URLSearchParams(params.toString());
    if (next === "featured") p.delete("sort");
    else p.set("sort", next);
    const qs = p.toString();
    router.push(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  }

  return (
    <label className="flex items-center gap-2 text-sm text-neutral-600">
      Sort
      <select
        value={value}
        onChange={(e) => change(e.target.value)}
        className="min-h-11 rounded-full border border-neutral-300 bg-white px-4 text-sm text-plum outline-none focus:border-gold"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}