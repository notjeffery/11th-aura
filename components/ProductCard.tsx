import Image from "next/image";
import Link from "next/link";
import { naira } from "@/lib/format";
import { familyLabel, genderLabel, typeLabel } from "@/lib/catalog";
import type { ProductCardData } from "@/lib/products";

function BottlePlaceholder() {
  return (
    <svg viewBox="0 0 100 140" className="h-1/2 w-1/2 fill-none stroke-gold-light/70 stroke-[1.5]" aria-hidden="true">
      <rect x="40" y="8" width="20" height="16" rx="2" />
      <path d="M44 24h12v10H44z" />
      <rect x="22" y="34" width="56" height="96" rx="10" />
      <path d="M32 70h36" />
    </svg>
  );
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const href = `/shop/${product.slug}`;
  const meta = [typeLabel(product.product_type), genderLabel(product.gender), familyLabel(product.scent_family)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="group flex h-full flex-col">
      <Link
        href={href}
        className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-plum-light to-plum"
      >
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <BottlePlaceholder />
        )}
        {!product.inStock && (
          <span className="absolute left-3 top-3 rounded-full bg-ivory/90 px-3 py-1 text-xs text-plum">Sold out</span>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col">
        {meta && <p className="text-xs uppercase tracking-[0.14em] text-gold-dark">{meta}</p>}
        <h3 className="mt-1 font-display text-lg leading-snug text-plum">
          <Link href={href}>{product.name}</Link>
        </h3>
        <p className="mt-1 text-sm text-neutral-600">
          {product.fromPriceKobo ? `From ${naira(product.fromPriceKobo)}` : "Price coming soon"}
        </p>

        <div className="mt-auto pt-3">
          {product.inStock ? (
            <Link
              href={href}
              className="flex min-h-11 items-center justify-center rounded-full border border-plum text-sm text-plum transition hover:bg-plum hover:text-ivory"
            >
              Choose size
            </Link>
          ) : (
            <span className="flex min-h-11 items-center justify-center rounded-full border border-neutral-200 text-sm text-neutral-400">
              Sold out
            </span>
          )}
        </div>
      </div>
    </article>
  );
}