"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";

/* Pagina Despre ca un drum: o tulpină verde care crește pe măsură ce dai scroll,
   cu frunze care răsar pe ea și un mugur în vârf. La fiecare etapă apare o insignă
   din viața unui măr (sămânță, lăstar, plantă, puiet, floare, măr verde, măr roșu).
   Cardurile alternează stânga-dreapta; pozele stau pe partea liberă. */

export type RoadStep = {
  title: string;
  stage: string;
  paragraphs: string[];
  tags?: string[];
  now?: boolean;
  image?: { src: string; alt: string; width: number; height: number };
  cta?: { label: string; href: string };
};

const STAGE_ICONS = [
  // sămânță
  '<ellipse cx="0" cy="1" rx="5" ry="7.5" fill="#9a734f" transform="rotate(-18)"/><path d="M-1.5,-4 Q1,0 -1,5" fill="none" stroke="#c9a27c" stroke-width="1.4" stroke-linecap="round"/>',
  // lăstar
  '<path d="M0,9 L0,-1" stroke="#4f7a45" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-1 C-2,-8 -9,-9 -11,-5 C-8,-1 -3,-1 0,-1Z" fill="#7fb069"/><path d="M0,1 C2,-6 9,-7 11,-3 C8,1 3,1 0,1Z" fill="#5e9a50"/>',
  // plantă
  '<path d="M0,10 L0,-9" stroke="#4f7a45" stroke-width="2.2" stroke-linecap="round"/><path d="M0,-6 C-2,-12 -8,-13 -10,-9 C-7,-5 -3,-5 0,-6Z" fill="#7fb069"/><path d="M0,-3 C2,-9 8,-10 10,-6 C7,-2 3,-2 0,-3Z" fill="#5e9a50"/><path d="M0,3 C-2,-3 -9,-4 -11,0 C-8,4 -3,4 0,3Z" fill="#5e9a50"/><path d="M0,6 C2,0 9,-1 11,3 C8,7 3,7 0,6Z" fill="#7fb069"/>',
  // puiet
  '<path d="M0,11 L0,0" stroke="#6b4f3a" stroke-width="2.6" stroke-linecap="round"/><path d="M0,3 L-4,-1 M0,1 L4,-3" stroke="#6b4f3a" stroke-width="1.6" stroke-linecap="round"/><circle cx="0" cy="-5" r="7.5" fill="#5e9a50"/><circle cx="-4" cy="-3" r="4.5" fill="#7fb069"/><circle cx="4" cy="-7" r="4" fill="#8bbf6e"/>',
  // floare de măr
  '<g fill="#fff" stroke="#e9b7b0" stroke-width="1"><circle cx="0" cy="-6" r="4.6"/><circle cx="5.7" cy="-1.9" r="4.6"/><circle cx="3.5" cy="4.9" r="4.6"/><circle cx="-3.5" cy="4.9" r="4.6"/><circle cx="-5.7" cy="-1.9" r="4.6"/></g><circle r="2.6" fill="#e8c35a"/>',
  // măr verde
  '<path d="M0,-4 C-3,-7 -9,-6 -9,1 C-9,7 -4,10 0,8 C4,10 9,7 9,1 C9,-6 3,-7 0,-4Z" fill="#9cc36a"/><path d="M0,-4 C0,-7 1,-9 3,-10" fill="none" stroke="#5a4332" stroke-width="1.5" stroke-linecap="round"/><path d="M2,-8 C5,-11 9,-10 10,-8 C7,-5 4,-6 2,-8Z" fill="#5e9a50"/>',
  // măr roșu
  '<path d="M0,-5 C-3,-8 -10,-7 -10,1 C-10,8 -4,11 0,9 C4,11 10,8 10,1 C10,-7 3,-8 0,-5Z" fill="#c8473b"/><path d="M-5,-2 C-6,1 -5,4 -3,6" fill="none" stroke="#f08a6e" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M0,-5 C0,-8 1,-10 3,-12" fill="none" stroke="#5a4332" stroke-width="1.6" stroke-linecap="round"/><path d="M2,-9 C5,-13 10,-12 11,-9 C8,-6 4,-7 2,-9Z" fill="#6fa35b"/>',
];

