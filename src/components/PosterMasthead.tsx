import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { MaskedDisplayReveal } from "./motion/TextPrimitives";

const PROBE_FONT_PX = 100;

interface PosterMastheadProps {
  title: string;
  testId?: string;
  sizeClass?: string;
  colorClass?: string;
  fitToContainer?: boolean;
  maxFontPx?: number;
  gradient?: string;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

/**
 * Full-width centered condensed display masthead matching Page 1 (`DESIGN ENGINEER`) poster scale.
 * When `fitToContainer` is true, dynamically fits desktop single-line width without overflowing.
 */
export function PosterMasthead({
  title,
  testId,
  sizeClass = "text-[clamp(44px,11.8vw,220px)]",
  colorClass = "text-[#111110]",
  fitToContainer = false,
  maxFontPx = 220,
  gradient,
  scrollContainerRef,
}: PosterMastheadProps) {
  const wrapRef = useRef<HTMLHeadingElement | null>(null);
  const probeRef = useRef<HTMLSpanElement | null>(null);
  const [fittedFontPx, setFittedFontPx] = useState<number | null>(null);

  const fitWidth = useCallback(() => {
    if (!fitToContainer) return;
    const wrap = wrapRef.current;
    const probe = probeRef.current;
    if (!wrap || !probe) return;
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setFittedFontPx(null);
      return;
    }

    const availableWidth = wrap.clientWidth;
    const probeWidth = probe.getBoundingClientRect().width;
    if (availableWidth <= 0 || probeWidth <= 0) return;

    const targetSize = Math.min(
      maxFontPx,
      Math.max(44, Math.floor(((availableWidth * 0.96) / probeWidth) * PROBE_FONT_PX)),
    );
    setFittedFontPx((prev) => (prev === targetSize ? prev : targetSize));
  }, [fitToContainer, maxFontPx]);

  useLayoutEffect(() => {
    if (!fitToContainer) return;
    fitWidth();

    const wrap = wrapRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && wrap
        ? new ResizeObserver(() => fitWidth())
        : null;
    if (wrap && observer) {
      observer.observe(wrap);
    }

    const fontSet = typeof document !== "undefined" ? document.fonts : undefined;
    let cancelled = false;
    const handleFontsDone = () => {
      if (!cancelled) fitWidth();
    };
    fontSet?.ready.then(handleFontsDone).catch(handleFontsDone);
    fontSet?.addEventListener?.("loadingdone", handleFontsDone);

    return () => {
      cancelled = true;
      observer?.disconnect();
      fontSet?.removeEventListener?.("loadingdone", handleFontsDone);
    };
  }, [fitToContainer, fitWidth]);

  return (
    <div className="relative w-full">
      {fitToContainer && (
        <span
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute left-0 top-0 -z-10 whitespace-nowrap font-masthead text-[100px] font-extrabold uppercase leading-[1.06] tracking-[-0.02em]"
        >
          {title}
        </span>
      )}
      <h2
        ref={wrapRef}
        data-testid={testId}
        style={fittedFontPx !== null ? { fontSize: `${fittedFontPx}px` } : undefined}
        className={`mx-auto my-0 w-full select-text py-[0.04em] text-center font-masthead font-extrabold uppercase leading-[1.06] tracking-[-0.02em] lg:whitespace-nowrap ${colorClass} ${sizeClass}`}
      >
        <MaskedDisplayReveal
          text={title}
          trigger="view"
          settle
          gradient={gradient}
          scrollContainerRef={scrollContainerRef}
        />
      </h2>
    </div>
  );
}
