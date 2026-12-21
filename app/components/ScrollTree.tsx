"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/* Copac în fundal care crește pe măsură ce dai scroll: din puiet până la un măr
   cu coroană deasă și mere. Desenat procedural pe canvas, doar când se schimbă scroll-ul. */

type Branch = { pts: number[][]; len: number; depth: number; ts: number; te: number; w: number; kids: number };
type Leaf = { x: number; y: number; a: number; s: number; ts: number; shade: number };
type Fruit = { x: number; y: number; ts: number; r: number };
type Tree = { branches: Branch[]; leaves: Leaf[]; fruits: Fruit[]; bounds: { minX: number; maxX: number; minY: number } };

// Realistic-ish procedural tree, drawn on a 2D canvas for a growth value g in [0,1].

function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MAXD = 6;
const SPEED = 1;

function buildTree(seed: number, leafDensity: number): Tree {
  const rnd = mulberry32(seed);
  const R = (a: number, b: number) => a + (b - a) * rnd();
  const lr = mulberry32(seed * 7919 + 13);
  const LR = (a: number, b: number) => a + (b - a) * lr();
  const branches: Branch[] = [];
  const leaves: Leaf[] = [];
  const fruits: Fruit[] = [];

  function addBranch(x: number, y: number, angle: number, len: number, depth: number, ts: number, baseW: number): number {
    const segs = depth < 2 ? 5 : 3;
    const pts: number[][] = [[x, y]];
    let a = angle;
    let cx = x, cy = y;
    const sl = len / segs;
    for (let i = 0; i < segs; i++) {
      a += R(-0.16, 0.16);
      // gravitropism: young/inner branches reach up, thin twigs droop a little
      const up = -Math.PI / 2;
      a = a + (up - a) * (depth <= 3 ? 0.08 : -0.03);
      cx += Math.cos(a) * sl; cy += Math.sin(a) * sl;
      pts.push([cx, cy]);
    }
    const b: Branch = { pts, len, depth, ts, te: ts + len / SPEED, w: baseW, kids: 0 };
    branches.push(b);
    const idx = branches.length - 1;

    const pointAt = (f: number): [number, number, number] => {
      const t = f * segs; const i = Math.min(segs - 1, Math.floor(t)); const r = t - i;
      const p = pts[i], q = pts[i + 1];
      return [p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r, Math.atan2(q[1] - p[1], q[0] - p[0])];
    };

    if (depth >= MAXD - 2) {
      // leaves along twigs, attached to the bark
      const n = Math.round((depth === MAXD ? 16 : 8) * leafDensity);
      for (let k = 0; k < n; k++) {
        const f = LR(0.12, 1);
        const [lx, ly, la] = pointAt(f);
        const side = lr() < 0.5 ? -1 : 1;
        leaves.push({ x: lx, y: ly, a: la + side * LR(0.45, 1.25), s: LR(13, 21), ts: ts + (f * len) / SPEED + LR(0, 12), shade: 0 });
      }
    }
    if (depth >= MAXD) return idx;

    // continuation + side branches
    const nSide = depth === 0 ? 3 : rnd() < 0.55 ? 2 : 1;
    const children: { f: number; ang: number; l: number; side?: number }[] = [{ f: 1, ang: angle + R(-0.18, 0.18), l: len * R(0.72, 0.84) }];
    for (let i = 0; i < nSide; i++) {
      const f = depth === 0 ? R(0.55, 0.95) : R(0.3, 0.9);
      const side = i % 2 === 0 ? (rnd() < 0.5 ? -1 : 1) : -1 * Math.sign(children[children.length - 1].side || 1);
      children.push({ f, side, ang: 0, l: len * R(0.55, 0.78) * (1 - f * 0.25) });
    }
    for (const c of children) {
      const [px, py, pa] = pointAt(c.f);
      const ang = c.f === 1 ? c.ang : pa + (c.side || 1) * R(0.45, 0.95);
      const kid = addBranch(px, py, ang, c.l, depth + 1, ts + (c.f * len) / SPEED, baseW * 0.62);
      branches[idx].kids += 1 + branches[kid].kids;
    }
    return idx;
  }

  addBranch(0, 0, -Math.PI / 2 + R(-0.04, 0.04), 165, 0, 0, 1);

  // normalise times to [0, 0.93] so the canopy finishes just before the end
  let tmax = 0;
  for (const b of branches) tmax = Math.max(tmax, b.te);
  for (const l of leaves) tmax = Math.max(tmax, l.ts + 14);
  const kt = 0.93 / tmax;
  for (const b of branches) { b.ts *= kt; b.te *= kt; }
  for (const l of leaves) l.ts *= kt;

  // bounds for framing and shading
  let minX = 0, maxX = 0, minY = 0;
  for (const b of branches) for (const [x, y] of b.pts) { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); }
  const cx = (minX + maxX) / 2, cyc = minY * 0.62, rad = Math.max(maxX - minX, -minY) / 2;
  for (const l of leaves) {
    const top = (cyc - l.y) / rad;               // higher = lighter
    const out = Math.hypot(l.x - cx, l.y - cyc) / rad; // outer = lighter
    l.shade = Math.max(0, Math.min(5, Math.round(1.6 + top * 2.2 + out * 1.9 + LR(-0.9, 0.9))));
  }
  leaves.sort((a, b) => a.shade - b.shade);

  // a few apples hanging from outer twigs
  const outer = leaves.filter((l) => l.shade >= 3 && l.y < minY * 0.35);
  for (let i = 0; i < 9 && outer.length; i++) {
    const l = outer[Math.floor(lr() * outer.length)];
    fruits.push({ x: l.x, y: l.y, ts: LR(0.9, 0.97), r: LR(7, 9) });
  }

  // pipe-model thickness: trunk = sqrt(number of twigs)
  for (const b of branches) b.w = 1.1 + Math.sqrt(b.kids + 1) * 1.05;

  return { branches, leaves, fruits, bounds: { minX, maxX, minY } };
}

