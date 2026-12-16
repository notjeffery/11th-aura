import Image from "next/image";
import Link from "next/link";
import { supabasePublic } from "@/lib/supabase-public";

type Review = {
  id: string;
  name: string;
  message: string;
  rating: number | null;
  photo_url: string | null;
  is_verified: boolean;
  product: { name: string; slug: string } | null;
};

export default async function Testimonials() {
  const { data, error } = await supabasePublic
    .from("testimonials")
    .select("id, name, message, rating, photo_url, is_verified, product:products(name, slug)")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) console.error(error);
  const reviews = (data ?? []) as unknown as Review[];
  if (reviews.length === 0) return null; // Hidden until she has real reviews

  return (
    <section className="bg-white px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl text-plum sm:text-5xl">What customers say</h2>

        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {reviews.map((r) => (
            <figure
              key={r.id}
              className="flex w-[85%] shrink-0 snap-start flex-col rounded-2xl border border-gold/30 bg-ivory p-6 md:w-auto"
            >
              {r.rating ? (
                <div className="text-gold" aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(r.rating)}
                  <span className="text-gold/30">{"★".repeat(5 - r.rating)}</span>
                </div>
              ) : null}

              <blockquote className="mt-3 flex-1 text-[16px] leading-relaxed text-neutral-700">“{r.message}”</blockquote>

              <figcaption className="mt-6 flex items-center gap-3">
                {r.photo_url ? (
                  <Image src={r.photo_url} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                ) : (
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-plum font-display text-lg text-gold-light">
                    {r.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block font-display text-plum">{r.name}</span>
                  <span className="block text-xs text-neutral-500">
                    {r.is_verified && <span className="text-gold-dark">Verified customer</span>}
                    {r.is_verified && r.product && " · "}
                    {r.product && (
                      <Link href={`/shop/${r.product.slug}`} className="underline underline-offset-2 hover:text-plum">
                        {r.product.name}
                      </Link>
                    )}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}