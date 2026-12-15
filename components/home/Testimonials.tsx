import { supabasePublic } from "@/lib/supabase-public";

type Testimonial = { id: string; name: string; message: string; rating: number | null };

export default async function Testimonials() {
  const { data, error } = await supabasePublic
    .from("testimonials")
    .select("id, name, message, rating")
    .eq("is_approved", true)
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) console.error(error);
  const reviews = (data ?? []) as Testimonial[];
  if (reviews.length === 0) return null; // Hidden until she has real reviews

  return (
    <section className="bg-ivory px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl text-plum sm:text-5xl">What customers say</h2>
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {reviews.map((r) => (
            <figure
              key={r.id}
              className="w-[85%] shrink-0 snap-start rounded-2xl border border-gold/30 bg-white p-6 md:w-auto"
            >
              {r.rating ? (
                <div className="text-gold" aria-label={`${r.rating} out of 5 stars`}>
                  {"★".repeat(r.rating)}
                  <span className="text-gold/30">{"★".repeat(5 - r.rating)}</span>
                </div>
              ) : null}
              <blockquote className="mt-3 text-[16px] leading-relaxed text-neutral-700">“{r.message}”</blockquote>
              <figcaption className="mt-4 font-display text-plum">{r.name}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}