const LEAF_COLORS = [
  ["#2c4f26", "#3d6a33"],
  ["#36612d", "#4c7f3c"],
  ["#43733a", "#5d9248"],
  ["#55893f", "#73a855"],
  ["#6c9f4b", "#8dbb63"],
  ["#86b55a", "#a8cf7a"],
];

function makeLeafSprites(px: number): HTMLCanvasElement[] {
  return LEAF_COLORS.map(([dark, light]) => {
    const c = document.createElement("canvas");
    c.width = px * 2;
    c.height = px;
    const g = c.getContext("2d")!;
    const L = px * 2, W = px * 0.42;
    g.translate(0, px / 2);
    const grad = g.createLinearGradient(0, -W, 0, W);
    grad.addColorStop(0, light); grad.addColorStop(1, dark);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(L * 0.3, -W * 1.1, L * 0.75, -W * 0.9, L, 0);
    g.bezierCurveTo(L * 0.75, W * 0.9, L * 0.3, W * 1.1, 0, 0);
    g.fill();
    g.strokeStyle = "rgba(255,255,240,0.25)"; g.lineWidth = Math.max(1, px * 0.05);
    g.beginPath(); g.moveTo(L * 0.05, 0); g.lineTo(L * 0.85, 0); g.stroke();
    return c;
  });
}

