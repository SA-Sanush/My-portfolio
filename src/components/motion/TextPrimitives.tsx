import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  APPLE_EASE,
  APPLE_MICRO,
  APPLE_SETTLE,
  SCROLL_SPRING,
} from "../../lib/motion";

interface MaskedDisplayRevealProps {
  text: string;
  className?: string;
  trigger?: "view" | "mount" | "controlled";
  isVisible?: boolean;
  delay?: number;
  stagger?: number;
  duration?: number;
  settle?: boolean;
  gradient?: string;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

interface ScrollMaskedCharProps {
  char: string;
  charIndex: number;
  totalChars: number;
  progress: MotionValue<number>;
  maskClassName?: string;
  charClassName?: string;
  charStyle?: CSSProperties;
  maskRef?: (el: HTMLSpanElement | null) => void;
}

function ScrollMaskedChar({
  char,
  charIndex,
  totalChars,
  progress,
  maskClassName = "",
  charClassName = "",
  charStyle,
  maskRef,
}: ScrollMaskedCharProps) {
  const denom = Math.max(totalChars - 1, 1);
  const start = (charIndex / denom) * 0.42;
  const end = Math.min(1, start + 0.58);
  const y = useTransform(progress, [start, end], ["-108%", "0%"]);

  return (
    <span
      ref={maskRef}
      className={`inline-block overflow-hidden align-top ${maskClassName}`}
    >
      <motion.span
        style={{ y, ...charStyle }}
        className={`inline-block will-change-transform ${charClassName}`}
      >
        {char}
      </motion.span>
    </span>
  );
}

interface GradientMetrics {
  width: number;
  height: number;
  offsets: Array<{ left: number; top: number }>;
}

const TITLE_SCRUB_SPRING = {
  stiffness: 36,
  damping: 20,
  mass: 1.1,
} as const;

/**
 * GPU-composited letter-by-letter top-edge dropdown reveal for monumental display headlines.
 * When `trigger="view"`, scrubs smoothly with damped scroll progress (`useScroll` + `useSpring`)
 * so letters drop in slowly and subtly on scroll down and reverse upward as you scroll back up.
 */
export function MaskedDisplayReveal({
  text,
  className = "",
  trigger = "view",
  isVisible = true,
  delay = 0,
  stagger = 0.055,
  duration = 1.9,
  settle = false,
  gradient,
  scrollContainerRef,
}: MaskedDisplayRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const maskRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [gradientMetrics, setGradientMetrics] = useState<GradientMetrics | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    ...(scrollContainerRef ? { container: scrollContainerRef } : {}),
    offset: ["start 98%", "start 42%"],
  });
  const smoothProgress = useSpring(scrollYProgress, TITLE_SCRUB_SPRING);

  const words = text.trim().split(/\s+/);
  const totalChars = words.reduce((sum, w) => sum + w.length, 0);
  const ease = settle ? ([0.22, 1, 0.36, 1] as const) : APPLE_EASE;

  const measureGradient = useCallback(() => {
    if (!gradient || prefersReducedMotion) return;
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    if (containerRect.width <= 0 || containerRect.height <= 0) return;

    const offsets: Array<{ left: number; top: number }> = [];
    for (let i = 0; i < totalChars; i += 1) {
      const el = maskRefs.current[i];
      if (!el) {
        offsets.push({ left: 0, top: 0 });
        continue;
      }
      const r = el.getBoundingClientRect();
      offsets.push({
        left: r.left - containerRect.left,
        top: r.top - containerRect.top,
      });
    }

    setGradientMetrics({
      width: containerRect.width,
      height: containerRect.height,
      offsets,
    });
  }, [gradient, prefersReducedMotion, totalChars]);

  useLayoutEffect(() => {
    if (!gradient || prefersReducedMotion) return;
    measureGradient();

    const container = containerRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && container
        ? new ResizeObserver(() => measureGradient())
        : null;
    if (container && observer) {
      observer.observe(container);
    }

    const fontSet = typeof document !== "undefined" ? document.fonts : undefined;
    let cancelled = false;
    const handleFontsDone = () => {
      if (!cancelled) measureGradient();
    };
    fontSet?.ready.then(handleFontsDone).catch(handleFontsDone);
    fontSet?.addEventListener?.("loadingdone", handleFontsDone);

    return () => {
      cancelled = true;
      observer?.disconnect();
      fontSet?.removeEventListener?.("loadingdone", handleFontsDone);
    };
  }, [gradient, measureGradient, prefersReducedMotion]);

  const getCharStyle = (idx: number): CSSProperties | undefined => {
    if (!gradient) return undefined;
    if (!gradientMetrics) {
      return {
        backgroundImage: gradient,
        backgroundSize: "100% 100%",
      };
    }
    const offset = gradientMetrics.offsets[idx] ?? { left: 0, top: 0 };
    return {
      backgroundImage: gradient,
      backgroundSize: `${gradientMetrics.width}px ${gradientMetrics.height}px`,
      backgroundPosition: `${-offset.left}px ${-offset.top}px`,
    };
  };

  const gradientCharClass = gradient ? "bg-clip-text text-transparent" : "";
  const gradientMaskClass = gradient ? "pb-[0.06em]" : "py-[0.03em]";

  if (prefersReducedMotion) {
    return (
      <span
        className={`${gradient ? "inline-block bg-clip-text pb-[0.06em] text-transparent" : ""} ${className}`}
        style={gradient ? { backgroundImage: gradient } : undefined}
      >
        {text}
      </span>
    );
  }

  let runningIndex = 0;

  if (trigger === "view") {
    return (
      <span
        ref={containerRef}
        className={`${gradient ? "inline-block pb-[0.06em]" : "inline-block"} ${className}`}
      >
        {words.map((word, wIdx) => {
          const wordStart = runningIndex;
          runningIndex += word.length;
          return (
            <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, cIdx) => {
                const idx = wordStart + cIdx;
                return (
                  <ScrollMaskedChar
                    key={`${ch}-${idx}`}
                    char={ch}
                    charIndex={idx}
                    totalChars={totalChars}
                    progress={smoothProgress}
                    maskClassName={gradientMaskClass}
                    charClassName={gradientCharClass}
                    charStyle={getCharStyle(idx)}
                    maskRef={(el) => {
                      maskRefs.current[idx] = el;
                    }}
                  />
                );
              })}
              {wIdx < words.length - 1 ? "\u00A0" : null}
            </span>
          );
        })}
      </span>
    );
  }

  const shouldShow = trigger === "mount" ? true : isVisible;

  return (
    <span
      ref={containerRef}
      className={`${gradient ? "inline-block pb-[0.06em]" : "inline-block"} ${className}`}
    >
      {words.map((word, wIdx) => {
        const wordStart = runningIndex;
        runningIndex += word.length;
        return (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
            {Array.from(word).map((ch, cIdx) => {
              const idx = wordStart + cIdx;
              const charDelay = delay + idx * stagger;
              return (
                <span
                  key={`${ch}-${idx}`}
                  ref={(el) => {
                    maskRefs.current[idx] = el;
                  }}
                  className={`inline-block overflow-hidden align-top ${gradientMaskClass}`}
                >
                  <motion.span
                    initial={{ y: "-108%" }}
                    animate={shouldShow ? { y: "0%" } : { y: "-108%" }}
                    transition={{ duration, delay: charDelay, ease }}
                    style={getCharStyle(idx)}
                    className={`inline-block will-change-transform ${gradientCharClass}`}
                  >
                    {ch}
                  </motion.span>
                </span>
              );
            })}
            {wIdx < words.length - 1 ? "\u00A0" : null}
          </span>
        );
      })}
    </span>
  );
}

