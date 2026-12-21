"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";

/* Tulpina verde din stânga pașilor colaborării. Crește pe măsură ce dai scroll,
   de la insigna primului pas până la ultimul; pe drum răsar frunze, iar insignele
   se „aprind” când tulpina ajunge la ele. Conținutul pașilor vine din server. */

const LEAVES = [0.12, 0.27, 0.4, 0.6, 0.74, 0.88];

export function JourneyStem({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let top = 0;
    let height = 0;
    let frame = 0;

    const centerOf = (el: HTMLElement, rootTop: number) => {
      const box = el.getBoundingClientRect();
      return box.top - rootTop + box.height / 2;
    };

    const update = () => {
      frame = 0;
      const box = root.getBoundingClientRect();
      const reachedY = window.innerHeight * 0.6 - box.top;
      const p = reduce || height <= 0 ? 1 : Math.min(1, Math.max(0, (reachedY - top) / height));
      root.style.setProperty("--stem-p", p.toFixed(4));
      root.querySelectorAll<HTMLElement>("[data-journey-step]").forEach((step) => {
        const badge = step.querySelector<HTMLElement>(".journey-badge");
        if (!badge) return;
        step.classList.toggle("is-reached", reduce || centerOf(badge, box.top) <= reachedY + 1);
      });
      root.querySelectorAll<HTMLElement>(".journey-leaf").forEach((leaf) => {
        leaf.classList.toggle("is-on", Number(leaf.dataset.f) <= p);
      });
    };

    const measure = () => {
      const box = root.getBoundingClientRect();
      const badges = root.querySelectorAll<HTMLElement>(".journey-badge");
      if (badges.length < 2) return;
      top = centerOf(badges[0], box.top);
      height = centerOf(badges[badges.length - 1], box.top) - top;
      root.style.setProperty("--stem-top", `${top}px`);
      root.style.setProperty("--stem-height", `${height}px`);
      update();
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="journey" ref={rootRef}>
      <div aria-hidden="true" className="journey-stem">
        <span className="journey-stem-fill" />
        {LEAVES.map((f, i) => (
          <span
            className="journey-leaf"
            data-f={f}
            key={f}
            style={{ "--f": f, "--side": i % 2 === 0 ? -1 : 1 } as CSSProperties}
          />
        ))}
      </div>
      {children}
    </div>
  );
}
