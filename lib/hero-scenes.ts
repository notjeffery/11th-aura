type Ctx = CanvasRenderingContext2D;
export type Scene = (c: Ctx, w: number, h: number, t: number) => void;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r = rng(11);
const bokeh = Array.from({ length: 38 }, () => ({
  x: r(), y: r(), r: 0.05 + r() * 0.13, s: 0.05 + r() * 0.12, a: 0.3 + r() * 0.6,
}));
const petals = Array.from({ length: 28 }, () => ({
  x: r(), y: r(), r: 0.03 + r() * 0.04, s: 0.12 + r() * 0.2, w: r() * 6, rot: r() * 6,
}));
const lights = Array.from({ length: 150 }, () => ({
  x: r(), y: 0.4 + r() * 0.6, r: 0.004 + r() * 0.008, p: r() * 6, c: r(),
}));

function glow(c: Ctx, x: number, y: number, rad: number, col: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, col);
  g.addColorStop(0.5, col.replace(/[\d.]+\)$/, (m) => (parseFloat(m) * 0.35).toFixed(3) + ")"));
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, rad, 0, Math.PI * 2);
  c.fill();
}

const mist: Scene = (c, w, h, t) => {
  c.fillStyle = "#6a2f6a";
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "screen";
  for (let i = 0; i < 7; i++) {
    const x = w * (0.5 + 0.45 * Math.sin(t * 0.5 + i * 1.7));
    const y = h * (0.5 + 0.5 * Math.cos(t * 0.4 + i * 2.3));
    glow(c, x, y, h * (1 + 0.3 * Math.sin(t * 0.7 + i)), i % 2 ? "rgba(232,201,140,0.6)" : "rgba(214,140,220,0.6)");
  }
  c.globalCompositeOperation = "source-over";
};

const gold: Scene = (c, w, h, t) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#2a1028");
  g.addColorStop(1, "#5a2a4f");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "screen";
  for (const p of bokeh) {
    const x = p.x * w + Math.sin(t + p.x * 9) * h * 0.1;
    const y = ((((p.y - t * p.s) % 1) + 1) % 1) * h * 1.4 - h * 0.2;
    glow(c, x, y, p.r * h * 2.4, `rgba(240,210,150,${p.a})`);
  }
  c.globalCompositeOperation = "source-over";
};

const rose: Scene = (c, w, h, t) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#8a2448");
  g.addColorStop(1, "#3a0e26");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  glow(c, w * 0.3, h * 0.2, h * 1.3, "rgba(255,170,190,0.3)");
  for (const p of petals) {
    const x = p.x * w + Math.sin(t * 1.2 + p.w) * h * 0.25;
    const y = ((p.y + t * p.s) % 1) * h * 1.3 - h * 0.15;
    const rad = p.r * h * 3;
    c.save();
    c.translate(x, y);
    c.rotate(p.rot + t * 0.8);
    const pg = c.createLinearGradient(-rad, 0, rad, 0);
    pg.addColorStop(0, "#f8cdd8");
    pg.addColorStop(1, "#c9466e");
    c.fillStyle = pg;
    c.beginPath();
    c.ellipse(0, 0, rad, rad * 0.6, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
};

const amber: Scene = (c, w, h, t) => {
  const g = c.createRadialGradient(w * 0.5, h * 0.6, 0, w * 0.5, h * 0.6, w * 0.6);
  g.addColorStop(0, "#f6cc78");
  g.addColorStop(0.5, "#bf7a22");
  g.addColorStop(1, "#4a2408");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "screen";
  c.lineWidth = Math.max(1, h * 0.012);
  for (let k = 0; k < 14; k++) {
    c.strokeStyle = `rgba(255,240,200,${0.1 + 0.06 * Math.sin(t * 2 + k)})`;
    c.beginPath();
    for (let x = 0; x <= w; x += w / 40) {
      const y = h * (k / 13) + Math.sin((x / w) * 8 + t * 1.5 + k) * h * 0.06 + Math.sin((x / w) * 3 - t + k * 2) * h * 0.04;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.stroke();
  }
  const sx = (((t * 0.45) % 1.6) - 0.3) * w;
  const sg = c.createLinearGradient(sx - h, 0, sx + h, h);
  sg.addColorStop(0, "rgba(255,255,255,0)");
  sg.addColorStop(0.5, "rgba(255,250,230,0.6)");
  sg.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = sg;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "source-over";
};

const city: Scene = (c, w, h, t) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#2a1650");
  g.addColorStop(0.55, "#55204f");
  g.addColorStop(1, "#d4703e");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = "screen";
  for (const l of lights) {
    const tw = 0.5 + 0.5 * Math.sin(t * 3 + l.p * 5);
    const x = ((l.x + t * 0.03) % 1) * w;
    const col =
      l.c < 0.6
        ? `rgba(255,200,120,${0.4 + 0.6 * tw})`
        : l.c < 0.85
        ? `rgba(255,240,220,${0.3 + 0.5 * tw})`
        : `rgba(235,130,210,${0.4 + 0.5 * tw})`;
    glow(c, x, l.y * h, l.r * h * 7, col);
  }
  c.globalCompositeOperation = "source-over";
};

// Final scene: stays on screen and moves slowly
const silk: Scene = (c, w, h, t) => {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#9c6a32");
  g.addColorStop(0.35, "#e9d3a0");
  g.addColorStop(0.6, "#c49a5c");
  g.addColorStop(1, "#f3e2b8");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) {
    c.beginPath();
    c.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 48) {
      c.lineTo(x, h * (0.1 + i * 0.16) + Math.sin((x / w) * 5 + t * 0.35 + i * 0.9) * h * 0.12);
    }
    c.lineTo(w, h);
    c.closePath();
    c.fillStyle = i % 2 ? "rgba(90,40,80,0.16)" : "rgba(255,248,230,0.2)";
    c.fill();
  }
  glow(c, w * (0.5 + 0.35 * Math.sin(t * 0.2)), h * 0.35, h * 1.2, "rgba(255,245,220,0.45)");
};

export const scenes: Scene[] = [mist, gold, rose, amber, city, silk];