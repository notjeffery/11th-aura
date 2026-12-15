import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getFeaturedProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export default async function FeaturedFragrances() {
  const products = await getFeaturedProducts(4);

  return (
    <section className="bg-white px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl text-plum sm:text-5xl">Featured fragrances</h2>
          {products.length > 0 && (
            <Link href="/shop" className="text-[15px] text-plum underline underline-offset-4 hover:text-gold-dark">
              View all
            </Link>
          )}
        </div>

        {products.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-gold/30 bg-ivory p-8 text-center">
            <p className="text-neutral-700">New fragrances are on the way.</p>
            <a
              href={whatsappLink("Hi 11th Aura, what fragrances do you have available?")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-plum underline underline-offset-4"
            >
              Ask us on WhatsApp
            </a>
          </div>
        )}
      </div>
    </section>
  );
}