function iconFor(i: number, total: number) {
  // ultima etapă e mereu mărul roșu; celelalte urmează pe rând
  if (i === total - 1) return STAGE_ICONS[STAGE_ICONS.length - 1];
  return STAGE_ICONS[Math.min(i, STAGE_ICONS.length - 2)];
}

// rădăcinile care cresc în ultimul card, din punctul în care intră tulpina (0,0)
const ROOTS: { d: string; w: number; delay: number }[] = [
  { d: "M0,0 C1,14 -2,28 1,46", w: 3, delay: 0 },
  { d: "M0,4 C-12,10 -34,12 -58,22 C-74,28 -92,30 -118,40", w: 2.4, delay: 0.12 },
  { d: "M0,6 C14,12 38,14 62,24 C80,31 100,34 128,42", w: 2.4, delay: 0.16 },
  { d: "M0,10 C-8,20 -18,30 -32,38 C-42,44 -50,50 -56,60", w: 2, delay: 0.24 },
  { d: "M0,12 C10,22 20,30 34,40 C44,47 50,52 58,62", w: 2, delay: 0.28 },
  { d: "M-58,22 C-62,32 -70,40 -76,52", w: 1.4, delay: 0.45 },
  { d: "M62,24 C68,34 72,42 82,50", w: 1.4, delay: 0.5 },
  { d: "M-118,40 C-140,44 -160,44 -186,52", w: 1.4, delay: 0.62 },
  { d: "M128,42 C150,46 172,46 196,56", w: 1.4, delay: 0.66 },
  { d: "M-30,15 C-34,22 -36,26 -42,30", w: 1.1, delay: 0.55 },
  { d: "M34,17 C38,24 42,28 48,31", w: 1.1, delay: 0.58 },
  { d: "M1,46 C-4,52 -6,56 -12,60", w: 1.1, delay: 0.5 },
  { d: "M1,46 C6,52 8,56 14,62", w: 1.1, delay: 0.52 },
  { d: "M-92,31 C-96,38 -100,42 -106,46", w: 1, delay: 0.7 },
  { d: "M100,34 C104,40 108,44 114,48", w: 1, delay: 0.74 },
];

// lăstarul de deasupra seminței (mereu vizibil) pornește puțin mai sus de listă,
// ca să încapă frunzele pe el
const UPPER_TOP = -14;
const BADGE_R = 19;

type Node = { x: number; y: number; side: "left" | "right" | "center"; edge: number };
type Geometry = {
  w: number;
  h: number;
  path: string;
  upper: string;
  nodes: Node[];
  startY: number;
  endY: number;
};
type Sprout = { x: number; y: number; angle: number; at: number };
type Leaf = { x: number; y: number; angle: number; fill: string };

function buildPath(points: { x: number; y: number }[]) {
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const dy = (b.y - a.y) / 2;
    d += ` C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`;
  }
  return d;
}

// cât poate urca un card lângă cel de pe partea opusă și cât spațiu
// rămâne minim între două carduri de pe aceeași parte
const MAX_PULL = 170;
const SAME_SIDE_GAP = 36;

/* Strânge zig-zag-ul: fiecare card marcat cu „road-item--pull” urcă lângă
   cardul de dinainte (de pe partea opusă), dar fără să intre peste cardul
   de deasupra lui de pe aceeași parte. Doar pe ecrane late; pe telefon
   cardurile stau unul sub altul. */
