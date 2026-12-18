import type { Metadata } from "next";
import Link from "next/link";
import MessageForm from "@/components/contact/MessageForm";
import { site, whatsappDisplay, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach 11th Aura on WhatsApp, Instagram or X.",
};

const channels = [
  {
    label: "WhatsApp",
    detail: whatsappDisplay() || "Chat with us",
    note: "Fastest for orders and questions",
    href: whatsappLink(),
    icon: <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />,
  },
  {
    label: "Instagram",
    detail: site.instagramHandle,
    note: "New arrivals and behind the scenes",
    href: site.instagram,
    icon: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="17" cy="7" r="0.6" fill="currentColor" />
      </>
    ),
  },
  {
    label: "X",
    detail: site.xHandle,
    note: "Updates and announcements",
    href: site.x,
    icon: <path d="M5 4l14 16M19 4L5 20" />,
  },
];

export default function ContactPage() {
  return (
    <main className="bg-ivory pt-16">
      <section className="bg-plum-deep px-4 py-16 text-ivory sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="font-script text-3xl text-gold">Contact</p>
          <h1 className="mt-1 font-display text-4xl sm:text-5xl">We&apos;d love to hear from you</h1>
          <p className="mt-3 max-w-xl text-ivory/75">
            Questions about a fragrance, help choosing a size, or an update on your order: message us any way you
            like.
          </p>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ul className="grid content-start gap-4">
            {channels.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-gold"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-plum text-gold-light">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-6 w-6 fill-none stroke-current stroke-[1.5]"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {c.icon}
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-xl text-plum">{c.label}</span>
                    <span className="block truncate text-[15px] text-neutral-800">{c.detail}</span>
                    <span className="block text-xs text-neutral-500">{c.note}</span>
                  </span>
                  <span className="text-neutral-400" aria-hidden="true">
                    ›
                  </span>
                </a>
              </li>
            ))}
            <li className="rounded-2xl border border-gold/30 bg-white p-5 text-sm text-neutral-600">
              Bought from us before?{" "}
              <Link href="/review" className="text-plum underline underline-offset-4">
                Leave a review
              </Link>
            </li>
          </ul>

          <MessageForm />
        </div>
      </section>
    </main>
  );
}