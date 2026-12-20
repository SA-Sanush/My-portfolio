import type { RefObject } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { HERO_SCROLL_SPRING } from "../lib/motion";

interface ScreeningBackdropVectorsProps {
  sectionRef: RefObject<HTMLElement | null>;
  prefersReducedMotion: boolean;
}

/**
 * Restrained sculptural SVG vectors (`z-0`) across the `#works` Screening Room.
 * Uses warm sand `#E3DDD1` fills and ultra-subtle `#111110` drafting arcs with clamped parallax.
 */
export function ScreeningBackdropVectors({
  sectionRef,
  prefersReducedMotion,
}: ScreeningBackdropVectorsProps) {
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, HERO_SCROLL_SPRING);
  const driftTop = useTransform(smoothProgress, [0, 1], [24, -24], { clamp: true });
  const driftMid = useTransform(smoothProgress, [0, 1], [36, -36], { clamp: true });
  const driftLow = useTransform(smoothProgress, [0, 1], [20, -20], { clamp: true });

  return (
    <div
      aria-hidden="true"
      data-testid="screening-backdrop-vectors"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Upper-Right Architectural Drafting Arc behind header band */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: driftTop }}
        className="absolute -right-[10%] top-[2%] w-[52vw] max-w-[680px] opacity-80 md:-right-[4%] md:top-[3%]"
      >
        <svg viewBox="0 0 600 420" fill="none" className="block h-auto w-full">
          <path
            d="M 180 420 C 180 210 340 40 560 40 L 600 40 L 600 420 Z"
            fill="#E3DDD1"
            fillOpacity="0.48"
          />
          <path
            d="M 90 420 C 90 175 280 12 560 12"
            stroke="#111110"
            strokeOpacity="0.06"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* 2. Mid-Left Sweeping Organic Contour between Plate 01 & Plate 02 */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: driftMid }}
        className="absolute -left-[12%] top-[36%] w-[58vw] max-w-[740px] opacity-80 md:-left-[6%] md:top-[34%]"
      >
        <svg viewBox="0 0 680 460" fill="none" className="block h-auto w-full">
          <path
            d="M 0 110 C 210 70 420 155 470 310 C 500 400 420 460 280 460 L 0 460 Z"
            fill="#E3DDD1"
            fillOpacity="0.45"
          />
          <path
            d="M 0 65 C 245 25 480 130 535 320"
            stroke="#111110"
            strokeOpacity="0.055"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      {/* 3. Lower-Right Vault Silhouette between Plate 03 & Plate 04 */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: driftLow }}
        className="absolute -right-[8%] top-[72%] w-[54vw] max-w-[700px] opacity-80 md:-right-[4%] md:top-[70%]"
      >
        <svg viewBox="0 0 640 440" fill="none" className="block h-auto w-full">
          <path
            d="M 140 440 L 140 240 A 210 210 0 0 1 560 240 L 560 440 Z"
            fill="#E3DDD1"
            fillOpacity="0.46"
          />
          <path
            d="M 96 440 L 96 230 A 254 254 0 0 1 604 230"
            stroke="#111110"
            strokeOpacity="0.05"
            strokeWidth="1"
          />
        </svg>
      </motion.div>
    </div>
  );
}
