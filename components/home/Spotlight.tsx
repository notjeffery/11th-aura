import Image from "next/image";
import Link from "next/link";
import { naira } from "@/lib/format";
import { familyLabel, genderLabel } from "@/lib/catalog";
import { getSpotlight } from "@/lib/products";

export default async function Spotlight() {
  const p = await getSpotlight();
  if (!p) return null; // Hidden until she marks a product as the spotlight

  const meta = [genderLabel(p.gender), familyLabel(p.scent_family)].filter(Boolean).join(" · ");
  const notes = [
    { label: "Top", value: p.notes.top },
    { label: "Heart", value: p.notes.heart },
    { label: "Base", value: p.notes.base },
  ].filter((n) => n.value);

  return (
    <section className="bg-plum-deep text-ivory">
      <div className="mx-auto grid max-w-6xl md:grid-cols-2">
        <div className="relative grid aspect-square place-items-center overflow-hidden bg-[radial-gradient(80%_70%_at_50%_40%,#5A2A55_0%,#3E1A3D_60%,#2A0F28_100%)] md:aspect-auto md:min-h-[560px]">
          {p.image_url ? (
            <Image src={p.image_url} alt={p.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          ) : (
            <span className="font-script text-[clamp(96px,18vw,180px)] leading-none text-gold/80">11</span>
          )}
        </div>

        <div className="flex flex-col justify-center px-6 py-14 md:px-14">
          <p className="font-script text-3xl text-gold">Spotlight</p>
          {meta && <p className="mt-2 text-xs uppercase tracking-[0.16em] text-gold-light/80">{meta}</p>}
          <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{p.name}</h2>
          {p.tagline && <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ivory/80">{p.tagline}</p>}

          {notes.length > 0 && (
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t border-gold/30 pt-6">
              {notes.map((n) => (
                <div key={n.label}>
                  <dt className="text-xs uppercase tracking-[0.14em] text-gold">{n.label}</dt>
                  <dd className="mt-1 text-sm leading-snug text-ivory/85">{n.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link
              href={`/shop/${p.slug}`}
              className="inline-flex min-h-12 items-center rounded-full bg-gold px-7 text-[15px] font-medium text-plum-deep transition hover:bg-gold-light"
            >
              Shop now
            </Link>
            {p.fromPriceKobo && <span className="text-ivory/70">From {naira(p.fromPriceKobo)}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}