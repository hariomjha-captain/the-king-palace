"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  INTERIOR_CHAPTERS,
  type InteriorChapter,
} from "@/components/InteriorOverlays";
import { useLenisInstance } from "@/components/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export interface ProgressNavProps {
  totalFrames?: number;
  scrollDistance?: number;
  chapters?: InteriorChapter[];
}

export default function ProgressNav({
  totalFrames = 384,
  scrollDistance,
  chapters = INTERIOR_CHAPTERS,
}: ProgressNavProps) {
  const lenisRef = useLenisInstance();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const resolvedScrollDistance = scrollDistance ?? totalFrames * 12;

  useEffect(() => {
    const maxFrame = Math.max(1, totalFrames - 1);

    const trigger = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: `+=${resolvedScrollDistance}`,
      onUpdate: (self) => {
        setProgress(self.progress);
        const currentFrame = Math.floor(self.progress * maxFrame);

        let matched: string | null = null;
        for (const chapter of chapters) {
          if (
            currentFrame >= chapter.startFrame &&
            currentFrame <= chapter.endFrame
          ) {
            matched = chapter.id;
            break;
          }
        }
        setActiveId((prev) => (prev === matched ? prev : matched));
      },
    });

    return () => {
      trigger.kill();
    };
  }, [totalFrames, resolvedScrollDistance, chapters]);

  const handleJump = (chapter: InteriorChapter) => {
    const maxFrame = Math.max(1, totalFrames - 1);
    const midpointFrame = (chapter.startFrame + chapter.endFrame) / 2;
    const targetProgress = Math.max(0, Math.min(1, midpointFrame / maxFrame));
    const targetScrollY = targetProgress * resolvedScrollDistance;

    const lenis = lenisRef?.current;
    if (lenis) {
      lenis.scrollTo(targetScrollY, {
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    } else {
      window.scrollTo({ top: targetScrollY, behavior: "smooth" });
    }
  };

  return (
    <aside
      className={`fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-end gap-4 transition-opacity duration-500 sm:right-6 md:flex lg:right-8 ${
        progress >= 0.995 ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-label="Room progress navigation"
    >
      {/* Vertical track showing overall scroll progress */}
      <div className="relative flex flex-col items-end gap-3.5 py-1">
        <div
          className="pointer-events-none absolute top-0 right-[5px] h-full w-px bg-white/15"
          aria-hidden="true"
        >
          <div
            className="w-full origin-top bg-white/75 transition-transform duration-150 ease-out"
            style={{
              height: "100%",
              transform: `scaleY(${Math.max(0, Math.min(1, progress))})`,
            }}
          />
        </div>

        {chapters.map((chapter) => {
          const isActive = activeId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => handleJump(chapter)}
              className="group relative flex items-center gap-3 py-1 focus:outline-none"
              aria-label={`Jump to ${chapter.title}`}
              aria-current={isActive ? "step" : undefined}
            >
              <span
                className={`text-[10px] tracking-[0.2em] uppercase transition-all duration-300 ${
                  isActive
                    ? "translate-x-0 text-white opacity-100"
                    : "translate-x-2 text-white/60 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                }`}
              >
                {chapter.title}
              </span>
              <span
                className={`relative z-10 block rounded-full transition-all duration-300 ${
                  isActive
                    ? "h-2.5 w-2.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.75)]"
                    : "h-1.5 w-1.5 bg-white/40 group-hover:h-2 group-hover:w-2 group-hover:bg-white/80"
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
