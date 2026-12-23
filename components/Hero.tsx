"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { scenes } from "@/lib/hero-scenes";
import { HERO_MEDIA } from "@/lib/hero-media";

const WORD = "AURA";

// Montage pace (seconds): each letter changes every PERIOD, crossfading over FADE
const PERIOD = 2.4;
const FADE = 0.5;
const FIRST_SWAP = 1.2;

// When "11th", the tagline and buttons start appearing (ms after the letters show)
const REVEAL_DELAY = 300;

// Gold silk: shown while clips load, and as the still frame for reduced motion
const fallbackScene = scenes[scenes.length - 1];

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

type Loaded =
  | { kind: "image"; el: HTMLImageElement }
  | { kind: "video"; el: HTMLVideoElement };

type Slot = { cur: number; next: number; changeAt: number; since: number };
type Rect = { x: number; w: number };

function isReady(m: Loaded) {
  return m.kind === "image" ? m.el.complete && m.el.naturalWidth > 0 : m.el.readyState >= 2;
}

function sourceSize(m: Loaded): [number, number] {
  return m.kind === "image"
    ? [m.el.naturalWidth, m.el.naturalHeight]
    : [m.el.videoWidth, m.el.videoHeight];
}

function shuffle(list: number[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function Hero() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!box || !cv || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const family =
      getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() ||
      "Georgia, serif";

    let W = 1, H = 1, dpr = 1, fs = 0, base = 0;
    let raf = 0, start = 0, cancelled = false, visible = true;
    let rects: Rect[] = [];
    let revealTimer: ReturnType<typeof setTimeout> | undefined;

    // Load the montage media (skipped entirely for reduced motion)
    const media: Loaded[] = reduce
      ? []
      : HERO_MEDIA.map((item) => {
          if (item.type === "video") {
            const v = document.createElement("video");
            v.muted = true;
            v.loop = true;
            v.playsInline = true;
            v.preload = "auto";
            v.setAttribute("muted", "");
            v.setAttribute("playsinline", "");
            v.src = item.src;
            v.load();
            return { kind: "video", el: v } as Loaded;
          }
          const img = new Image();
          img.decoding = "async";
          img.src = item.src;
          return { kind: "image", el: img } as Loaded;
        });

    const wantsPlay: boolean[] = media.map(() => false);

    // One slot per letter, starting on different clips, with staggered swap times
    const order = shuffle(media.map((_, i) => i));
    const slots: Slot[] = WORD.split("").map((_, k) => ({
      cur: order.length ? order[k % order.length] : -1,
      next: -1,
      changeAt: FIRST_SWAP + k * (PERIOD / WORD.length),
      since: 0,
    }));

    function pick(k: number) {
      const n = media.length;
      if (n === 0) return -1;
      const busy = new Set<number>();
      slots.forEach((s) => {
        if (s.cur >= 0) busy.add(s.cur);
        if (s.next >= 0) busy.add(s.next);
      });
      const all = Array.from({ length: n }, (_, i) => i);
      let options = all.filter((i) => !busy.has(i));
      if (options.length === 0) options = all.filter((i) => i !== slots[k].cur);
      if (options.length === 0) return slots[k].cur;
      return options[Math.floor(Math.random() * options.length)];
    }

    function update(t: number) {
      slots.forEach((s, k) => {
        if (t >= s.changeAt && s.next === -1) s.next = pick(k);
        if (s.next !== -1 && t - s.changeAt >= FADE) {
          s.cur = s.next;
          s.next = -1;
          s.since = s.changeAt;
          s.changeAt = Math.max(s.changeAt + PERIOD, t);
        }
      });
    }

    // Play only the videos currently showing (or fading in); pause the rest
    function syncPlayback() {
      const used = new Set<number>();
      slots.forEach((s) => {
        if (s.cur >= 0) used.add(s.cur);
        if (s.next >= 0) used.add(s.next);
      });
      media.forEach((m, i) => {
        if (m.kind !== "video") return;
        const want = visible && used.has(i);
        if (want === wantsPlay[i]) return;
        wantsPlay[i] = want;
        if (want) m.el.play().catch(() => {});
        else m.el.pause();
      });
    }

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = box!.clientWidth;
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = `900 100px ${family}`;
      const size = (100 * w) / m.measureText(WORD).width;
      m.font = `900 ${size}px ${family}`;
      const k = m.measureText(WORD);
      const asc = k.actualBoundingBoxAscent || size * 0.72;
      const desc = k.actualBoundingBoxDescent || 0;
      const pad = size * 0.03;
      const h = asc + desc + pad * 2;

      W = cv!.width = Math.round(w * dpr);
      H = cv!.height = Math.round(h * dpr);
      cv!.style.height = `${h}px`;
      fs = size * dpr * 0.985;
      base = (pad + asc) * dpr;
      box!.style.setProperty("--aura-size", `${size}px`);

      // Work out where each letter sits, so each gets its own clip
      const pm = document.createElement("canvas").getContext("2d")!;
      pm.font = `900 ${fs}px ${family}`;
      const total = pm.measureText(WORD).width;
      const x0 = W / 2 - total / 2;
      rects = WORD.split("").map((ch, i) => {
        const x = x0 + pm.measureText(WORD.slice(0, i)).width;
        const lw = pm.measureText(ch).width;
        const extra = lw * 0.06;
        return { x: x - extra, w: lw + extra * 2 };
      });
    }

    function mask() {
      ctx!.font = `900 ${fs}px ${family}`;
      ctx!.textAlign = "center";
      ctx!.textBaseline = "alphabetic";
      ctx!.globalCompositeOperation = "destination-in";
      ctx!.fillStyle = "#000";
      ctx!.fillText(WORD, W / 2, base);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.strokeStyle = "rgba(232,207,154,0.45)";
      ctx!.lineWidth = Math.max(1, dpr * 0.8);
      ctx!.strokeText(WORD, W / 2, base);
    }

    function drawMedia(i: number, r: Rect, alpha: number, since: number, t: number) {
      const m = media[i];
      if (!m || !isReady(m)) return;
      const [sw, sh] = sourceSize(m);
      if (!sw || !sh) return;
      // Photos get a slow zoom so they feel alive next to the videos
      const zoom =
        m.kind === "image" ? 1.04 + 0.08 * Math.min(1, Math.max(0, (t - since) / (PERIOD + FADE))) : 1.02;
      const scale = Math.max(r.w / sw, H / sh) * zoom;
      const dw = sw * scale;
      const dh = sh * scale;
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(m.el, r.x + (r.w - dw) / 2, (H - dh) / 2, dw, dh);
      ctx!.globalAlpha = 1;
    }

    function draw(t: number) {
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.clearRect(0, 0, W, H);
      fallbackScene(ctx!, W, H, t);

      slots.forEach((s, k) => {
        const r = rects[k];
        if (!r) return;
        ctx!.save();
        ctx!.beginPath();
        ctx!.rect(r.x, 0, r.w, H);
        ctx!.clip();
        if (s.cur >= 0) drawMedia(s.cur, r, 1, s.since, t);
        if (s.next >= 0) {
          const mix = Math.min(1, Math.max(0, (t - s.changeAt) / FADE));
          drawMedia(s.next, r, ease(mix), s.changeAt, t);
        }
        ctx!.restore();
      });

      mask();
    }

    function drawStill() {
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.clearRect(0, 0, W, H);
      fallbackScene(ctx!, W, H, 0);
      mask();
    }

    function frame(now: number) {
      if (!start) start = now;
      const t = (now - start) / 1000;
      if (visible) {
        update(t);
        syncPlayback();
        draw(t);
      }
      raf = requestAnimationFrame(frame);
    }

    const resizeObserver = new ResizeObserver(() => {
      layout();
      if (reduce) drawStill();
    });

    // Pause drawing and videos when the hero is scrolled out of view
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });

    const fontLoad = Promise.race([
      document.fonts.load(`900 100px ${family}`),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]);

    fontLoad.then(() => {
      if (cancelled) return;
      layout();
      resizeObserver.observe(box);
      visibilityObserver.observe(box);
      setReady(true);

      if (reduce) {
        drawStill();
        setRevealed(true);
      } else {
        raf = requestAnimationFrame(frame);
        revealTimer = setTimeout(() => setRevealed(true), REVEAL_DELAY);
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (revealTimer) clearTimeout(revealTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      media.forEach((m) => {
        if (m.kind === "video") {
          m.el.pause();
          m.el.removeAttribute("src");
          m.el.load();
        }
      });
    };
  }, []);

  return (
    <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-plum-deep bg-[radial-gradient(120%_70%_at_50%_45%,#4f2149_0%,#3E1A3D_40%,#2A0F28_100%)] px-4 pb-16 pt-28">
      <h1 className="sr-only">11th Aura</h1>

      <div ref={boxRef} aria-hidden="true" className="relative w-full max-w-5xl pt-[clamp(28px,7vw,80px)]">
        <span
          style={{ fontSize: "calc(var(--aura-size, 200px) * 0.5)" }}
          className={`pointer-events-none absolute left-[-1%] top-[clamp(28px,7vw,80px)] z-10 -translate-y-[52%] -rotate-[9deg] font-script leading-none text-gold-light [text-shadow:0_2px_18px_rgba(20,4,20,0.7),0_0_2px_rgba(20,4,20,0.5)] transition-[clip-path] duration-700 ease-[cubic-bezier(.6,.1,.2,1)] ${
            revealed ? "[clip-path:inset(-20%_-10%_-20%_-10%)]" : "[clip-path:inset(-20%_100%_-20%_-10%)]"
          }`}
        >
          11th
        </span>
        <canvas
          ref={canvasRef}
          className={`block h-auto w-full transition duration-1000 ease-[cubic-bezier(.2,.7,.2,1)] ${
            ready ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
        />
      </div>

      <div
        className={`mt-10 text-center transition duration-700 sm:mt-12 ${
          revealed ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"
        }`}
      >
        <p className="mx-auto mb-7 max-w-md text-[17px] leading-relaxed tracking-wide text-[#e9dcea]">
          11th Aura is individuality, elegance and the art of leaving a lasting impression.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center rounded-full bg-gold px-7 text-[15px] font-medium tracking-wide text-plum-deep transition hover:bg-gold-light"
          >
            Shop the collection
          </Link>
          <Link
            href="/about"
            className="inline-flex min-h-12 items-center rounded-full border border-gold-light/50 px-7 text-[15px] tracking-wide text-gold-light transition hover:border-gold-light"
          >
            Our story
          </Link>
        </div>
      </div>
    </section>
  );
}