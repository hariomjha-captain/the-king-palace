"use client";

import { useEffect, useRef } from "react";
import Lenis, { type LenisOptions } from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_LENIS_OPTIONS: LenisOptions = {
  autoRaf: false,
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  orientation: "vertical",
  gestureOrientation: "vertical",
  smoothWheel: true,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.5,
  syncTouch: false,
};

/**
 * Initializes Lenis smooth scrolling and synchronizes it with GSAP's ticker
 * and ScrollTrigger. Cleans up listeners, ticker callbacks, and the Lenis
 * instance automatically on unmount.
 */
export function useLenis(options?: LenisOptions) {
  const lenisRef = useRef<Lenis | null>(null);
  const optionsRef = useRef<LenisOptions | undefined>(options);

  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    const lenis = new Lenis({
      ...DEFAULT_LENIS_OPTIONS,
      ...optionsRef.current,
    });

    lenisRef.current = lenis;

    // Keep ScrollTrigger in sync with every Lenis scroll update.
    const handleScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleScroll);

    // Drive Lenis from GSAP's ticker (GSAP supplies time in seconds; Lenis expects ms).
    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Recalculate trigger positions once Lenis is attached.
    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.off("scroll", handleScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return lenisRef;
}
