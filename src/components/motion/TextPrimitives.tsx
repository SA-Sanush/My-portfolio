import {
  useRef,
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

/**
 * GPU-composited crisp opacity + subtle settle reveal (`<= 240ms`, zero mid-letter clip masks)
 * so display headlines stay sharp and unclipped on desktop and high-refresh mobile touch scrolling.
 */
export function MaskedDisplayReveal({
  text,
  className = "",
  trigger = "view",
  isVisible = true,
  delay = 0,
  duration = 0.24,
  settle = false,
  gradient,
}: MaskedDisplayRevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const ease = settle ? APPLE_SETTLE : APPLE_EASE;
  const clampedDuration = Math.min(duration, 0.24);

  const gradientClass = gradient
    ? "inline-block bg-clip-text pb-[0.06em] text-transparent"
    : "inline-block";
  const gradientStyle: CSSProperties | undefined = gradient
    ? { backgroundImage: gradient }
    : undefined;

  if (prefersReducedMotion) {
    return (
      <span className={`${gradientClass} ${className}`} style={gradientStyle}>
        {text}
      </span>
    );
  }

  if (trigger === "view") {
    return (
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: clampedDuration, delay: Math.min(delay, 0.08), ease }}
        style={gradientStyle}
        className={`${gradientClass} will-change-[opacity,transform] ${className}`}
      >
        {text}
      </motion.span>
    );
  }

  const shouldShow = trigger === "mount" ? true : isVisible;

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
      transition={{ duration: clampedDuration, delay: Math.min(delay, 0.08), ease }}
      style={gradientStyle}
      className={`${gradientClass} will-change-[opacity,transform] ${className}`}
    >
      {text}
    </motion.span>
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
      transition={{ duration: 0.35, delay: Math.min(delay, 0.08), ease: APPLE_SETTLE }}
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
      transition={{ duration: 0.45, delay: Math.min(delay, 0.08), ease: PARAGRAPH_EASE }}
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