function layoutPulls(wrap: HTMLElement) {
  const list = wrap.querySelector<HTMLElement>(".road-list");
  if (!list) return;
  const items = Array.from(list.children) as HTMLElement[];
  items.forEach((el) => {
    el.style.marginTop = "";
  });
  if (!window.matchMedia("(min-width: 760px)").matches) return;
  const bottom = { left: -Infinity, right: -Infinity };
  for (const el of items) {
    const side = el.classList.contains("road-item--left")
      ? "left"
      : el.classList.contains("road-item--right")
        ? "right"
        : "center";
    if (side !== "center" && el.classList.contains("road-item--pull")) {
      const room = el.offsetTop - (bottom[side] + SAME_SIDE_GAP);
      const pull = Math.max(0, Math.min(MAX_PULL, room));
      if (pull > 0) el.style.marginTop = `${-pull}px`;
    }
    const end = el.offsetTop + el.offsetHeight;
    if (side === "center") {
      bottom.left = Math.max(bottom.left, end);
      bottom.right = Math.max(bottom.right, end);
    } else {
      bottom[side] = Math.max(bottom[side], end);
    }
  }
}

export function RoadTimeline({ steps }: { steps: RoadStep[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const progressRef = useRef<SVGPathElement>(null);
  const upperRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const [geo, setGeo] = useState<Geometry | null>(null);
  const [sprouts, setSprouts] = useState<Sprout[]>([]);
  const [upperLeaves, setUpperLeaves] = useState<Leaf[]>([]);
  const [active, setActive] = useState<boolean[]>(() => steps.map(() => false));

  // geometria: tulpina trece prin câte un nod în dreptul fiecărui card
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const measure = () => {
      layoutPulls(wrap);
      const box = wrap.getBoundingClientRect();
      const narrow = box.width < 760;
      const cx = narrow ? 18 : box.width / 2;
      const swing = narrow ? 5 : 16;
      // poziția din layout (offset*), nu cea de pe ecran: cardurile încă alunecă
      // la intrare, iar asta nu trebuie să mute tulpina sau rădăcinile
      const list = wrap.querySelector<HTMLElement>(".road-list");
      const lx = list?.offsetLeft ?? 0;
      const ly = list?.offsetTop ?? 0;
      const nodes: Node[] = cardRefs.current.map((card, i) => {
        const el = card!;
        const r = {
          top: box.top + ly + el.offsetTop,
          left: box.left + lx + el.offsetLeft,
          right: box.left + lx + el.offsetLeft + el.offsetWidth,
        };
        // ultima etapă: tulpina intră în card și se desface în rădăcini
        // (pe ecran lat cardul e centrat; pe telefon tulpina cotește spre mijlocul lui)
        if (steps[i].now && i === steps.length - 1) {
          const x = narrow ? lx + el.offsetLeft + el.offsetWidth / 2 : cx;
          return { x, y: r.top - box.top, side: "center", edge: x };
        }
        const side: "left" | "right" = narrow || i % 2 === 1 ? "right" : "left";
        return {
          x: cx + (i % 2 === 0 ? -swing : swing),
          y: r.top - box.top + 46,
          side,
          edge: side === "left" ? r.right - box.left : r.left - box.left,
        };
      });
      const last = nodes[nodes.length - 1];
      const endsInCard = last?.side === "center";
      // partea de deasupra seminței e deja crescută; de la sămânță în jos
      // tulpina crește doar când dai scroll
      const points: { x: number; y: number }[] = [...nodes];
      if (!endsInCard) points.push({ x: cx, y: box.height });
      // pe telefon tulpina coboară drept pe stânga și cotește abia deasupra
      // ultimului card, ca să nu treacă peste cardul sau poza de dinainte
      if (endsInCard && narrow) points.splice(points.length - 1, 0, { x: cx, y: last.y - 64 });
      const startY = points[0]?.y ?? 0;
      const endY = points[points.length - 1]?.y ?? box.height;
      const upper = nodes[0] ? buildPath([{ x: cx, y: UPPER_TOP }, nodes[0]]) : "";
      setGeo({
        w: box.width,
        h: box.height,
        path: buildPath(points),
        upper,
        nodes,
        startY,
        endY,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [steps]);

  // frunzele de pe tulpină, la distanțe egale, alternând stânga-dreapta
  useEffect(() => {
    const line = progressRef.current;
    if (!line || !geo) return;
    const len = line.getTotalLength();
    const out: Sprout[] = [];
    let side = 1;
    for (let at = 70; at < len - 30; at += 78) {
      const p = line.getPointAtLength(at);
      if (geo.nodes.some((n) => Math.abs(n.y - p.y) < 46)) continue;
      if (p.y > geo.endY - 40) continue;
      const q = line.getPointAtLength(Math.min(len, at + 2));
      const tangent = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      out.push({ x: p.x, y: p.y, angle: tangent + side * 62 - 180, at });
      side = -side;
    }
    setSprouts(out);

    // frunzele lăstarului: o pereche în vârf și una pe mijloc, toate prinse de tulpină
    const up = upperRef.current;
    if (!up) {
      setUpperLeaves([]);
      return;
    }
    const upLen = up.getTotalLength();
    const visible = Math.max(0, upLen - BADGE_R - 4);
    const angleAt = (at: number) => {
      const a = up.getPointAtLength(at);
      const b = up.getPointAtLength(Math.min(upLen, at + 2));
      return { a, tangent: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
    };
    const tip = angleAt(1.5);
    const mid = angleAt(visible * 0.58);
    setUpperLeaves([
      { x: tip.a.x, y: tip.a.y, angle: tip.tangent - 180 + 48, fill: "#6fa35b" },
      { x: tip.a.x, y: tip.a.y, angle: tip.tangent - 180 - 48, fill: "#8bbf6e" },
      { x: mid.a.x, y: mid.a.y, angle: mid.tangent - 62 - 180, fill: "#4f8a45" },
    ]);
  }, [geo]);

  // progres la scroll: tulpina, mugurul din vârf, frunzele și insignele atinse
  useEffect(() => {
    const wrap = wrapRef.current;
    const line = progressRef.current;
    const head = headRef.current;
    if (!wrap || !line || !head || !geo) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const len = line.getTotalLength();
    line.style.strokeDasharray = `${len}`;
    let frame = 0;

    const update = () => {
      frame = 0;
      const box = wrap.getBoundingClientRect();
      // linia care „trage” tulpina: la 62% din ecran, dar niciodată sub sămânță
      // când pagina e sus, ca tulpina să pornească de la zero
      const seedTop = box.top + window.scrollY + geo.startY;
      const trigger = Math.min(window.innerHeight * 0.62, seedTop);
      const p = reduce
        ? 1
        : Math.min(
            1,
            Math.max(0, (trigger - box.top - geo.startY) / (geo.endY - geo.startY)),
          );
      line.style.strokeDashoffset = `${len * (1 - p)}`;
      const pt = line.getPointAtLength(len * p);
      head.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
      head.style.opacity = p > 0.002 && p < 0.999 ? "1" : "0";
      wrap.querySelectorAll<SVGGElement>(".road-sprout").forEach((leaf) => {
        leaf.classList.toggle("is-on", Number(leaf.dataset.at) <= len * p);
      });
      const reached = geo.nodes.map((n) => pt.y >= n.y - 2);
      setActive((prev) =>
        prev.length === reached.length && prev.every((v, i) => v === reached[i])
          ? prev
          : reached,
      );
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [geo, sprouts]);

  // cardurile și pozele intră din lateral când ajung pe ecran
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-seen");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    wrap.querySelectorAll("[data-road-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="road" ref={wrapRef}>
      {geo ? (
        <svg
          aria-hidden="true"
          className="road-svg"
          height={geo.h}
          viewBox={`0 0 ${geo.w} ${geo.h}`}
          width={geo.w}
        >
          <path className="road-line-base" d={geo.path} />
          {geo.upper ? (
            <path className="road-line-progress" d={geo.upper} ref={upperRef} />
          ) : null}
          {upperLeaves.map((leaf, k) => (
            <g key={k} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}>
              <path
                className="road-sprout-leaf road-sprout-leaf--static"
                d="M0,0 C5,-6 14,-6 19,0 C14,6 5,6 0,0Z"
                style={{ fill: leaf.fill }}
              />
            </g>
          ))}
          <path className="road-line-progress" d={geo.path} ref={progressRef} />
          {sprouts.map((leaf) => (
            <g
              className="road-sprout"
              data-at={leaf.at}
              key={leaf.at}
              transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}
            >
              <path className="road-sprout-leaf" d="M0,0 C5,-6 14,-6 19,0 C14,6 5,6 0,0Z" />
            </g>
          ))}
          {geo.nodes.map((n, i) => {
            const toward = n.side === "left" ? -1 : 1;
            const start = n.x + toward * 22;
            return (
              <g className={`road-node ${active[i] ? "is-active" : ""}`} key={i}>
                {n.side === "center" ? null : (
                  <>
                    <path
                      className="road-connector"
                      d={`M${start},${n.y} L${n.edge - toward * 2},${n.y}`}
                      pathLength={1}
                    />
                    <circle
                      className="road-connector-dot"
                      cx={n.edge - toward * 2}
                      cy={n.y}
                      r={3.5}
                    />
                  </>
                )}
                {n.side === "center" ? (
                  <g
                    className="road-roots"
                    // pe telefon cardul e mai îngust, așa că rădăcinile sunt mai mici
                    transform={`translate(${n.x} ${n.y})${geo.w < 760 ? " scale(0.68)" : ""}`}
                  >
                    {ROOTS.map((root) => (
                      <path
                        d={root.d}
                        key={root.d}
                        pathLength={1}
                        strokeWidth={root.w}
                        style={{ transitionDelay: `${root.delay}s` }}
                      />
                    ))}
                  </g>
                ) : (
                  <g transform={`translate(${n.x} ${n.y})`}>
                    <circle className="road-badge-ring" r={19} />
                    <g
                      className="road-badge-icon"
                      dangerouslySetInnerHTML={{ __html: iconFor(i, geo.nodes.length) }}
                    />
                  </g>
                )}
              </g>
            );
          })}
          <g className="road-head" ref={headRef}>
            <path className="road-bud-leaf" d="M0,0 C-3,-7 -11,-8 -13,-3 C-9,1 -4,1 0,0Z" />
            <path className="road-bud-leaf road-bud-leaf--b" d="M0,0 C3,-7 11,-8 13,-3 C9,1 4,1 0,0Z" />
            <circle className="road-bud" r={5} />
          </g>
        </svg>
      ) : null}

      <ol className="road-list">
        {steps.map((step, i) => {
          const centered = Boolean(step.now) && i === steps.length - 1;
          const side = centered ? "center" : i % 2 === 0 ? "left" : "right";
          const other = side === "left" ? "right" : "left";
          const row = { "--row": i + 1 } as CSSProperties;
          // cardul urcă lângă cel de dinainte (pe cealaltă parte), dacă acolo
          // nu stă poza pasului anterior
          const pull = i > 0 && !centered && !steps[i - 1].image;
          return [
            <li
              className={`road-item road-item--${side} ${pull ? "road-item--pull" : ""}`.trim()}
              key={step.title}
              style={row}
            >
              <article
                className={`road-card ${step.now ? "road-card--now" : ""}`.trim()}
                data-road-reveal=""
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
              >
                <p className="road-card-stage">{step.stage}</p>
                <h2 className="road-card-title">{step.title}</h2>
                <div className="road-card-text">
                  {step.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {step.tags?.length ? (
                  <ul aria-label="Pe scurt" className="road-tags">
                    {step.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                ) : null}
                {step.cta ? (
                  <Link className="button button-primary road-cta" href={step.cta.href}>
                    {step.cta.label}
                  </Link>
                ) : null}
              </article>
            </li>,
            // pe partea liberă stă doar poza, dacă pasul are una
            centered || !step.image ? null : (
            <li
              className={`road-aside-item road-item--${other}`}
              key={`${step.title}-aside`}
              style={row}
            >
              <div className="photo-hover road-photo" data-road-reveal="">
                <Image
                  alt={step.image.alt}
                  height={step.image.height}
                  sizes="(max-width: 759px) 90vw, 400px"
                  src={step.image.src}
                  width={step.image.width}
                />
              </div>
            </li>
            ),
          ];
        })}
      </ol>
    </div>
  );
}
