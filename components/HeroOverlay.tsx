"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const NAV_ITEMS = [
  { label: "Overview", href: "#overview", mobile: false },
  { label: "Dining", href: "#dining", mobile: false },
  { label: "Amenities", href: "#amenities", mobile: false },
  { label: "Visit", href: "#visit", mobile: true },
] as const;

export default function HeroOverlay() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Fixed Minimal Navbar: transparent at top, sleek glass blur on scroll */}
      <header
        className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between px-7 py-5 transition-all duration-500 sm:px-10 sm:py-6 ${
          scrolled
            ? "border-b border-white/10 bg-black/35 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <Link
          href="/"
          className="flex items-center gap-3 text-white/95 transition-opacity duration-300 hover:opacity-80"
          aria-label="The Golden King Palace Home"
        >
          <svg
            viewBox="0 0 28 28"
            className="h-6 w-6 text-white/90"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
            aria-hidden="true"
          >
            <path d="M14 2L26 14L14 26L2 14L14 2Z" />
            <path d="M14 7L21 14L14 21L7 14L14 7Z" />
            <circle cx="14" cy="14" r="1.25" fill="currentColor" stroke="none" />
          </svg>
          <span className="font-serif text-[12px] tracking-[0.22em] uppercase sm:text-sm sm:tracking-[0.26em]">
            The Golden King Palace
          </span>
        </Link>

        <nav
          className="flex items-center gap-5 sm:gap-8"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={`${
                item.mobile ? "inline-block" : "hidden md:inline-block"
              } text-[10px] font-medium tracking-[0.22em] text-white/80 uppercase transition-colors duration-300 hover:text-white sm:text-[11px]`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {/* Initial Hero Edge Vignettes & Animated Scroll Indicator */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-screen w-full"
        aria-hidden="true"
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/45 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/45 to-transparent" />

        <div
          className={`pointer-events-none absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 transition-opacity duration-500 sm:bottom-10 ${
            scrolled ? "opacity-0" : "opacity-100"
          }`}
        >
          <span className="text-[10px] font-light tracking-[0.3em] text-white/75 uppercase">
            Scroll
          </span>
          <div className="relative h-10 w-px overflow-hidden bg-white/25">
            <div className="animate-scroll-line absolute inset-x-0 top-0 h-5 w-full bg-white" />
          </div>
        </div>
      </div>
    </>
  );
}
