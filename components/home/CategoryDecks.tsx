"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { naira } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";

export type Deck = {
  slug: string;
  label: string;
  tone: string;
  href: string;
  countLabel: string;
  cards: ProductCardData[];
};

const SWIPE_DISTANCE = 80; // px a card must travel to count as a swipe
const FLY_MS = 260;

function SwipeDeck({ deck }: { deck: Deck }) {
  const { cards } = deck;
  const n = cards.length;
  const [index, setIndex] = useState(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<0 | 1 | -1>(0);
  const start = useRef<number | null>(null);
  const moved = useRef(false);

  function next(dir: 1 | -1 = -1) {
    if (leaving || n === 0) return;
    setLeaving(dir);
    setTimeout(() => {
      setIndex((i) => (i + 1) % n);
      setLeaving(0);
      setDx(0);
    }, FLY_MS);
  }

  function prev() {
    if (leaving || n === 0) return;
    setIndex((i) => (i - 1 + n) % n);
  }

  function onPointerDown(e: React.PointerEvent) {
    if (leaving) return;
    start.current = e.clientX;
    moved.current = false;
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (start.current === null) return;
    const delta = e.clientX - start.current;
    if (Math.abs(delta) > 6) moved.current = true;
    setDx(delta);
  }

  function endDrag() {
    if (start.current === null) return;
    start.current = null;
    setDragging(false);
    if (Math.abs(dx) > SWIPE_DISTANCE) next(dx > 0 ? 1 : -1);
    else setDx(0);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") next(-1);
    if (e.key === "ArrowLeft") prev();
  }

  // Show the top three cards; the rest wait hidden underneath
  const visible = Math.min(n, 3);

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-2xl text-plum">{deck.label}</h3>
        <Link href={deck.href} className="shrink-0 text-sm text-plum underline underline-offset-4 hover:text-gold-dark">
          See all {deck.countLabel}
        </Link>
      </div>

      <div
        className="relative aspect-[3/4] select-none outline-none"
        style={{ touchAction: "pan-y" }}
        tabIndex={0}
        role="group"
        aria-roledescription="card deck"
        aria-label={`${deck.label} fragrances. Swipe or use the arrow keys to browse.`}
        onKeyDown={onKeyDown}
      >
        {cards.map((card, i) => {
          const pos = (i - index + n) % n; // 0 = top card
          if (pos >= visible) return null;
          const isTop = pos === 0;

          const transform = isTop
            ? leaving
              ? `translateX(${leaving * 130}%) rotate(${leaving * 18}deg)`
              : `translateX(${dx}px) rotate(${dx / 18}deg)`
            : `translateY(${pos * 14}px) scale(${1 - pos * 0.05})`;

          return (
            <div
              key={card.id}
              className="absolute inset-0"
              style={{
                zIndex: visible - pos,
                transform,
                transition: isTop && dragging ? "none" : `transform ${FLY_MS}ms ease-out`,
              }}
              onPointerDown={isTop ? onPointerDown : undefined}
              onPointerMove={isTop ? onPointerMove : undefined}
              onPointerUp={isTop ? endDrag : undefined}
              onPointerCancel={isTop ? endDrag : undefined}
              onPointerLeave={isTop && dragging ? endDrag : undefined}
            >
              <Link
                href={`/shop/${card.slug}`}
                draggable={false}
                tabIndex={isTop ? 0 : -1}
                aria-hidden={!isTop}
                onClick={(e) => {
                  if (moved.current) e.preventDefault(); // it was a swipe, not a tap
                }}
                className="relative block h-full overflow-hidden rounded-2xl bg-plum shadow-lg shadow-plum-deep/20"
              >
                <Image
                  src={card.image_url!}
                  alt={card.name}
                  fill
                  draggable={false}
                  sizes="(min-width: 768px) 33vw, 90vw"
                  className="pointer-events-none object-cover"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  <span className="block font-display text-lg leading-snug text-ivory sm:text-xl">{card.name}</span>
                  {card.fromPriceKobo && (
                    <span className="mt-0.5 block text-sm text-ivory/80">From {naira(card.fromPriceKobo)}</span>
                  )}
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm text-neutral-500">
            {index + 1} / {n} · swipe to browse
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label={`Previous ${deck.label.toLowerCase()} fragrance`}
              className="grid h-11 w-11 place-items-center rounded-full border border-plum/30 text-plum hover:border-plum"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => next(-1)}
              aria-label={`Next ${deck.label.toLowerCase()} fragrance`}
              className="grid h-11 w-11 place-items-center rounded-full bg-plum text-ivory"
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Categories with no photos yet keep the plain colour tile
function EmptyTile({ deck }: { deck: Deck }) {
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="font-display text-2xl text-plum">{deck.label}</h3>
      </div>
      <Link
        href={deck.href}
        className={`relative flex aspect-[3/4] items-end overflow-hidden rounded-2xl bg-gradient-to-br p-5 ${deck.tone}`}
      >
        <span className="absolute inset-0 grid place-items-center font-script text-7xl text-gold/40">11</span>
        <span className="relative text-sm text-ivory/80">{deck.countLabel}</span>
      </Link>
    </div>
  );
}

export default function CategoryDecks({ decks }: { decks: Deck[] }) {
  const [active, setActive] = useState(decks[0]?.slug);

  return (
    <div>
      {/* Phones: one deck at a time, chosen with these tabs */}
      <div role="tablist" aria-label="Categories" className="mb-6 flex gap-2 md:hidden">
        {decks.map((d) => (
          <button
            key={d.slug}
            type="button"
            role="tab"
            aria-selected={active === d.slug}
            onClick={() => setActive(d.slug)}
            className={`min-h-10 flex-1 rounded-full border text-sm ${
              active === d.slug ? "border-plum bg-plum text-ivory" : "border-neutral-300 bg-white text-plum"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid gap-8 md:grid-cols-3 md:gap-6">
        {decks.map((d) => (
          <div key={d.slug} className={active === d.slug ? "" : "hidden md:block"}>
            {d.cards.length > 0 ? <SwipeDeck deck={d} /> : <EmptyTile deck={d} />}
          </div>
        ))}
      </div>
    </div>
  );
}