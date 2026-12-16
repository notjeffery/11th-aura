"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Announcement } from "@/lib/announcements";

const STORAGE_KEY = "11a-dismissed-announcement";

export default function AnnouncementPopup({ announcement }: { announcement: Announcement | null }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!announcement) return;
    let dismissed: string | null = null;
    try {
      dismissed = localStorage.getItem(STORAGE_KEY);
    } catch {}
    if (dismissed === announcement.id) return;
    const timer = setTimeout(() => setOpen(true), 1500);
    return () => clearTimeout(timer);
  }, [announcement]);

  if (!announcement) return null;

  function close() {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, announcement!.id);
    } catch {}
  }

  const { message, link_url, link_label } = announcement;
  const external = link_url?.startsWith("http");
  const linkClass =
    "mt-4 inline-flex min-h-11 items-center rounded-full bg-gold px-5 text-sm font-medium text-plum-deep transition hover:bg-gold-light";

  return (
    <div
      role="dialog"
      aria-label="Announcement"
      aria-hidden={!open}
      className={`fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-2xl border border-gold/40 bg-plum-deep p-5 pr-14 text-ivory shadow-2xl shadow-black/30 transition duration-500 md:bottom-6 md:left-6 md:right-auto md:mx-0 ${
        open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <p className="font-script text-2xl leading-none text-gold-light">11th Aura</p>
      <p className="mt-2 text-[15px] leading-relaxed">{message}</p>

      {link_url &&
        (external ? (
          <a href={link_url} target="_blank" rel="noopener noreferrer" onClick={close} className={linkClass}>
            {link_label || "Learn more"}
          </a>
        ) : (
          <Link href={link_url} onClick={close} className={linkClass}>
            {link_label || "Learn more"}
          </Link>
        ))}

      <button
        type="button"
        onClick={close}
        aria-label="Close announcement"
        className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-ivory/70 hover:text-ivory"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}