interface EyebrowRevealProps {
  children: ReactNode;
  className?: string;
  trigger?: "view" | "mount" | "controlled";
  isVisible?: boolean;
  delay?: number;
}

/**
 * Subtle upward micro-glide (`y: 12 -> 0`, `opacity: 0 -> 1`, `duration: 0.55s`)
 * for uppercase metadata, dates, and index numerals (`01`, `02`, `03`).
 */
export function EyebrowReveal({
  children,
  className = "",
  trigger = "view",
  isVisible = true,
  delay = 0,
}: EyebrowRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const motionProps =
    trigger === "view"
      ? {
          initial: { opacity: 0, y: 12 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: "some" as const },
        }
      : trigger === "mount"
        ? {
            initial: { opacity: 0, y: 12 },
            animate: { opacity: 1, y: 0 },
          }
        : {
            initial: { opacity: 0, y: 12 },
            animate: isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
          };

  return (
    <motion.div
      {...motionProps}
      transition={{ duration: 0.65, delay: Math.min(delay, 0.12), ease: APPLE_SETTLE }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface EditorialLineRevealProps {
  children: ReactNode;
  className?: string;
  trigger?: "view" | "mount" | "controlled";
  isVisible?: boolean;
  delay?: number;
  amount?: "some" | "all" | number;
}

const PARAGRAPH_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Calm, bidirectional unclipped paragraph reveal (`y: 12 -> 0`, `opacity: 0 -> 1`, `duration: 0.8s`)
 * for body copy, project descriptions, and case-study narratives.
 */
export function EditorialLineReveal({
  children,
  className = "",
  trigger = "view",
  isVisible = true,
  delay = 0,
  amount = "some",
}: EditorialLineRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const motionProps =
    trigger === "view"
      ? {
          initial: { opacity: 0, y: 12 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: false, amount },
        }
      : trigger === "mount"
        ? {
            initial: { opacity: 0, y: 12 },
            animate: { opacity: 1, y: 0 },
          }
        : {
            initial: { opacity: 0, y: 12 },
            animate: isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
          };

  return (
    <motion.div
      {...motionProps}
      transition={{ duration: 0.75, delay: Math.min(delay, 0.12), ease: PARAGRAPH_EASE }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface ScrollKineticWordProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}

function ScrollKineticWord({ word, index, total, progress }: ScrollKineticWordProps) {
  const center = (total - 1) / 2;
  const offset = index - center;
  const dir = offset === 0 ? (index % 2 === 0 ? -1 : 1) : Math.sign(offset);
  const mag = Math.abs(offset);

  const x = useTransform(
    progress,
    [0, 0.25, 0.75, 1],
    [offset * 4, 0, 0, offset * -3.5],
  );
  const y = useTransform(
    progress,
    [0, 0.25, 0.75, 1],
    [7 + mag * 1.5, 0, 0, -5 - mag * 1.2],
  );
  const rotate = useTransform(
    progress,
    [0, 0.25, 0.75, 1],
    [dir * (0.5 + mag * 0.25), 0, 0, -dir * (0.4 + mag * 0.2)],
  );
  const opacity = useTransform(progress, [0, 0.2, 0.82, 1], [0.8, 1, 1, 0.88]);

  return (
    <motion.span
      style={{ x, y, rotate, opacity }}
      className="inline-block will-change-transform"
    >
      {word}
    </motion.span>
  );
}

interface ScrollKineticCharProps {
  char: string;
  charIndex: number;
  totalChars: number;
  progress: MotionValue<number>;
}

function ScrollKineticChar({
  char,
  charIndex,
  totalChars,
  progress,
}: ScrollKineticCharProps) {
  const center = (totalChars - 1) / 2;
  const offset = charIndex - center;
  const wave = Math.sin(charIndex * 1.7 + 0.5);
  const cosWave = Math.cos(charIndex * 1.3);

  const x = useTransform(
    progress,
    [0, 0.28, 0.72, 1],
    [offset * 1.1 + wave * 3.5, 0, 0, offset * -0.9 - wave * 2.5],
  );
  const y = useTransform(
    progress,
    [0, 0.28, 0.72, 1],
    [cosWave * 7 + 5, 0, 0, -cosWave * 5 - 4],
  );
  const rotate = useTransform(
    progress,
    [0, 0.28, 0.72, 1],
    [wave * 3.2, 0, 0, -wave * 2.4],
  );
  const opacity = useTransform(progress, [0, 0.22, 0.78, 1], [0.75, 1, 1, 0.82]);

  return (
    <motion.span
      style={{ x, y, rotate, opacity }}
      className="inline-block will-change-transform"
    >
      {char}
    </motion.span>
  );
}

interface ScrollKineticLineProps {
  text: string;
  className?: string;
  granularity?: "word" | "char";
}

/**
 * Scroll-linked kinetic manifesto/statement line (`useScroll` + `useTransform` on GPU-composited
 * `x`, `y`, `rotate`, and `opacity`). Supports per-word or per-character dispersion that settles
 * crisply to `0` at center viewport and honors `useReducedMotion()` with zero layout shift (`CLS = 0`).
 */
export function ScrollKineticLine({
  text,
  className = "",
  granularity = "word",
}: ScrollKineticLineProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const words = text.trim().split(/\s+/);
  const totalChars = text.length;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, SCROLL_SPRING);

  if (prefersReducedMotion) {
    return <p className={className}>{text}</p>;
  }

  let runningCharIdx = 0;

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => {
        const wordStartIdx = runningCharIdx;
        runningCharIdx += word.length + 1;

        if (granularity === "char") {
          return (
            <span key={`${word}-${index}`} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, ci) => (
                <ScrollKineticChar
                  key={`${ch}-${wordStartIdx + ci}`}
                  char={ch}
                  charIndex={wordStartIdx + ci}
                  totalChars={totalChars}
                  progress={smoothProgress}
                />
              ))}
              {index < words.length - 1 ? "\u00A0" : null}
            </span>
          );
        }

        return (
          <span key={`${word}-${index}`} className="inline-block">
            <ScrollKineticWord
              word={word}
              index={index}
              total={words.length}
              progress={smoothProgress}
            />
            {index < words.length - 1 ? "\u00A0" : null}
          </span>
        );
      })}
    </p>
  );
}

