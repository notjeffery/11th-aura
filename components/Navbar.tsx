"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cartCount, useCart, useHydrated } from "@/lib/cart";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
  { href: "/#how-to-order", label: "How to order" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const count = useCart((s) => cartCount(s.items));

  // Transparent only over the home hero
  const solid = scrolled || open || pathname !== "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          open ? "bg-plum-deep" : solid ? "bg-plum-deep/95 shadow-sm backdrop-blur" : "bg-transparent"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-6xl grid-cols-[44px_1fr_44px] items-center px-4 sm:px-6 md:flex md:justify-between">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-gold-light stroke-[1.5]">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>

          <Link
            href="/"
            className={`justify-self-center font-display text-xl tracking-wide text-ivory transition-opacity duration-300 ${
              solid ? "opacity-100" : "opacity-0 md:opacity-100"
            }`}
          >
            <span className="mr-1 font-script text-2xl text-gold-light">11th</span>Aura
          </Link>

          <nav className="hidden items-center gap-10 text-sm tracking-wide text-gold-light md:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="transition hover:text-ivory">
                {l.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/cart"
            aria-label={hydrated && count > 0 ? `Bag, ${count} ${count === 1 ? "item" : "items"}` : "Bag"}
            className="relative grid h-11 w-11 place-items-center justify-self-end"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6 fill-none stroke-gold-light stroke-[1.5]">
              <path d="M6 8h12l-1 12H7L6 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {hydrated && count > 0 && (
              <span className="absolute right-0.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-medium text-plum-deep">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Mobile menu: kept outside the header so it covers the whole screen */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={`fixed inset-x-0 bottom-0 top-16 z-30 overflow-y-auto bg-plum-deep px-6 pb-10 pt-10 transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <nav className="flex flex-col gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
              className="font-display text-3xl text-ivory"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}