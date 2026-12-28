"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface InteriorChapter {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  startFrame: number;
  endFrame: number;
  position: "left" | "right" | "bottom";
}

export const INTERIOR_CHAPTERS: InteriorChapter[] = [
  {
    id: "entrance",
    index: "01",
    title: "Entrance",
    subtitle: "Grand Arrival",
    description:
      "Travertine thresholds and double-height volume frame the first moment inside.",
    startFrame: 14,
    endFrame: 62,
    position: "left",
  },
  {
    id: "living-room",
    index: "02",
    title: "Living Room",
    subtitle: "Light & Proportion",
    description:
      "Expansive glazing opens the hearth lounge seamlessly toward the horizon.",
    startFrame: 76,
    endFrame: 126,
    position: "right",
  },
  {
    id: "kitchen",
    index: "03",
    title: "Kitchen",
    subtitle: "Sculpted Utility",
    description:
      "Monolithic stone counters paired with concealed joinery and warm oak tones.",
    startFrame: 140,
    endFrame: 192,
    position: "left",
  },
  {
    id: "bedroom",
    index: "04",
    title: "Bedroom",
    subtitle: "Private Sanctuary",
    description:
      "Soft acoustic textures and calm daylight lines curated for deep rest.",
    startFrame: 206,
    endFrame: 258,
    position: "right",
  },
  {
    id: "bathroom",
    index: "05",
    title: "Bathroom",
    subtitle: "Still Water Retreat",
    description:
      "Carved soaking vessel, diffused skylight, and serene natural stone finishes.",
    startFrame: 272,
    endFrame: 320,
    position: "left",
  },
  {
    id: "garden",
    index: "06",
    title: "Garden",
    subtitle: "Landscape Harmony",
    description:
      "Reflective terraces and layered foliage extend the villa into open sky.",
    startFrame: 334,
    endFrame: 378,
    position: "bottom",
  },
];

const POSITION_CLASSES: Record<InteriorChapter["position"], string> = {
  left: "left-6 bottom-10 sm:left-10 sm:bottom-14 lg:left-14",
  right: "right-6 bottom-10 sm:right-10 sm:bottom-14 lg:right-14",
  bottom: "bottom-8 left-1/2 -translate-x-1/2 sm:bottom-12",
};

export interface InteriorOverlaysProps {
  /** Total number of frames in the scroll sequence. Defaults to 384. */
  totalFrames?: number;
  /** Scroll distance in pixels matching FrameSequenceCanvas. Defaults to totalFrames * 12. */
  scrollDistance?: number;
  /** Optional custom chapters with frame ranges. */
  chapters?: InteriorChapter[];
}

export default function InteriorOverlays({
  totalFrames = 384,
  scrollDistance,
  chapters = INTERIOR_CHAPTERS,
}: InteriorOverlaysProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const parallaxRefs = useRef<(HTMLElement | null)[]>([]);

  const resolvedScrollDistance = scrollDistance ?? totalFrames * 12;

  // Subtle mouse parallax on the inner glassmorphism cards (desktop only).
  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");
    if (!mediaQuery.matches) return;

    const setters = parallaxRefs.current
      .filter((el): el is HTMLElement => el !== null)
      .map((el) => ({
        x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
      }));

    const handleMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      const offsetX = nx * 16;
      const offsetY = ny * 10;

      for (let i = 0; i < setters.length; i++) {
        setters[i].x(offsetX);
        setters[i].y(offsetY);
      }
    };

    const handleLeave = () => {
      for (let i = 0; i < setters.length; i++) {
        setters[i].x(0);
        setters[i].y(0);
      }
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [chapters]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const maxFrame = Math.max(1, totalFrames - 1);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container.parentElement ?? document.body,
          start: "top top",
          end: `+=${resolvedScrollDistance}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Keep timeline duration fixed at 1.0 so frame/maxFrame maps 1:1 to ScrollTrigger progress.
      tl.to({}, { duration: 1 }, 0);

      chapters.forEach((chapter, i) => {
        const card = cardRefs.current[i];
        if (!card) return;

        const start = Math.max(0, Math.min(1, chapter.startFrame / maxFrame));
        const end = Math.max(start, Math.min(1, chapter.endFrame / maxFrame));
        const span = end - start;
        if (span <= 0) return;

        const fadeDuration = Math.min(0.032, span * 0.28);

        gsap.set(card, {
          opacity: 0,
          y: 26,
          filter: "blur(10px)",
          willChange: "opacity, transform, filter",
        });

        tl.to(
          card,
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: fadeDuration,
            ease: "power3.out",
          },
          start
        );

        tl.to(
          card,
          {
            opacity: 0,
            y: -16,
            filter: "blur(8px)",
            duration: fadeDuration,
            ease: "power2.in",
          },
          end - fadeDuration
        );
      });
    }, container);

    return () => {
      ctx.revert();
    };
  }, [totalFrames, resolvedScrollDistance, chapters]);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-label="Interior tour chapters"
    >
      {chapters.map((chapter, i) => (
        <div
          key={chapter.id}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className={`absolute w-[calc(100vw-3rem)] max-w-xs opacity-0 sm:max-w-sm ${POSITION_CLASSES[chapter.position]}`}
        >
          <article
            ref={(el) => {
              parallaxRefs.current[i] = el;
            }}
            className="rounded-2xl border border-white/15 bg-black/30 px-6 py-5 text-white shadow-[0_8px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl will-change-transform"
          >
            <div className="mb-2.5 flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.25em] text-white/60 tabular-nums">
                {chapter.index}
              </span>
              <span className="h-px w-6 bg-white/25" aria-hidden="true" />
              <span className="text-[10px] font-medium tracking-[0.22em] text-white/70 uppercase">
                {chapter.subtitle}
              </span>
            </div>
            <h2 className="font-serif text-2xl font-light tracking-[0.04em] text-white/95 sm:text-[1.7rem]">
              {chapter.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed font-light text-white/75 sm:text-[13px]">
              {chapter.description}
            </p>
          </article>
        </div>
      ))}
    </div>
  );
}
