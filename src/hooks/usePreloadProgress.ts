import { useEffect, useRef, useState } from "react";
import { assetUrl } from "../lib/assetUrl";

export const HERO_PORTRAIT_PATH = assetUrl("images/sanush-portrait.webp");

const MIN_SWEEP_MS = 3500;
const MAX_CEILING_MS = 4000;
const EMERGENCY_SETTLE_MS = 4150;

export interface PreloadProgressState {
  progress: number;
  isComplete: boolean;
}

export type PreloadFrameCallback = (
  progressRatio: number,
  elapsedMs: number,
) => void;

interface InternalProgressState extends PreloadProgressState {
  active: boolean;
}

const PRELOAD_IMAGES = [HERO_PORTRAIT_PATH] as const;
let imagesCachedOnce = false;

/**
 * Single-clock rAF readiness tracker (`2200ms` calibrated sweep, `2600ms` hard ceiling).
 * Preloads Regular + Italic `Instrument Serif`, `League Gothic`, `Barlow Condensed` (800),
 * `Oswald` (400/500), 4 weights of `Switzer`, and the transparent portrait on one rAF tick.
 */
export function usePreloadProgress(
  active: boolean,
  onFrame?: PreloadFrameCallback,
): PreloadProgressState {
  const onFrameRef = useRef<PreloadFrameCallback | undefined>(onFrame);
  onFrameRef.current = onFrame;

  const [state, setState] = useState<InternalProgressState>(() => ({
    active,
    progress: active ? 0 : 100,
    isComplete: !active,
  }));

  useEffect(() => {
    if (!active) {
      setState((prev) =>
        !prev.active && prev.isComplete
          ? prev
          : { active: false, progress: 100, isComplete: true },
      );
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let fontsResolved = false;
    let imagesResolved = imagesCachedOnce;
    let bestProgress = 0;
    let lastPublishedInt = -1;
    let simElapsedMs = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    onFrameRef.current?.(0, 0);

    setState((prev) =>
      prev.active && !prev.isComplete && prev.progress === 0
        ? prev
        : { active: true, progress: 0, isComplete: false },
    );

    const fontSet = typeof document !== "undefined" ? document.fonts : undefined;
    if (fontSet?.ready) {
      const fontLoads: Promise<unknown>[] = [fontSet.ready];
      if (typeof fontSet.load === "function") {
        fontLoads.push(
          fontSet.load('400 72px "Instrument Serif"'),
          fontSet.load('italic 400 72px "Instrument Serif"'),
          fontSet.load('400 32px "League Gothic"'),
          fontSet.load('800 120px "Barlow Condensed"'),
          fontSet.load('400 14px "Oswald"'),
          fontSet.load('500 16px "Oswald"'),
          fontSet.load('400 32px "Switzer"'),
          fontSet.load('500 24px "Switzer"'),
          fontSet.load('600 20px "Switzer"'),
          fontSet.load('700 16px "Switzer"'),
        );
      }

      Promise.allSettled(fontLoads).then(() => {
        if (!cancelled) {
          fontsResolved = true;
        }
      });
    } else {
      fontsResolved = true;
    }

    const preloadedImgs: HTMLImageElement[] = [];
    if (!imagesResolved && typeof Image !== "undefined") {
      const checks = PRELOAD_IMAGES.map(
        (src) =>
          new Promise<boolean>((resolve) => {
            const img = new Image();
            preloadedImgs.push(img);

            const settle = (didLoad: boolean) => {
              resolve(didLoad);
            };

            img.onload = () => {
              if (typeof img.decode === "function") {
                img.decode().then(
                  () => settle(true),
                  () => settle(true),
                );
              } else {
                settle(true);
              }
            };
            img.onerror = () => settle(false);
            img.src = src;

            if (img.complete) {
              if (img.naturalWidth > 0) {
                if (typeof img.decode === "function") {
                  img.decode().then(
                    () => settle(true),
                    () => settle(true),
                  );
                } else {
                  settle(true);
                }
              } else {
                settle(false);
              }
            }
          }),
      );

      Promise.all(checks).then((outcomes) => {
        if (!cancelled) {
          if (outcomes.every(Boolean)) {
            imagesCachedOnce = true;
          }
          imagesResolved = true;
        }
      });
    } else {
      imagesResolved = true;
    }

    const ceilingTimerId = window.setTimeout(() => {
      if (!cancelled) {
        fontsResolved = true;
        imagesResolved = true;
      }
    }, MAX_CEILING_MS);

    const step = (now: number) => {
      if (cancelled) return;

      const delta = Math.min(Math.max((now - prevTime) / 1000, 0.001), 0.05);
      prevTime = now;
      simElapsedMs += delta * 1000;
      const elapsed = simElapsedMs;

      const hitCeiling = elapsed >= MAX_CEILING_MS;
      if (hitCeiling) {
        fontsResolved = true;
        imagesResolved = true;
      }

      const assetsResolved = fontsResolved && imagesResolved;

      const timeRatio = Math.min(elapsed / MIN_SWEEP_MS, 1);
      // Smooth sine ease-in-out so 0 -> 100 climbs steadily over ~3.5s without stalling or jumping.
      const easedSweep = 0.5 - 0.5 * Math.cos(Math.PI * timeRatio);

      let target: number;
      if (assetsResolved) {
        target = easedSweep * 100;
      } else if (elapsed < MIN_SWEEP_MS) {
        target = easedSweep * 88;
      } else {
        const waitRatio = Math.min(
          (elapsed - MIN_SWEEP_MS) / (MAX_CEILING_MS - MIN_SWEEP_MS),
          1,
        );
        target = 88 + waitRatio * 8;
      }

      const smoothing = 1 - Math.exp(-delta * 6.5);
      let next = bestProgress + (target - bestProgress) * smoothing;

      if (
        assetsResolved &&
        elapsed >= MIN_SWEEP_MS &&
        (next >= 99.6 || hitCeiling || elapsed >= EMERGENCY_SETTLE_MS)
      ) {
        next = 100;
      }

      bestProgress = Math.max(bestProgress, Math.min(100, next));
      const complete =
        bestProgress >= 100 && assetsResolved && elapsed >= MIN_SWEEP_MS;

      // Drive the liquid vessel waves and waterline clip on the exact same delta-clamped rAF clock.
      onFrameRef.current?.(bestProgress / 100, elapsed);

      const roundedInt = Math.min(100, Math.max(0, Math.round(bestProgress)));
      if (complete || roundedInt !== lastPublishedInt) {
        lastPublishedInt = roundedInt;
        setState({
          active: true,
          progress: roundedInt,
          isComplete: complete,
        });
      }

      if (!complete) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      cancelled = true;
      for (const img of preloadedImgs) {
        img.onload = null;
        img.onerror = null;
      }
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(ceilingTimerId);
    };
  }, [active]);

  if (!active) {
    return { progress: 100, isComplete: true };
  }

  if (!state.active) {
    return { progress: 0, isComplete: false };
  }

  return { progress: state.progress, isComplete: state.isComplete };
}
