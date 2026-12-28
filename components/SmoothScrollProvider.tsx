"use client";

import {
  createContext,
  useContext,
  type ReactNode,
  type RefObject,
} from "react";
import type Lenis from "lenis";
import type { LenisOptions } from "lenis";
import "lenis/dist/lenis.css";
import { useLenis } from "@/hooks/useLenis";

const LenisContext = createContext<RefObject<Lenis | null> | null>(null);

export function useLenisInstance() {
  return useContext(LenisContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
  options?: LenisOptions;
}

export default function SmoothScrollProvider({
  children,
  options,
}: SmoothScrollProviderProps) {
  const lenisRef = useLenis(options);

  return (
    <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>
  );
}
