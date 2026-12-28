"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Disable on touch / coarse-pointer devices.
    const mediaQuery = window.matchMedia("(pointer: fine)");
    if (!mediaQuery.matches) return;

    let visible = false;
    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const ringX = gsap.quickTo(ring, "x", {
      duration: 0.35,
      ease: "power3.out",
    });
    const ringY = gsap.quickTo(ring, "y", {
      duration: 0.35,
      ease: "power3.out",
    });

    const show = () => {
      if (visible) return;
      visible = true;
      gsap.to([dot, ring], { opacity: 1, duration: 0.25, ease: "power2.out" });
    };

    const hide = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.25, ease: "power2.out" });
    };

    const handleMove = (e: MouseEvent) => {
      show();
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
    };

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, [role='button']")) {
        gsap.to(ring, {
          scale: 1.65,
          borderColor: "rgba(255, 255, 255, 0.85)",
          backgroundColor: "rgba(255, 255, 255, 0.08)",
          duration: 0.3,
          ease: "power3.out",
        });
        gsap.to(dot, { scale: 0.5, duration: 0.25, ease: "power3.out" });
      }
    };

    const handleOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, [role='button']")) {
        gsap.to(ring, {
          scale: 1,
          borderColor: "rgba(255, 255, 255, 0.45)",
          backgroundColor: "rgba(255, 255, 255, 0)",
          duration: 0.3,
          ease: "power3.out",
        });
        gsap.to(dot, { scale: 1, duration: 0.25, ease: "power3.out" });
      }
    };

    document.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", hide);
    document.addEventListener("mouseover", handleOver, { passive: true });
    document.addEventListener("mouseout", handleOut, { passive: true });

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", hide);
      document.removeEventListener("mouseover", handleOver);
      document.removeEventListener("mouseout", handleOut);
      gsap.killTweensOf([dot, ring]);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-40 hidden md:block"
      aria-hidden="true"
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -mt-5 -ml-5 h-10 w-10 rounded-full border border-white/45 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -mt-[3px] -ml-[3px] h-1.5 w-1.5 rounded-full bg-white opacity-0 will-change-transform"
      />
    </div>
  );
}
