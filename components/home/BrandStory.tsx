import Link from "next/link";

export default function BrandStory() {
  return (
    <section id="story" className="bg-ivory px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <h2 className="font-display text-4xl leading-tight text-plum sm:text-5xl">
            The meaning of <span className="font-script text-5xl text-gold-dark sm:text-6xl">11th</span> Aura
          </h2>
          {/* TODO: replace with her brand story in her own words */}
          <p className="mt-6 max-w-prose text-[17px] leading-relaxed text-neutral-700">
            11th Aura is built on a simple idea: the right fragrance changes how a room remembers you. We
            source scents we love and offer them in sizes that let you explore before you commit.
          </p>
          <p className="mt-4 max-w-prose text-[17px] leading-relaxed text-neutral-700">
            Every bottle is chosen to be worn, not saved for a special day.
          </p>
          <Link
            href="/about"
            className="mt-8 inline-flex min-h-12 items-center rounded-full border border-plum px-7 text-[15px] text-plum transition hover:bg-plum hover:text-ivory"
          >
            Read our story
          </Link>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-plum bg-[radial-gradient(90%_70%_at_30%_20%,#5A2A55_0%,#3E1A3D_55%,#2A0F28_100%)]">
          <span className="absolute inset-0 grid place-items-center font-script text-[clamp(120px,22vw,220px)] leading-none text-gold/90">
            11
          </span>
          <span className="absolute bottom-8 left-0 right-0 text-center font-display text-sm tracking-[0.3em] text-gold-light/80">
            AURA
          </span>
        </div>
      </div>
    </section>
  );
}