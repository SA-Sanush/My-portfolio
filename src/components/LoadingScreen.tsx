import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { APPLE_EASE, APPLE_SETTLE } from "../lib/motion";

export type IntroPhase = "calibrating" | "seal" | "fading" | "revealing" | "done";

interface LoadingScreenProps {
  phase: Exclude<IntroPhase, "done">;
  progress: number;
  registerFrameDriver: (
    driver: ((progressRatio: number, elapsedMs: number) => void) | null,
  ) => void;
}

const VESSEL_SIZE = 220;
const VESSEL_CENTER = 110;
const VESSEL_RADIUS = 110;
const WAVE_SEGMENTS = 20;
const SEALED_WAVE_PATH = "M 0 -3 L 220 -3 L 220 226 L 0 226 Z";
const EMPTY_WAVE_PATH = "M 0 222 L 220 222 L 220 226 L 0 226 Z";
const EXIT_EASE = [0.12, 1, 0.2, 1] as const;

const WORDMARK_FONT_WAIT_MS = 220;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildOrganicWavePath(
  baselineY: number,
  amplitude: number,
  phaseRad: number,
): string {
  if (amplitude <= 0.05) {
    const y = baselineY.toFixed(2);
    return `M 0 ${y} L ${VESSEL_SIZE} ${y} L ${VESSEL_SIZE} 232 L 0 232 Z`;
  }

  const pts: Array<{ x: number; y: number }> = [];
  const step = VESSEL_SIZE / WAVE_SEGMENTS;

  for (let i = 0; i <= WAVE_SEGMENTS; i += 1) {
    const x = i * step;
    const normX = x / VESSEL_SIZE;
    const primary = Math.sin(normX * Math.PI * 2 * 1.25 + phaseRad);
    const harmonic =
      Math.sin(normX * Math.PI * 2 * 2.15 - phaseRad * 0.72) * 0.32;
    const y = baselineY + (primary + harmonic) * amplitude;
    pts.push({ x, y });
  }

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const xc = ((pts[i].x + pts[i + 1].x) * 0.5).toFixed(2);
    const yc = ((pts[i].y + pts[i + 1].y) * 0.5).toFixed(2);
    d += ` Q ${pts[i].x.toFixed(2)} ${pts[i].y.toFixed(2)} ${xc} ${yc}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(2)} ${last.y.toFixed(2)} L ${VESSEL_SIZE} 232 L 0 232 Z`;
  return d;
}

interface CounterGlyphsProps {
  value: number;
  fill: string;
}

function CounterGlyphs({ value, fill }: CounterGlyphsProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const fontStyle = {
    fontFamily: "var(--font-serif)",
    fontSize: "80px",
    fontWeight: 400,
    fontVariantNumeric: "tabular-nums" as const,
  };

  if (clamped >= 100) {
    return (
      <g fill={fill} style={fontStyle} textAnchor="middle" dominantBaseline="central">
        <text x={72} y={110}>
          1
        </text>
        <text x={102} y={110}>
          0
        </text>
        <text x={141} y={110}>
          0
        </text>
      </g>
    );
  }

  const tens = Math.floor(clamped / 10);
  const ones = clamped % 10;

  return (
    <g fill={fill} style={fontStyle} textAnchor="middle" dominantBaseline="central">
      <text x={91} y={110}>
        {tens}
      </text>
      <text x={129} y={110}>
        {ones}
      </text>
    </g>
  );
}

/**
 * Tactile Liquid-Inversion Preloader on `#F3F1EC` Warm Limestone.
 * Renders dual-wave obsidian ink rising inside an invisible circular vessel,
 * inverting `Instrument Serif` numerals along the live waterline in one rAF clock.
 */