const sm = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// draw tree at growth g into ctx sized (W,H) css px; the tree base sits at bottom centre
function drawTree(ctx: CanvasRenderingContext2D, tree: Tree, sprites: HTMLCanvasElement[], spritePx: number, g: number, W: number, H: number) {
  ctx.clearRect(0, 0, W, H);
  const { minX, maxX, minY } = tree.bounds;
  const treeW = maxX - minX + 60, treeH = -minY + 40;
  const fit = Math.min(W / treeW, H / treeH);
  // the whole tree also grows in size, like a sapling becoming a tree
  const grow = 0.38 + 0.62 * sm(Math.min(1, g / 0.85));
  const s = fit * grow;
  const oy = H - 6;

  ctx.save();
  ctx.translate(W / 2 - ((minX + maxX) / 2) * s, oy);
  ctx.scale(s, s);

  // soft ground shadow
  const gr = ctx.createRadialGradient(0, 0, 4, 0, 0, 120);
  gr.addColorStop(0, "rgba(60,70,50,0.22)"); gr.addColorStop(1, "rgba(60,70,50,0)");
  ctx.fillStyle = gr; ctx.save(); ctx.scale(1, 0.18); ctx.beginPath(); ctx.arc(0, 0, 120 * sm(g * 3), 0, Math.PI * 2); ctx.fill(); ctx.restore();

  // branches (tapered, bark coloured)
  for (const b of tree.branches) {
    if (g <= b.ts) continue;
    const frac = Math.min(1, (g - b.ts) / (b.te - b.ts));
    const age = sm((g - b.ts) / (1 - b.ts + 1e-6));
    const w0 = Math.max(0.6, b.w * (0.25 + 0.75 * age));
    const n = b.pts.length - 1, upto = frac * n;
    const pts: number[][] = [];
    for (let i = 0; i <= Math.floor(upto); i++) pts.push(b.pts[i]);
    if (upto % 1 > 0 && Math.floor(upto) < n) {
      const i = Math.floor(upto), r = upto - i, p = b.pts[i], q = b.pts[i + 1];
      pts.push([p[0] + (q[0] - p[0]) * r, p[1] + (q[1] - p[1]) * r]);
    }
    if (pts.length < 2) continue;
    const wEnd = w0 * 0.62;
    const L: number[][] = [], Rr: number[][] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const a = Math.atan2(q[1] - o[1], q[0] - o[0]) + Math.PI / 2;
      const w = (w0 + (wEnd - w0) * (i / (pts.length - 1))) / 2;
      L.push([p[0] + Math.cos(a) * w, p[1] + Math.sin(a) * w]);
      Rr.push([p[0] - Math.cos(a) * w, p[1] - Math.sin(a) * w]);
    }
    const young = b.depth >= MAXD - 1;
    ctx.fillStyle = young ? "#6b6a45" : b.depth <= 1 ? "#5a4332" : "#64503b";
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const p of L) ctx.lineTo(p[0], p[1]);
    for (let i = Rr.length - 1; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
    ctx.closePath();
    ctx.fill();
    if (w0 > 3) {
      // light from the upper left: a soft highlight on one side of the bark
      ctx.strokeStyle = "rgba(190,160,120,0.35)";
      ctx.lineWidth = w0 * 0.22;
      ctx.beginPath();
      ctx.moveTo((L[0][0] * 2 + pts[0][0]) / 3, (L[0][1] * 2 + pts[0][1]) / 3);
      for (let i = 1; i < pts.length; i++) ctx.lineTo((L[i][0] * 2 + pts[i][0]) / 3, (L[i][1] * 2 + pts[i][1]) / 3);
      ctx.stroke();
    }
  }

  // leaves grow from where they attach to the twig
  const k = spritePx;
  for (const l of tree.leaves) {
    const t = (g - l.ts) / 0.045;
    if (t <= 0) continue;
    const sc = sm(Math.min(1, t));
    const size = l.s * sc;
    const rot = l.a - (1 - sc) * 0.6;
    const c = Math.cos(rot), si = Math.sin(rot);
    const f = size / (k * 2);
    ctx.save();
    ctx.transform(c * f, si * f, -si * f, c * f, l.x, l.y);
    ctx.drawImage(sprites[l.shade], 0, -k / 2);
    ctx.restore();
  }

  // apples
  for (const a of tree.fruits) {
    const t = (g - a.ts) / 0.035;
    if (t <= 0) continue;
    const r = a.r * sm(Math.min(1, t));
    ctx.strokeStyle = "#5a4332"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x + 1, a.y + 4); ctx.stroke();
    const rg = ctx.createRadialGradient(a.x - r * 0.35, a.y + 4 + r - r * 0.4, r * 0.15, a.x, a.y + 4 + r, r);
    rg.addColorStop(0, "#f08a6e"); rg.addColorStop(0.45, "#c8473b"); rg.addColorStop(1, "#8e2c24");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(a.x, a.y + 4 + r, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}


const SEED = 12;
const SPRITE_PX = 32;
const SINK = 18;

export function ScrollTree() {
  const ref = useRef<HTMLCanvasElement>(null);
  // copacul apare doar pe pagina de acasă
  const isHome = usePathname() === "/";

  useEffect(() => {
    if (!isHome) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const small = window.matchMedia("(max-width: 720px)").matches;
    const tree = buildTree(SEED, small ? 0.3 : 0.45);
    const sprites = makeLeafSprites(SPRITE_PX);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let g = reduce ? 1 : 0.02;
    let drawn = -1;
    let frame = 0;

    const lastSection = () => document.querySelector("main > :last-child");

    const growth = () => {
      if (reduce) return 1;
      // termină de crescut chiar înainte să intre pe ecran ultima secțiune (banda verde)
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const last = lastSection();
      let end = last
        ? last.getBoundingClientRect().top + window.scrollY - window.innerHeight
        : max;
      if (end <= window.innerHeight * 0.5) end = max;
      const progress = end > 0 ? window.scrollY / end : 1;
      return 0.02 + 0.98 * Math.min(1, Math.max(0, progress));
    };

    // când banda verde de final intră pe ecran, copacul rămâne așezat pe marginea ei de sus
    // și urcă odată cu ea, în loc să intre sub ea
    let lift = -1;
    const place = () => {
      const last = lastSection();
      const top = last ? last.getBoundingClientRect().top : Infinity;
      // baza trunchiului intră puțin sub marginea benzii, ca să pară înrădăcinat
      const next = Math.max(0, Math.round(window.innerHeight - top - SINK));
      if (next !== lift) {
        lift = next;
        canvas.style.transform = next ? `translateY(${-next}px)` : "";
      }
    };

    const draw = () => {
      frame = 0;
      place();
      g = growth();
      if (Math.abs(g - drawn) < 0.0015) return;
      drawn = g;
      drawTree(ctx, tree, sprites, SPRITE_PX, g, w, h);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawn = -1;
      draw();
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isHome]);

  if (!isHome) return null;

  return <canvas aria-hidden="true" className="scroll-tree" ref={ref} />;
}
