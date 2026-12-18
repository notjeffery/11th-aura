import Link from "next/link";
import { site, whatsappLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-plum-deep px-4 pb-24 pt-16 text-ivory/80 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <Link href="/" className="font-display text-2xl text-ivory">
            <span className="mr-1 font-script text-3xl text-gold-light">11th</span>Aura
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed">Fragrances in 10ml, 20ml, 30ml, 50ml and 100ml.</p>
        </div>

        <nav className="flex flex-col gap-3 text-[15px]">
          <Link href="/shop" className="hover:text-gold-light">Shop</Link>
          <Link href="/about" className="hover:text-gold-light">About</Link>
          <Link href="/#how-to-order" className="hover:text-gold-light">How to order</Link>
          <Link href="/contact" className="hover:text-gold-light">Contact</Link>
          <Link href="/review" className="hover:text-gold-light">Leave a review</Link>
        </nav>

        <div className="flex flex-col gap-3 text-[15px]">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">WhatsApp</a>
          <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">Instagram</a>
          <a href={site.x} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">X</a>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-ivory/10 pt-6 text-xs text-ivory/50">
        © {new Date().getFullYear()} 11th Aura. All rights reserved.
      </p>
    </footer>
  );
}