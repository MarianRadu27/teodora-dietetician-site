"use client";

import { type ReactNode, useEffect, useRef } from "react";

/* Mișcarea benzii de servicii: derulează singură de la dreapta la stânga,
   se oprește cât ții mouse-ul pe ea și o poți trage cu mouse-ul (ții click)
   sau cu degetul ca să derulezi tu mai repede. Când o lași, mai alunecă puțin
   și apoi își reia mersul. Un click simplu pe butoane funcționează normal. */

const DRAG_THRESHOLD = 5;

export function MarqueeMotion({ children, label }: { children: ReactNode; label: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // pornim de unde a ajuns animația CSS, ca banda să nu sară la încărcare
    let offset = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41 || 0;
    root.classList.add("is-js");

    let half = track.scrollWidth / 2;
    let hovering = false;
    let focused = false;
    let visible = true;
    let velocity = 0;
    let frame = 0;
    let last = 0;

    let pointerId: number | null = null;
    let dragging = false;
    let startX = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let suppressClick = false;

    const baseSpeed = () => half / (window.innerWidth <= 720 ? 42 : 55);

    const wrap = () => {
      if (half <= 0) return;
      offset %= half;
      if (offset > 0) offset -= half;
    };

    const tick = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      if (!dragging) {
        if (Math.abs(velocity) > 8) {
          offset += velocity * dt;
          velocity *= Math.pow(0.04, dt);
        } else {
          velocity = 0;
          if (!hovering && !focused) offset -= baseSpeed() * dt;
        }
      }
      wrap();
      track.style.transform = `translate3d(${offset}px, 0, 0)`;
      frame = visible ? window.requestAnimationFrame(tick) : 0;
    };

    const start = () => {
      if (!frame) {
        last = 0;
        frame = window.requestAnimationFrame(tick);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      pointerId = event.pointerId;
      dragging = false;
      suppressClick = false;
      startX = event.clientX;
      lastX = event.clientX;
      lastMoveTime = performance.now();
      velocity = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      if (!dragging) {
        if (Math.abs(event.clientX - startX) < DRAG_THRESHOLD) return;
        // abia după câțiva pixeli devine „tragere”, ca un click simplu să rămână click
        dragging = true;
        suppressClick = true;
        root.classList.add("is-dragging");
        try {
          root.setPointerCapture(event.pointerId);
        } catch {
          // fără captură merge oricum, doar că se oprește dacă ieși din bandă
        }
      }
      const now = performance.now();
      const dx = event.clientX - lastX;
      const elapsed = Math.max(1, now - lastMoveTime);
      offset += dx;
      velocity = 0.75 * ((dx / elapsed) * 1000) + 0.25 * velocity;
      lastX = event.clientX;
      lastMoveTime = now;
    };

    const endDrag = (event: PointerEvent) => {
      if (pointerId !== event.pointerId) return;
      pointerId = null;
      if (!dragging) return;
      dragging = false;
      root.classList.remove("is-dragging");
      if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
      // dacă ai ținut pe loc înainte să dai drumul, nu mai alunecă
      if (performance.now() - lastMoveTime > 90) velocity = 0;
      velocity = Math.max(-4000, Math.min(4000, velocity));
    };

    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") hovering = true;
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === "mouse") hovering = false;
    };
    const onFocusIn = () => {
      focused = true;
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!root.contains(event.relatedTarget as Node | null)) focused = false;
    };
    const onDragStart = (event: DragEvent) => event.preventDefault();

    const ro = new ResizeObserver(() => {
      half = track.scrollWidth / 2;
    });
    ro.observe(track);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    io.observe(root);

    root.addEventListener("pointerdown", onPointerDown);
    root.addEventListener("pointermove", onPointerMove);
    root.addEventListener("pointerup", endDrag);
    root.addEventListener("pointercancel", endDrag);
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    root.addEventListener("click", onClickCapture, true);
    root.addEventListener("dragstart", onDragStart);
    start();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", endDrag);
      root.removeEventListener("pointercancel", endDrag);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("click", onClickCapture, true);
      root.removeEventListener("dragstart", onDragStart);
      root.classList.remove("is-js", "is-dragging");
      track.style.transform = "";
    };
  }, []);

  return (
    <div aria-label={label} className="services-marquee" ref={rootRef} role="region">
      <div className="services-marquee-track" ref={trackRef}>
        {children}
      </div>
    </div>
  );
}
