import ProductTabs, { type ProductTab } from "./ProductTabs";
import { getProducts } from "@/lib/products";
import { whatsappLink } from "@/lib/site";

export default async function NewAndBestsellers() {
  const [newest, best] = await Promise.all([
    getProducts({ flag: "is_new", limit: 8 }),
    getProducts({ flag: "is_bestseller", limit: 8 }),
  ]);

  let tabs: ProductTab[] = [];
  if (newest.length) tabs.push({ key: "new", label: "New arrivals", products: newest });
  if (best.length) tabs.push({ key: "best", label: "Best sellers", products: best });

  // Nothing flagged yet: show the latest products instead
  if (!tabs.length) {
    const latest = await getProducts({ limit: 8 });
    if (latest.length) tabs = [{ key: "all", label: "Our fragrances", products: latest }];
  }

  return (
    <section className="bg-white px-4 py-20 sm:px-6 sm:py-28">
      <div className="mx-auto max-w-6xl">
        {tabs.length ? (
          <ProductTabs tabs={tabs} />
        ) : (
          <div className="rounded-2xl border border-gold/30 bg-ivory p-8 text-center">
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