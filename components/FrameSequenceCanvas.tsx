"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface FrameSequenceCanvasProps {
  /** Total number of frames in the sequence. Defaults to 384. */
  totalFrames?: number;
  /** Number of initial frames to preload before hiding the loader. Defaults to 150. */
  preloadCount?: number;
  /** Base public URL path where frames live. Defaults to "/frames". */
  basePath?: string;
  /** Filename prefix before the zero-padded index. Defaults to "frame_". */
  filePrefix?: string;
  /** File extension including the leading dot. Defaults to ".jpg". */
  fileExtension?: string;
  /** Zero-padding width for frame numbers. Defaults to 4 (e.g. 0001). */
  padLength?: number;
  /** First numeric index in filenames. Defaults to 1 (frame_0001.jpg). */
  startIndex?: number;
  /** Scroll distance in pixels mapped across the full image sequence. */
  scrollDistance?: number;
  /** Optional class name for the pinned section. */
  className?: string;
  /** Called once the initial preloadCount frames have finished loading. */
  onReady?: () => void;
  /** Called as remaining frames load in the background. */
  onBackgroundProgress?: (loaded: number, total: number) => void;
}

function formatFrameUrl(
  sequenceIndex: number,
  basePath: string,
  filePrefix: string,
  padLength: number,
  fileExtension: string,
  startIndex: number
): string {
  const num = String(sequenceIndex + startIndex).padStart(padLength, "0");
  return `${basePath}/${filePrefix}${num}${fileExtension}`;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = width / height;

  let drawWidth = width;
  let drawHeight = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > canvasRatio) {
    drawHeight = height;
    drawWidth = height * imgRatio;
    offsetX = (width - drawWidth) / 2;
  } else {
    drawWidth = width;
    drawHeight = width / imgRatio;
    offsetY = (height - drawHeight) / 2;
  }

  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

async function runWithConcurrency(
  indices: number[],
  concurrency: number,
  worker: (index: number) => Promise<void>,
  isCancelled: () => boolean
) {
  let cursor = 0;

  const runners = Array.from(
    { length: Math.min(concurrency, indices.length) },
    async () => {
      while (cursor < indices.length && !isCancelled()) {
        const nextIndex = indices[cursor++];
        await worker(nextIndex);
      }
    }
  );

  await Promise.all(runners);
}

