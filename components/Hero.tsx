"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { scenes } from "@/lib/hero-scenes";

// Pace of the loop (seconds). HOLD = time on each scene, FADE = crossfade length.
const HOLD = 1.4;
const FADE = 0.6;
const SEG = HOLD + FADE;

// When "11th", the tagline and buttons start appearing (ms after the letters show)
const REVEAL_DELAY = 300;

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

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

    const offA = document.createElement("canvas");
    const offB = document.createElement("canvas");
    const ca = offA.getContext("2d")!;
    const cb = offB.getContext("2d")!;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const family =
      getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() ||
      "Georgia, serif";

    let W = 1, H = 1, dpr = 1, fs = 0, base = 0;
    let raf = 0, start = 0, cancelled = false, visible = true;
    let revealTimer: ReturnType<typeof setTimeout> | undefined;

    function layout() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = box!.clientWidth;
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = `900 100px ${family}`;
      const size = (100 * w) / m.measureText("AURA").width;
      m.font = `900 ${size}px ${family}`;
      const k = m.measureText("AURA");
      const asc = k.actualBoundingBoxAscent || size * 0.72;
      const desc = k.actualBoundingBoxDescent || 0;
      const pad = size * 0.03;
      const h = asc + desc + pad * 2;

      W = cv!.width = offA.width = offB.width = Math.round(w * dpr);
      H = cv!.height = offA.height = offB.height = Math.round(h * dpr);
      cv!.style.height = `${h}px`;
      fs = size * dpr * 0.985;
      base = (pad + asc) * dpr;
      box!.style.setProperty("--aura-size", `${size}px`);
    }

    function mask() {
      ctx!.font = `900 ${fs}px ${family}`;
      ctx!.textAlign = "center";
      ctx!.textBaseline = "alphabetic";
      ctx!.globalCompositeOperation = "destination-in";
      ctx!.fillStyle = "#000";
      ctx!.fillText("AURA", W / 2, base);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.strokeStyle = "rgba(232,207,154,0.45)";
      ctx!.lineWidth = Math.max(1, dpr * 0.8);
      ctx!.strokeText("AURA", W / 2, base);
    }

    // Loops through every scene forever, crossfading into the next one
    function draw(t: number) {
      const n = scenes.length;
      const step = Math.floor(t / SEG);
      const i = step % n;
      const next = (i + 1) % n;
      const local = t - step * SEG;
      const mix = local > HOLD ? (local - HOLD) / FADE : 0;

      scenes[i](ca, W, H, t);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.clearRect(0, 0, W, H);
      ctx!.drawImage(offA, 0, 0);
      if (mix > 0) {
        scenes[next](cb, W, H, t);
        ctx!.globalAlpha = ease(mix);
        ctx!.drawImage(offB, 0, 0);
        ctx!.globalAlpha = 1;
      }
      mask();
    }

    // Static frame for people who turn off motion (the gold silk scene)
    function drawStill() {
      scenes[scenes.length - 1](ca, W, H, 0);
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;
      ctx!.clearRect(0, 0, W, H);
      ctx!.drawImage(offA, 0, 0);
      mask();
    }

    function frame(now: number) {
      if (!start) start = now;
      if (visible) draw((now - start) / 1000);
      raf = requestAnimationFrame(frame);
    }

    const resizeObserver = new ResizeObserver(() => {
      layout();
      if (reduce) drawStill();
    });

    // Pause drawing when the hero is scrolled out of view
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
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
        className={`mt-8 text-center transition duration-700 sm:mt-10 ${
          revealed ? "translate-y-0 opacity-100" : "translate-y-2.5 opacity-0"
        }`}
      >
        {/* TODO: replace with her tagline */}
        <p className="mb-6 text-[17px] tracking-wide text-[#e9dcea]">
          Find your scent, in sizes from 10ml to 100ml.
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