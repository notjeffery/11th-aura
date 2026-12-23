import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCart from "@/components/product/AddToCart";
import ProductCard from "@/components/ProductCard";
import { familyLabel, genderLabel, typeLabel } from "@/lib/catalog";
import { getProductBySlug, getRelatedProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Fragrance not found" };
  return {
    title: product.name,
    description: product.description?.slice(0, 155) ?? `${product.name} from 11th Aura, in sizes from 10ml to 100ml.`,
    openGraph: product.image_url ? { images: [product.image_url] } : undefined,
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const meta = [typeLabel(product.product_type), genderLabel(product.gender), familyLabel(product.scent_family)]
    .filter(Boolean)
    .join(" · ");
  const notes = [
    { label: "Top", value: product.notes.top },
    { label: "Heart", value: product.notes.heart },
    { label: "Base", value: product.notes.base },
  ].filter((n) => n.value);

  return (
    <main className="bg-ivory pt-16">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <nav className="text-sm text-neutral-500" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-plum">
            Shop
          </Link>
          <span className="mx-2">/</span>
          <span className="text-neutral-700">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
          <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-3xl bg-gradient-to-b from-plum-light to-plum md:sticky md:top-24 md:self-start">
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <span className="font-script text-[clamp(96px,20vw,180px)] leading-none text-gold/80">11</span>
            )}
          </div>

          <div>
            {meta && <p className="text-xs uppercase tracking-[0.16em] text-gold-dark">{meta}</p>}
            <h1 className="mt-2 font-display text-4xl leading-tight text-plum sm:text-5xl">{product.name}</h1>

            <AddToCart
              product={{ slug: product.slug, name: product.name, image_url: product.image_url }}
              variants={product.variants}
            />

            {product.description && (
              <div className="mt-10 border-t border-neutral-200 pt-8">
                <h2 className="font-display text-xl text-plum">About this fragrance</h2>
                <p className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-neutral-700">
                  {product.description}
                </p>
              </div>
            )}

            {notes.length > 0 && (
              <div className="mt-8 border-t border-neutral-200 pt-8">
                <h2 className="font-display text-xl text-plum">Scent notes</h2>
                <dl className="mt-4 grid grid-cols-3 gap-4">
                  {notes.map((n) => (
                    <div key={n.label}>
                      <dt className="text-xs uppercase tracking-[0.14em] text-gold-dark">{n.label}</dt>
                      <dd className="mt-1 text-sm leading-snug text-neutral-800">{n.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <p className="mt-8 border-t border-neutral-200 pt-6 text-sm text-neutral-600">
              Not sure which size to pick?{" "}
              <a
                href={whatsappLink(`Hi 11th Aura, I have a question about ${product.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-plum underline underline-offset-4"
              >
                Ask us on WhatsApp
              </a>
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="border-t border-neutral-200 bg-white px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <h2 className="font-display text-3xl text-plum">You may also like</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}