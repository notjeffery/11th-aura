import Image from "next/image";
import Link from "next/link";
import { CATEGORY_IMAGES, FAMILIES, GENDERS } from "@/lib/catalog";
import CategoryDecks, { type Deck } from "./CategoryDecks";
import { getCategoryShowcase } from "@/lib/products";

function countLabel(n?: number) {
  if (!n) return "Coming soon";
  return `${n} ${n === 1 ? "fragrance" : "fragrances"}`;
}

function Tile({
  href,
  label,
  sub,
  tone,
  image,
}: {
  href: string;
  label: string;
  sub: string;
  tone: string;
  image?: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative flex aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br md:aspect-square ${tone}`}
    >
      {image && (
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 768px) 33vw, 50vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
      <span className="relative mt-auto p-4 sm:p-5">
        <span className="block font-display text-xl text-ivory sm:text-2xl">{label}</span>
        <span className="mt-0.5 block text-xs text-ivory/75 sm:text-sm">{sub}</span>
      </span>
    </Link>
  );
}

export default async function ShopByCategory() {
  const { counts, decks, familyImages } = await getCategoryShowcase();

  const genderDecks: Deck[] = GENDERS.map((g) => ({
    slug: g.slug,
    label: g.label,
    tone: g.tone,
    href: `/shop?gender=${g.slug}`,
    countLabel: countLabel(counts[g.slug]),
    cards: decks[g.slug] ?? [],
  }));

  return (
    <section className="bg-ivory px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl text-plum sm:text-5xl">Shop by category</h2>

        <p className="mt-3 text-neutral-600">Swipe through each collection, or tap a fragrance to see it.</p>
        <div className="mt-8">
          <CategoryDecks decks={genderDecks} />
        </div>

        <h3 className="mt-16 font-display text-3xl text-plum">Shop by scent</h3>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {FAMILIES.map((f) => (
            <Tile
              key={f.slug}
              href={`/shop?family=${f.slug}`}
              label={f.label}
              sub={counts[f.slug] ? `${f.blurb} · ${countLabel(counts[f.slug])}` : f.blurb}
              tone={f.tone}
              image={CATEGORY_IMAGES[f.slug] ?? familyImages[f.slug]}
            />
          ))}
        </div>
      </div>
    </section>
  );
}