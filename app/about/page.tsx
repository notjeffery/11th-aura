import type { Metadata } from "next";
import Link from "next/link";
import { whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "The story and meaning behind 11th Aura.",
};

const promises = [
  {
    title: "Carefully chosen",
    body: "Every fragrance in the collection is one we'd wear ourselves.",
  },
  {
    title: "A size for every budget",
    body: "From a 10ml to try, to a 100ml you'll keep reaching for.",
  },
  {
    title: "Real, personal help",
    body: "Not sure what suits you? Message us and we'll help you choose.",
  },
];

export default function AboutPage() {
  return (
    <main className="pt-16">
      <section className="bg-plum-deep px-4 py-20 text-center text-ivory sm:px-6 sm:py-28">
        <p className="font-script text-4xl text-gold">Our story</p>
        <h1 className="mx-auto mt-2 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
          The meaning of <span className="font-script text-gold-light">11th</span> Aura
        </h1>
        {/* TODO: replace with her opening line */}
        <p className="mx-auto mt-6 max-w-2xl text-[17px] leading-relaxed text-ivory/80">
          11th Aura is a fragrance house built on a simple idea: the right scent changes how a room remembers you.
        </p>
      </section>

      <section className="bg-ivory px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="font-display text-3xl text-plum sm:text-4xl">Why “11th”</h2>
            {/* TODO: her explanation of the name, in her own words */}
            <p className="mt-5 text-[17px] leading-relaxed text-neutral-700">
              Placeholder: her explanation of what “11th” means goes here.
            </p>
          </div>
          <div>
            <h2 className="font-display text-3xl text-plum sm:text-4xl">Why “Aura”</h2>
            {/* TODO: replace with her words */}
            <p className="mt-5 text-[17px] leading-relaxed text-neutral-700">
              A fragrance is the part of you people notice before you speak and remember after you leave. That
              presence is your aura, and helping you find yours is what we do.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-20 sm:px-6 sm:py-24">
        <ul className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3 md:gap-8">
          {promises.map((p, i) => (
            <li key={p.title} className="border-t border-gold/40 pt-6">
              <span className="font-script text-5xl text-gold">{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl text-plum">{p.title}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-neutral-600">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-plum px-4 py-20 text-center text-ivory sm:px-6">
        <h2 className="font-display text-3xl sm:text-4xl">Find your aura</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center rounded-full bg-gold px-7 text-[15px] font-medium text-plum-deep transition hover:bg-gold-light"
          >
            Shop the collection
          </Link>
          <a
            href={whatsappLink("Hi 11th Aura, can you help me choose a fragrance?")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-full border border-gold-light/50 px-7 text-[15px] text-gold-light transition hover:border-gold-light"
          >
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </main>
  );
}