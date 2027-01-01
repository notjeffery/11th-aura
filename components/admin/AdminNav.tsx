"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import SignOutButton from "./SignOutButton";
import { useNewOrders } from "./useNewOrders";

const links = [
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Fragrances" },
  { href: "/admin/reviews", label: "Reviews" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({ initialNewOrders = 0 }: { initialNewOrders?: number }) {
  const pathname = usePathname();
  const newOrders = useNewOrders(initialNewOrders);

  return (
    <header className="sticky top-0 z-30 bg-plum-deep text-ivory">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/admin/orders" className="font-display text-lg">
          <span className="mr-1 font-script text-2xl text-gold-light">11th</span>Aura
          <span className="ml-2 text-xs text-ivory/50">Admin</span>
        </Link>
        <nav className="-mx-1 flex flex-1 gap-1 overflow-x-auto px-1">
          {links.map((l) => {
            const active = pathname?.startsWith(l.href);
            const badge = l.href === "/admin/orders" && newOrders > 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm ${active ? "bg-ivory/15 text-ivory" : "text-ivory/70 hover:text-ivory"}`}
              >
                {l.label}
                {badge && (
                  <span
                    className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-plum-deep"
                    aria-label={`${newOrders} new`}
                  >
                    {newOrders}
                  </span>
                )}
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