export function LoadingScreen({
  phase,
  progress,
  registerFrameDriver,
}: LoadingScreenProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const circleClipId = `vessel-circle-${rawUid}`;
  const waveClipId = `liquid-wave-${rawUid}`;
  const arcTextPathId = `vessel-arc-${rawUid}`;

  const frontWaveRef = useRef<SVGPathElement | null>(null);
  const backWaveRef = useRef<SVGPathElement | null>(null);
  const clipWaveRef = useRef<SVGPathElement | null>(null);
  const ringSpinRef = useRef<HTMLDivElement | null>(null);

  const [wordmarkReady, setWordmarkReady] = useState<boolean>(() => {
    if (typeof document === "undefined" || !document.fonts?.check) return true;
    return (
      document.fonts.check('400 80px "Instrument Serif"') &&
      document.fonts.check('400 24px "League Gothic"')
    );
  });

  useEffect(() => {
    if (wordmarkReady) return;

    let cancelled = false;
    const timerId = window.setTimeout(() => {
      if (!cancelled) setWordmarkReady(true);
    }, WORDMARK_FONT_WAIT_MS);

    Promise.all([
      document.fonts?.load('400 80px "Instrument Serif"'),
      document.fonts?.load('400 24px "League Gothic"'),
    ])
      .then(() => {
        if (!cancelled) setWordmarkReady(true);
      })
      .catch(() => {
        if (!cancelled) setWordmarkReady(true);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [wordmarkReady]);

  const drawLiquidAt = useCallback((pRaw: number, elapsedMs: number) => {
    const p = Math.min(1, Math.max(0, pRaw));
    // Calibrated so p=0.50 sits dead-center (110), p=0.96 visibly fills (~7px top gap), and p=0.98-1.00 seals solid.
    const baselineY = 222 - p * 225;

    // Taper wave slosh amplitude smoothly from p=0.88 to 1.0 as ink kisses the top rim.
    const startEnvelope = smoothstep(0, 0.06, p);
    const completionDamp = 1 - smoothstep(0.88, 1.0, p);
    const ampEnvelope = startEnvelope * completionDamp;

    const frontAmp = 6.5 * ampEnvelope;
    const backAmp = 8.0 * ampEnvelope;
    // Heavy ink viscosity: ~35% slower slosh speed than 0.0044.
    const sloshPhase = elapsedMs * 0.00285;

    const frontD =
      p >= 0.996
        ? SEALED_WAVE_PATH
        : buildOrganicWavePath(baselineY, frontAmp, sloshPhase);
    const backD =
      p >= 0.996
        ? SEALED_WAVE_PATH
        : buildOrganicWavePath(
            baselineY - 2.0 * ampEnvelope,
            backAmp,
            sloshPhase * 0.8 + 1.9,
          );

    frontWaveRef.current?.setAttribute("d", frontD);
    clipWaveRef.current?.setAttribute("d", frontD);
    backWaveRef.current?.setAttribute("d", backD);

    if (ringSpinRef.current) {
      const deg = -24 + p * 44 + elapsedMs * 0.0042;
      ringSpinRef.current.style.transform = `rotate(${deg.toFixed(3)}deg) translateZ(0)`;
    }
  }, []);

  useEffect(() => {
    registerFrameDriver(drawLiquidAt);
    return () => {
      registerFrameDriver(null);
    };
  }, [registerFrameDriver, drawLiquidAt]);

  // Keep vessel cleanly sealed during "seal", "fading", and "revealing" phases.
  useEffect(() => {
    if (phase === "seal" || phase === "fading" || phase === "revealing") {
      frontWaveRef.current?.setAttribute("d", SEALED_WAVE_PATH);
      clipWaveRef.current?.setAttribute("d", SEALED_WAVE_PATH);
      backWaveRef.current?.setAttribute("d", SEALED_WAVE_PATH);
    }
  }, [phase]);

  const isFadingOut = phase === "fading" || phase === "revealing";
  const isRevealing = phase === "revealing";
  const showCurtainWordmark =
    phase === "calibrating" || phase === "seal" || phase === "fading";

  return (
    <div
      data-testid="loading-screen"
      data-phase={phase}
      className={`fixed inset-0 z-50 h-dvh overflow-hidden select-none ${
        isRevealing ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <span role="status" aria-live="polite" className="sr-only">
        Preparing portfolio, press Escape to skip
      </span>
      {/* Warm limestone backdrop with subtle 2% film grain (dissolves cleanly on reveal) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: isRevealing ? 0 : 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 1.15, ease: EXIT_EASE }
        }
        className="pointer-events-none absolute inset-0 bg-[#F3F1EC]"
      >
        <div className="obsidian-grain absolute inset-0" />
      </motion.div>

      {/* Dead-centered circular vessel + wordmark cleanly anchored above */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* SANUSH wordmark cleanly positioned above the outer text ring */}
          <div className="pointer-events-none absolute inset-x-0 bottom-full mb-16 flex justify-center md:mb-[72px]">
            {showCurtainWordmark ? (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={
                  wordmarkReady
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 14 }
                }
                transition={{ duration: 0.65, ease: APPLE_SETTLE }}
                className="leading-none"
              >
                <span
                  data-testid="curtain-wordmark"
                  className="brand-wordmark inline-block whitespace-nowrap"
                >
                  SANUSH
                </span>
              </motion.div>
            ) : (
              <span
                aria-hidden="true"
                className="brand-wordmark invisible inline-block whitespace-nowrap"
              >
                SANUSH
              </span>
            )}
          </div>

          {/* Crisp curved uppercase text ring orbiting cleanly outside the vessel */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.92, scale: 1 }}
            animate={
              isFadingOut
                ? { opacity: 0, scale: 0.97 }
                : { opacity: 0.92, scale: 1 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.9, ease: EXIT_EASE }
            }
            className="pointer-events-none absolute inset-[-44px] z-20 flex items-center justify-center md:inset-[-52px]"
          >
            <div
              ref={ringSpinRef}
              style={{ transform: "rotate(-24deg) translateZ(0)" }}
              className="h-full w-full will-change-transform"
            >
              <svg
                viewBox="0 0 320 320"
                className="block h-full w-full overflow-visible"
              >
                <defs>
                  <path
                    id={arcTextPathId}
                    d="M 22,160 A 138,138 0 1,1 298,160 A 138,138 0 1,1 22,160"
                  />
                </defs>
                <text
                  fill="#111110"
                  style={{
                    fontFamily: "var(--font-masthead)",
                    fontSize: "14px",
                    fontWeight: 600,
                    letterSpacing: "0.32em",
                    textTransform: "uppercase",
                  }}
                >
                  <textPath href={`#${arcTextPathId}`} startOffset="4%">
                    SANUSH, DESIGN ENGINEER, KERALA,
                  </textPath>
                </text>
              </svg>
            </div>
          </motion.div>

          {/* Anti-aliased circular vessel revealed strictly by the rising obsidian ink */}
          <motion.div
            data-testid="liquid-vessel"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1, y: 0 }}
            animate={
              isRevealing
                ? { opacity: 0, scale: 0.94, y: -10 }
                : wordmarkReady
                  ? { opacity: 1, scale: 1, y: 0 }
                  : { opacity: 0, scale: 1, y: 0 }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : isRevealing
                  ? { duration: 1.1, ease: EXIT_EASE }
                  : { duration: 0.5, ease: APPLE_EASE }
            }
            className="h-[176px] w-[176px] overflow-hidden rounded-full will-change-transform md:h-[220px] md:w-[220px]"
          >
            <svg
              viewBox={`0 0 ${VESSEL_SIZE} ${VESSEL_SIZE}`}
              shapeRendering="geometricPrecision"
              className="block h-full w-full overflow-hidden"
              aria-hidden="true"
            >
              <defs>
                <clipPath id={circleClipId}>
                  <circle
                    cx={VESSEL_CENTER}
                    cy={VESSEL_CENTER}
                    r={VESSEL_RADIUS}
                  />
                </clipPath>
                <clipPath id={waveClipId}>
                  <path ref={clipWaveRef} d={EMPTY_WAVE_PATH} />
                </clipPath>
              </defs>

              {/* Base numeral layer (above waterline): #111110 ink */}
              <g
                style={{
                  opacity: isFadingOut ? 0 : 1,
                  transition: "opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <CounterGlyphs value={progress} fill="#111110" />
              </g>

              {/* Rising liquid ink clipped strictly inside circular vessel */}
              <g clipPath={`url(#${circleClipId})`}>
                <path
                  ref={backWaveRef}
                  d={EMPTY_WAVE_PATH}
                  fill="#111110"
                  fillOpacity={0.35}
                />
                <path ref={frontWaveRef} d={EMPTY_WAVE_PATH} fill="#111110" />

                {/* Submerged numeral layer clipped by exact front wave: #F3F1EC bone */}
                <g
                  clipPath={`url(#${waveClipId})`}
                  style={{
                    opacity: isFadingOut ? 0 : 1,
                    transition: "opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                >
                  <CounterGlyphs value={progress} fill="#F3F1EC" />
                </g>
              </g>
            </svg>
            <span aria-hidden="true" className="sr-only" data-testid="loading-counter">
              {String(Math.min(100, Math.max(0, Math.round(progress)))).padStart(2, "0")}
            </span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
