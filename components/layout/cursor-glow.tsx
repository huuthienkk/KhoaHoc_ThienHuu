"use client";

import { useEffect, useRef } from "react";

export function CursorGlow() {
  const auraRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let mouseX = -200;
    let mouseY = -200;
    let auraX = -200;
    let auraY = -200;
    let visible = false;
    let hoveringInteractive = false;
    let rafId = 0;

    function startLoop() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function onMove(event: MouseEvent) {
      mouseX = event.clientX;
      mouseY = event.clientY;
      visible = true;

      const target = event.target as HTMLElement | null;
      hoveringInteractive = Boolean(target?.closest("a, button, input, textarea, select, [role='button']"));
      startLoop();
    }

    function onLeave() {
      visible = false;
      startLoop();
    }

    function tick() {
      rafId = 0;
      auraX += (mouseX - auraX) * 0.14;
      auraY += (mouseY - auraY) * 0.14;

      if (auraRef.current) {
        auraRef.current.style.opacity = visible ? "1" : "0";
        auraRef.current.style.transform = `translate3d(${auraX - 18}px, ${auraY - 18}px, 0) scale(${hoveringInteractive ? 1.55 : 1})`;
      }

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? "1" : "0";
        dotRef.current.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0) scale(${hoveringInteractive ? 0.5 : 1})`;
      }

      if (visible && (Math.abs(mouseX - auraX) > 0.25 || Math.abs(mouseY - auraY) > 0.25)) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <>
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-9 w-9 rounded-full border border-[#d97757]/55 bg-[#d97757]/12 opacity-0 transition-[opacity,background-color] duration-200"
        style={{ willChange: "transform" }}
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-1.5 w-1.5 rounded-full bg-[#d97757] opacity-0 transition-opacity duration-200"
        style={{ willChange: "transform" }}
      />
    </>
  );
}