type MagneticUnderlineAnchorProps = {
  as?: "a";
  underlineColorClass?: string;
  ref?: Ref<HTMLAnchorElement>;
  children: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>;

type MagneticUnderlineButtonProps = {
  as: "button";
  underlineColorClass?: string;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
} & ButtonHTMLAttributes<HTMLButtonElement>;

type MagneticUnderlineLinkProps =
  | MagneticUnderlineAnchorProps
  | MagneticUnderlineButtonProps;

/**
 * Continuous single `1px` underline that animates smoothly (`scaleX` / sliding sheen)
 * on hover without shifting layout (`CLS = 0`).
 */
export function MagneticUnderlineLink(props: MagneticUnderlineLinkProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  if (props.as === "button") {
    const {
      as: _as,
      underlineColorClass = "bg-current",
      className = "",
      children,
      ...rest
    } = props;

    return (
      <button
        {...rest}
        className={`group relative inline-flex cursor-pointer items-baseline gap-2 pb-[5px] ${className}`}
      >
        {children}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-left transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-x-[0.94] motion-reduce:transition-none motion-reduce:group-hover:scale-x-100 ${underlineColorClass}`}
        />
        {!prefersReducedMotion && (
          <span
            aria-hidden="true"
            style={{ transitionTimingFunction: `cubic-bezier(${APPLE_MICRO.join(",")})` }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-right scale-x-0 bg-[#C85A32] transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100"
          />
        )}
      </button>
    );
  }

  const {
    as: _as,
    underlineColorClass = "bg-current",
    className = "",
    children,
    ...rest
  } = props;

  return (
    <a
      {...rest}
      className={`group relative inline-flex items-baseline gap-2 pb-[5px] ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-left transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-x-[0.94] motion-reduce:transition-none motion-reduce:group-hover:scale-x-100 ${underlineColorClass}`}
      />
      {!prefersReducedMotion && (
        <span
          aria-hidden="true"
          style={{ transitionTimingFunction: `cubic-bezier(${APPLE_MICRO.join(",")})` }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] origin-right scale-x-0 bg-[#C85A32] transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100"
        />
      )}
    </a>
  );
}
