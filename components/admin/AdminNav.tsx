"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "./SignOutButton";

const links = [
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Fragrances" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 bg-plum-deep text-ivory">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/admin/products" className="font-display text-lg">
          <span className="mr-1 font-script text-2xl text-gold-light">11th</span>Aura
          <span className="ml-2 text-xs text-ivory/50">Admin</span>
        </Link>
        <nav className="-mx-1 flex flex-1 gap-1 overflow-x-auto px-1">
          {links.map((l) => {
            const active = pathname?.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`shrink-0 rounded-full px-3 py-2 text-sm ${active ? "bg-ivory/15 text-ivory" : "text-ivory/70 hover:text-ivory"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" target="_blank" className="text-ivory/70 hover:text-ivory">
            View site
          </Link>
          <Link
            href="/admin/account"
            className={pathname?.startsWith("/admin/account") ? "text-ivory" : "text-ivory/70 hover:text-ivory"}
          >
            Account
          </Link>
          <SignOutButton className="text-gold-light hover:text-ivory" />
        </div>
      </div>
    </header>
  );
}