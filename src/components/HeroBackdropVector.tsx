import { motion, type MotionValue } from "framer-motion";

interface HeroBackdropVectorProps {
  revealStarted: boolean;
  shouldAnimateEntrance: boolean;
  disableScrollScrub: boolean;
  scrollY: MotionValue<number>;
  scrollOpacity: MotionValue<number>;
}

const SCULPTURAL_EASE = [0.14, 1, 0.22, 1] as const;

/**
 * Single-color architectural arch silhouette (`#ECE8DF` soft plaster, `z-[5]`)
 * centered behind the Page 1 portrait (`z-10`) to frame the head and shoulders evenly.
 */
export function HeroBackdropVector({
  revealStarted,
  shouldAnimateEntrance,
  disableScrollScrub,
  scrollY,
  scrollOpacity,
}: HeroBackdropVectorProps) {
  return (
    <motion.div
      data-testid="hero-backdrop-vector"
      aria-hidden="true"
      style={
        disableScrollScrub
          ? { y: 0, opacity: 1, transformOrigin: "bottom center" }
          : { y: scrollY, opacity: scrollOpacity, transformOrigin: "bottom center" }
      }
      className="pointer-events-none absolute bottom-0 left-1/2 z-[5] h-[300px] w-[240px] -translate-x-1/2 select-none md:h-[clamp(290px,37vw,410px)] md:w-[clamp(240px,29vw,340px)] xl:h-[clamp(360px,min(64vh,37vw),610px)] xl:w-[clamp(300px,min(52vh,29vw),490px)]"
    >
      <motion.div
        style={{ transformOrigin: "bottom center" }}
        initial={
          shouldAnimateEntrance ? { y: 24, opacity: 0, scale: 0.96 } : false
        }
        animate={
          shouldAnimateEntrance
            ? revealStarted
              ? { y: 0, opacity: 1, scale: 1 }
              : { y: 24, opacity: 0, scale: 0.96 }
            : { y: 0, opacity: 1, scale: 1 }
        }
        transition={
          shouldAnimateEntrance
            ? {
                duration: 0.75,
                delay: revealStarted ? 1.78 : 0,
                ease: SCULPTURAL_EASE,
              }
            : { duration: 0 }
        }
        className="h-full w-full"
      >
        <svg
          viewBox="0 0 360 440"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
          className="block h-full w-full overflow-visible"
        >
          <path
            d="M 16 440 L 16 184 A 164 164 0 0 1 344 184 L 344 440 Z"
            fill="#ECE8DF"
          />
        </svg>
      </motion.div>
    </motion.div>
  );
}
