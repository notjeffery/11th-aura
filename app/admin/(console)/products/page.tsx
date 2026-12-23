import Image from "next/image";
import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";
import { familyLabel, genderLabel, typeLabel } from "@/lib/catalog";
import { naira } from "@/lib/format";

type Row = {
  id: string;
  name: string;
  image_url: string | null;
  product_type: string;
  gender: string | null;
  scent_family: string | null;
  is_active: boolean;
  is_new: boolean;
  is_bestseller: boolean;
  is_spotlight: boolean;
  product_variants: { size_ml: number; price_kobo: number; in_stock: boolean }[] | null;
};

function Badge({ children, tone }: { children: React.ReactNode; tone: string }) {
  return <span className={`rounded-full px-2 py-0.5 text-[11px] ${tone}`}>{children}</span>;
}

export default async function AdminProducts() {
  const supabase = createSupabaseServer();
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, image_url, product_type, gender, scent_family, is_active, is_new, is_bestseller, is_spotlight, product_variants(size_ml, price_kobo, in_stock)"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  const products = (data ?? []) as unknown as Row[];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-plum">Fragrances</h1>
          <p className="text-sm text-neutral-500">{products.length} in total</p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-11 items-center rounded-full bg-plum px-5 text-sm font-medium text-ivory"
        >
          + New fragrance
        </Link>
      </div>

      {error && <p className="mt-6 text-sm text-red-600">Couldn&apos;t load fragrances: {error.message}</p>}

      {products.length === 0 && !error ? (
        <p className="mt-10 rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500">
          No fragrances yet. Add your first one.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {products.map((p) => {
            const variants = p.product_variants ?? [];
            const prices = variants.map((v) => v.price_kobo);
            const inStock = variants.filter((v) => v.in_stock).length;
            const priceText = prices.length
              ? Math.min(...prices) === Math.max(...prices)
                ? naira(prices[0])
                : `${naira(Math.min(...prices))} – ${naira(Math.max(...prices))}`
              : "No prices";
            const meta = [typeLabel(p.product_type), genderLabel(p.gender), familyLabel(p.scent_family)]
              .filter(Boolean)
              .join(" · ");

            return (
              <li key={p.id}>
                <Link
                  href={`/admin/products/${p.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-3 transition hover:border-gold"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-plum">
                    {p.image_url && <Image src={p.image_url} alt="" fill sizes="64px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg text-plum">{p.name}</p>
                    <p className="truncate text-xs text-neutral-500">{meta}</p>
                    <p className="mt-0.5 text-sm text-neutral-700">
                      {priceText}
                      <span className="text-neutral-400">
                        {" "}
                        · {inStock} of {variants.length} sizes in stock
                      </span>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {!p.is_active && <Badge tone="bg-neutral-200 text-neutral-700">Hidden</Badge>}
                      {p.is_new && <Badge tone="bg-gold/20 text-gold-dark">New</Badge>}
                      {p.is_bestseller && <Badge tone="bg-plum/10 text-plum">Best seller</Badge>}
                      {p.is_spotlight && <Badge tone="bg-plum text-ivory">Spotlight</Badge>}
                    </div>
                  </div>
                  <span className="text-neutral-400" aria-hidden="true">›</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}