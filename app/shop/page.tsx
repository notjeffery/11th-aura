import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ShopSort from "@/components/shop/ShopSort";
import { FAMILIES, GENDERS, TYPES, familyLabel, genderLabel } from "@/lib/catalog";
import { getShopProducts, type ShopSort as SortKey } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse every 11th Aura fragrance by category and scent, in 10ml to 100ml sizes.",
};

type Search = { type?: string; gender?: string; family?: string; sort?: string };

const SORTS: SortKey[] = ["featured", "newest", "price-asc", "price-desc"];

function hrefWith(current: Search, patch: Partial<Search>) {
  const next = { ...current, ...patch };
  const params = new URLSearchParams();
  (Object.keys(next) as (keyof Search)[]).forEach((k) => {
    const v = next[k];
    if (v) params.set(k, v);
  });
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm transition ${
        active ? "border-plum bg-plum text-ivory" : "border-neutral-300 bg-white text-plum hover:border-plum"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function ShopPage({ searchParams }: { searchParams: Search }) {
  const type = TYPES.some((t) => t.slug === searchParams.type) ? searchParams.type : undefined;
  const gender = GENDERS.some((g) => g.slug === searchParams.gender) ? searchParams.gender : undefined;
  const family = FAMILIES.some((f) => f.slug === searchParams.family) ? searchParams.family : undefined;
  const sort = SORTS.includes(searchParams.sort as SortKey) ? (searchParams.sort as SortKey) : "featured";
  const current: Search = { type, gender, family, sort: sort === "featured" ? undefined : sort };

  const products = await getShopProducts({ type, gender, family, sort });

  const typeName = TYPES.find((t) => t.slug === type)?.label;
  const heading = [typeName, genderLabel(gender), familyLabel(family)].filter(Boolean).join(" · ") || "The collection";

  return (
    <main className="min-h-screen bg-ivory pt-16">
      <section className="bg-plum-deep px-4 py-14 text-ivory sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="font-script text-3xl text-gold">Shop</p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">{heading}</h1>
          <p className="mt-3 text-ivory/70">
            {products.length} {products.length === 1 ? "fragrance" : "fragrances"} · Sizes from 10ml to 100ml
          </p>
        </div>
      </section>

      <section className="z-20 border-b border-neutral-200 bg-ivory/95 px-4 py-3 backdrop-blur sm:px-6 md:sticky md:top-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-3">
          {/* Product type: perfume oils first, as her main product */}
          <div role="tablist" aria-label="Product type" className="flex gap-6 border-b border-neutral-200">
            {[{ slug: undefined, label: "All" }, ...TYPES].map((t) => {
              const active = type === t.slug;
              return (
                <Link
                  key={t.label}
                  role="tab"
                  aria-selected={active}
                  href={hrefWith(current, { type: t.slug })}
                  scroll={false}
                  className={`-mb-px border-b-2 pb-2 font-display text-lg transition sm:text-xl ${
                    active ? "border-gold text-plum" : "border-transparent text-plum/50 hover:text-plum"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <Chip href={hrefWith(current, { gender: undefined })} active={!gender}>
                Everyone
              </Chip>
              {GENDERS.map((g) => (
                <Chip key={g.slug} href={hrefWith(current, { gender: g.slug })} active={gender === g.slug}>
                  {g.label}
                </Chip>
              ))}
              <span className="mx-1 w-px shrink-0 self-stretch bg-neutral-300" aria-hidden="true" />
              {FAMILIES.map((f) => (
                <Chip
                  key={f.slug}
                  href={hrefWith(current, { family: family === f.slug ? undefined : f.slug })}
                  active={family === f.slug}
                >
                  {f.label}
                </Chip>
              ))}
            </div>
            <ShopSort value={sort} />
          </div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-gold/30 bg-white p-10 text-center">
              <p className="text-neutral-700">No fragrances match these filters yet.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/shop" className="inline-flex min-h-11 items-center rounded-full bg-plum px-6 text-sm text-ivory">
                  Clear filters
                </Link>
                <a
                  href={whatsappLink("Hi 11th Aura, I'm looking for a fragrance. Can you help?")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-full border border-plum px-6 text-sm text-plum"
                >
                  Ask on WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}