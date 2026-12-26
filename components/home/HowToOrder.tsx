import { whatsappLink } from "@/lib/site";

const steps = [
  { title: "Choose your fragrance", body: "Browse the collection and open any scent to read its notes." },
  { title: "Pick your size", body: "Every fragrance comes in 10ml, 20ml, 30ml, 50ml or 100ml." },
  { title: "Place your order", body: "Choose delivery or pickup, then pay by bank transfer. Or order with us on WhatsApp." },
];

export default function HowToOrder() {
  return (
    <section id="how-to-order" className="scroll-mt-16 bg-plum px-4 py-20 text-ivory sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl sm:text-5xl">How to order</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t border-gold/40 pt-6">
              <span className="font-script text-5xl text-gold">{i + 1}</span>
              <h3 className="mt-2 font-display text-2xl">{s.title}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-ivory/75">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 text-[16px] text-ivory/80">
          Need help choosing?{" "}
          <a
            href={whatsappLink("Hi 11th Aura, can you help me choose a fragrance?")}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-light underline underline-offset-4"
          >
            Chat with us on WhatsApp
          </a>
        </p>
      </div>
    </section>
  );
}