export default function FrameSequenceCanvas({
  totalFrames = 384,
  preloadCount = 150,
  basePath = "/frames",
  filePrefix = "frame_",
  fileExtension = ".jpg",
  padLength = 4,
  startIndex = 1,
  scrollDistance,
  className = "",
  onReady,
  onBackgroundProgress,
}: FrameSequenceCanvasProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const currentFrameRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const rafIdRef = useRef<number | null>(null);
  const onReadyRef = useRef(onReady);
  const onBackgroundProgressRef = useRef(onBackgroundProgress);

  const [loadPercent, setLoadPercent] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [hideLoader, setHideLoader] = useState(false);

  const resolvedScrollDistance = scrollDistance ?? totalFrames * 12;

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    onBackgroundProgressRef.current = onBackgroundProgress;
  }, [onBackgroundProgress]);

  const drawFrame = useCallback((requestedIndex: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frames = framesRef.current;
    if (frames.length === 0) return;

    const clamped = Math.max(0, Math.min(requestedIndex, frames.length - 1));
    let resolvedIndex = clamped;
    let img = frames[clamped];

    // If the target frame is still downloading in the background,
    // fall back to the nearest cached frame without changing currentFrameRef.
    if (!img) {
      for (let offset = 1; offset < frames.length; offset++) {
        if (clamped - offset >= 0 && frames[clamped - offset]) {
          resolvedIndex = clamped - offset;
          img = frames[resolvedIndex];
          break;
        }
        if (clamped + offset < frames.length && frames[clamped + offset]) {
          resolvedIndex = clamped + offset;
          img = frames[resolvedIndex];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;
    if (!force && resolvedIndex === lastDrawnFrameRef.current) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawCover(ctx, img, width, height);
    ctx.restore();

    lastDrawnFrameRef.current = resolvedIndex;
  }, []);

  // Schedule a single draw on the next paint after a scroll update.
  // Never loops and never advances frames.
  const scheduleDraw = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      drawFrame(currentFrameRef.current);
    });
  }, [drawFrame]);

  // Keep canvas resolution synced with its container size and DPR.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      drawFrame(currentFrameRef.current, true);
    };

    resize();

    const observer = new ResizeObserver(resize);
    if (canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    window.addEventListener("resize", resize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [drawFrame]);

  // Single pinned GSAP ScrollTrigger mapping scroll progress (0..1) -> frame index.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const maxFrame = Math.max(0, totalFrames - 1);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: `+=${resolvedScrollDistance}`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const nextFrame = Math.min(
            maxFrame,
            Math.max(0, Math.floor(self.progress * maxFrame))
          );

          if (nextFrame !== currentFrameRef.current) {
            currentFrameRef.current = nextFrame;
            scheduleDraw();
          }
        },
        onRefresh: (self) => {
          const nextFrame = Math.min(
            maxFrame,
            Math.max(0, Math.floor(self.progress * maxFrame))
          );
          currentFrameRef.current = nextFrame;
          scheduleDraw();
        },
      });
    }, section);

    return () => {
      ctx.revert();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [totalFrames, resolvedScrollDistance, scheduleDraw]);

  // Lock page scrolling while the initial preloader overlay is visible.
  useEffect(() => {
    if (isReady) {
      document.body.style.overflow = "";
      ScrollTrigger.refresh();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isReady]);

  // Preload the first `preloadCount` frames, hide the preloader, then cache the rest in the background.
  useEffect(() => {
    let cancelled = false;
    let fadeTimeout: ReturnType<typeof setTimeout> | undefined;

    const safePreloadCount = Math.max(1, Math.min(preloadCount, totalFrames));
    framesRef.current = new Array<HTMLImageElement | null>(totalFrames).fill(
      null
    );
    lastDrawnFrameRef.current = -1;

    const loadSingleFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = "async";
        img.src = formatFrameUrl(
          index,
          basePath,
          filePrefix,
          padLength,
          fileExtension,
          startIndex
        );

        const finish = (ok: boolean) => {
          img.onload = null;
          img.onerror = null;
          if (!cancelled && ok) {
            framesRef.current[index] = img;
            // Only redraw if the newly loaded image is the exact frame currently selected by scroll.
            if (
              index === currentFrameRef.current &&
              lastDrawnFrameRef.current !== index
            ) {
              scheduleDraw();
            }
          }
          resolve();
        };

        img.onload = () => finish(true);
        img.onerror = () => finish(false);
      });
    };

    const run = async () => {
      let preloaded = 0;
      const initialIndices = Array.from(
        { length: safePreloadCount },
        (_, i) => i
      );

      await runWithConcurrency(
        initialIndices,
        12,
        async (index) => {
          await loadSingleFrame(index);
          if (cancelled) return;
          preloaded += 1;
          setLoadPercent(Math.round((preloaded / safePreloadCount) * 100));
        },
        () => cancelled
      );

      if (cancelled) return;

      setLoadPercent(100);
      setIsReady(true);
      drawFrame(currentFrameRef.current);
      onReadyRef.current?.();

      fadeTimeout = setTimeout(() => {
        if (!cancelled) {
          setHideLoader(true);
        }
      }, 500);

      // Load remaining frames in the background without blocking the UI.
      if (safePreloadCount < totalFrames) {
        let totalLoaded = preloaded;
        const remainingIndices = Array.from(
          { length: totalFrames - safePreloadCount },
          (_, i) => i + safePreloadCount
        );

        const startBackgroundLoad = () => {
          void runWithConcurrency(
            remainingIndices,
            6,
            async (index) => {
              await loadSingleFrame(index);
              if (cancelled) return;
              totalLoaded += 1;
              onBackgroundProgressRef.current?.(totalLoaded, totalFrames);
            },
            () => cancelled
          );
        };

        if (typeof window !== "undefined" && "requestIdleCallback" in window) {
          window.requestIdleCallback(startBackgroundLoad);
        } else {
          setTimeout(startBackgroundLoad, 50);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      if (fadeTimeout) clearTimeout(fadeTimeout);
    };
  }, [
    totalFrames,
    preloadCount,
    basePath,
    filePrefix,
    fileExtension,
    padLength,
    startIndex,
    drawFrame,
    scheduleDraw,
  ]);

  return (
    <>
      <section
        ref={sectionRef}
        className={`relative h-screen w-full overflow-hidden bg-black ${className}`}
      >
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-label="Scroll-controlled image sequence"
        />
      </section>

      {!hideLoader && (
        <div
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white transition-opacity duration-500 ${
            isReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          role="status"
          aria-live="polite"
          aria-label={`Loading frames: ${loadPercent}%`}
        >
          <span className="font-mono text-5xl font-light tracking-tight tabular-nums sm:text-6xl">
            {loadPercent}%
          </span>
          <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full bg-white transition-[width] duration-150 ease-out"
              style={{ width: `${loadPercent}%` }}
            />
          </div>
          <p className="mt-3 text-xs tracking-[0.2em] text-white/60 uppercase">
            Loading sequence
          </p>
        </div>
      )}
    </>
  );
}
