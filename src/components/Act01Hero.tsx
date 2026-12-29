import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { HERO_PORTRAIT_PATH } from "../hooks/usePreloadProgress";
import { APPLE_SETTLE } from "../lib/motion";
import { HeroBackdropVector } from "./HeroBackdropVector";

const DISCIPLINES = [
  "UI/UX DESIGN",
  "GRAPHIC DESIGN",
  "3D & MOTION",
  "FULL-STACK DEV",
] as const;

const SOCIAL_ICON_CLASS = "h-[26px] w-[26px] md:h-[28px] md:w-[28px]";

const SOCIAL_LINKS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/sa-sanush/",
    testId: "hero-linkedin-link",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={SOCIAL_ICON_CLASS}
      >
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="3"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M8 11v5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx="8" cy="8" r="0.85" fill="currentColor" />
        <path
          d="M12 16v-5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M16 16v-3a2 2 0 0 0-4 0"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    ),
  },
  {
    label: "GitHub",
    href: "https://github.com/SA-Sanush",
    testId: "hero-github-link",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={SOCIAL_ICON_CLASS}
      >
        <path
          d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M9 18c-4.51 2-5-2-7-2"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    ),
  },
] as const;

const PROBE_FONT_PX = 100;

const SIDE_FIELD_GRID_CLASS =
  "w-full md:grid md:grid-cols-[1fr_clamp(293px,37.7vw,419px)_1fr] md:items-center md:gap-0 xl:grid-cols-[1fr_clamp(377px,min(67.1vh,37.7vw),650px)_1fr]";

interface Act01HeroProps {
  revealStarted: boolean;
  handoffFromCurtain: boolean;
  prefersReducedMotion: boolean;
  isMobile: boolean;
  onNavigate?: (href: string) => void;
}

/**
 * Page 1 Gallery Centerpiece Hero (`150vh` desktop sticky scroll-out track -> `100dvh` stage).
 * Stacks `DESIGN ENGINEER` (`z-0`), taller overlapping bottom-anchored cutout (`z-10`),
 * aligned upper-mid bio & lifted right `Oswald` metadata stack (`z-20`), and
 * bottom-baseline split with LinkedIn/GitHub icons left and `Selected work ↓` right (`z-20`).
 */
export function Act01Hero({
  revealStarted,
  handoffFromCurtain,
  prefersReducedMotion: prefersReducedMotionProp,
  isMobile,
  onNavigate,
}: Act01HeroProps) {
  const trackRef = useRef<HTMLElement | null>(null);
  const mastheadWrapRef = useRef<HTMLHeadingElement | null>(null);
  const mastheadProbeRef = useRef<HTMLSpanElement | null>(null);
  const fontsSettledRef = useRef<boolean>(false);
  const [fittedFontPx, setFittedFontPx] = useState<number | null>(null);

  const framerReducedMotion = useReducedMotion();
  const prefersReducedMotion = Boolean(framerReducedMotion) || prefersReducedMotionProp;
  const shouldAnimateEntrance = !prefersReducedMotion && handoffFromCurtain;
  const disableScrollScrub = prefersReducedMotion || isMobile;

  // Responsive, silky spring across 32vh sticky travel so Hero glides smoothly into Page 2 without lag.
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.8,
  });

  // Headline (z-0): lifts smoothly behind portrait and clears cleanly before unpinning.
  const headlineScrollY = useTransform(smoothScroll, [0, 0.92], [0, -48], { clamp: true });
  const headlineScrollOpacity = useTransform(smoothScroll, [0.28, 0.96], [1, 0], { clamp: true });

  // Sculptural arch backdrop (z-[5]): subtle upward drift & fade before unpin.
  const backdropScrollY = useTransform(smoothScroll, [0, 0.92], [0, -28], { clamp: true });
  const backdropScrollOpacity = useTransform(smoothScroll, [0.26, 0.94], [1, 0], { clamp: true });

  // Portrait cutout (z-10): heavier anchor fading out smoothly before unpinning.
  const portraitScrollY = useTransform(smoothScroll, [0, 0.92], [0, -18], { clamp: true });
  const portraitScrollScale = useTransform(smoothScroll, [0, 0.92], [1, 1.03], { clamp: true });
  const portraitScrollOpacity = useTransform(smoothScroll, [0.28, 0.94], [1, 0], { clamp: true });

  // Left stack & right CTA (z-20): float upward and clear before unpinning.
  const lowerColsScrollY = useTransform(smoothScroll, [0, 0.88], [0, -28], { clamp: true });
  const lowerColsScrollOpacity = useTransform(smoothScroll, [0.2, 0.88], [1, 0], { clamp: true });

  // Fit `DESIGN ENGINEER` edge-to-edge cleanly once active font metrics have settled.
  const fitMastheadToWidth = useCallback(() => {
    const wrap = mastheadWrapRef.current;
    const probe = mastheadProbeRef.current;
    if (!wrap || !probe) return;

    const fontSet = typeof document !== "undefined" ? document.fonts : undefined;
    const barlowReady =
      !fontSet ||
      typeof fontSet.check !== "function" ||
      fontSet.check(`800 ${PROBE_FONT_PX}px "Barlow Condensed"`);

    if (!barlowReady && !prefersReducedMotion && !fontsSettledRef.current) {
      return;
    }

    const targetWidth = wrap.clientWidth;
    const probeWidth = probe.getBoundingClientRect().width;
    const scaleMaxPx = parseFloat(getComputedStyle(wrap).fontSize) || 324;
    if (targetWidth <= 0 || probeWidth <= 0) return;

    const containerFitPx = (PROBE_FONT_PX * targetWidth * 0.996) / probeWidth;
    const nextPx =
      Math.floor(Math.min(scaleMaxPx, containerFitPx) * 100) / 100;

    setFittedFontPx((prev) =>
      prev !== null && Math.abs(prev - nextPx) < 0.25 ? prev : nextPx,
    );
  }, [prefersReducedMotion]);

  useLayoutEffect(() => {
    fitMastheadToWidth();

    const wrap = mastheadWrapRef.current;
    const observer =
      typeof ResizeObserver !== "undefined" && wrap
        ? new ResizeObserver(() => {
            fitMastheadToWidth();
          })
        : null;
    if (wrap && observer) {
      observer.observe(wrap);
    }

    const fontSet = typeof document !== "undefined" ? document.fonts : undefined;
    let cancelled = false;
    const handleFontsDone = () => {
      if (!cancelled) {
        fontsSettledRef.current = true;
        fitMastheadToWidth();
      }
    };

    if (fontSet) {
      fontSet.ready.then(handleFontsDone).catch(handleFontsDone);
      if (typeof fontSet.load === "function") {
        fontSet
          .load(`800 ${PROBE_FONT_PX}px "Barlow Condensed"`)
          .then(handleFontsDone)
          .catch(() => {});
      }
      fontSet.addEventListener?.("loadingdone", handleFontsDone);
    } else {
      fontsSettledRef.current = true;
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      fontSet?.removeEventListener?.("loadingdone", handleFontsDone);
    };
  }, [fitMastheadToWidth, revealStarted]);

  const handleSelectedWorkClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (onNavigate) {
        e.preventDefault();
        onNavigate("#works");
      }
    },
    [onNavigate],
  );

  const lowerScrollStyle = disableScrollScrub
    ? { y: 0, opacity: 1 }
    : { y: lowerColsScrollY, opacity: lowerColsScrollOpacity };

  const lowerRevealAnimation = {
    initial: shouldAnimateEntrance ? { opacity: 0, y: 12 } : false,
    animate: shouldAnimateEntrance
      ? revealStarted
        ? { opacity: 1, y: 0 }
        : { opacity: 0, y: 12 }
      : { opacity: 1, y: 0 },
    transition: shouldAnimateEntrance
      ? {
          duration: 0.7,
          delay: revealStarted ? 0.3 : 0,
          ease: [0.16, 1, 0.3, 1] as const,
        }
      : { duration: 0 },
  } as const;

  return (
    <section
      ref={trackRef}
      data-testid="act01-track"
      aria-label="Hero, Design Engineer"
      className={`relative h-auto min-h-[100svh] w-full overflow-clip bg-[#F3F1EC] ${
        prefersReducedMotion ? "overflow-hidden" : "md:h-[132vh]"
      }`}
    >
      <div
        data-testid="act01-sticky"
        className={`relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-[#F3F1EC] px-[24px] pb-0 pt-[72px] md:px-[48px] lg:pt-[80px] ${
          prefersReducedMotion
            ? ""
            : "md:sticky md:top-0 md:h-[100dvh]"
        }`}
      >
        {/* Subtle 2% static monochrome film grain across pure Warm Limestone */}
        <div
          aria-hidden="true"
          className="obsidian-grain pointer-events-none absolute inset-0 z-0"
        />

        {/* 1. Top Band (`z-0`): Full-width edge-to-edge DESIGN ENGINEER masthead behind cutout curls */}
        <h1
          ref={mastheadWrapRef}
          data-testid="hero-headline"
          className={`relative z-0 m-0 mt-[16px] w-full select-text overflow-x-clip font-masthead text-h1 font-extrabold uppercase leading-[0.85] tracking-[-0.02em] text-[#111110] ${
            !revealStarted ? "invisible" : ""
          }`}
        >
          {/* Offscreen-invisible fixed-size probe for deterministic edge-to-edge width scaling */}
          <span
            ref={mastheadProbeRef}
            aria-hidden="true"
            className="pointer-events-none invisible absolute left-0 top-0 -z-10 whitespace-nowrap font-masthead text-[100px] font-extrabold uppercase leading-[0.85] tracking-[-0.02em]"
          >
            DESIGN ENGINEER
          </span>

          <motion.span
            data-testid="hero-line-1"
            style={
              disableScrollScrub
                ? { y: 0, opacity: 1 }
                : { y: headlineScrollY, opacity: headlineScrollOpacity }
            }
            className="block w-full"
          >
            <span className="block py-[4px]">
              <span
                data-testid="hero-masthead-text"
                style={
                  fittedFontPx !== null ? { fontSize: `${fittedFontPx}px` } : undefined
                }
                className="inline-block whitespace-nowrap text-left text-[min(var(--text-h1),calc((100vw-48px)*0.165))] leading-[0.95] tracking-[-0.02em] md:text-[min(var(--text-h1),calc((100vw-96px)*0.165))]"
              >
                {Array.from("DESIGN ENGINEER").map((ch, idx) =>
                  ch === " " ? (
                    <span key={`space-${idx}`}>{"\u00A0"}</span>
                  ) : (
                    <span
                      key={`${ch}-${idx}`}
                      className="inline-block overflow-hidden py-[0.03em] align-top"
                    >
                      <motion.span
                        initial={
                          shouldAnimateEntrance ? { y: "-108%" } : false
                        }
                        animate={
                          !shouldAnimateEntrance || revealStarted
                            ? { y: "0%" }
                            : { y: "-108%" }
                        }
                        transition={
                          shouldAnimateEntrance
                            ? {
                                duration: 1.55,
                                delay: revealStarted ? 0.08 + idx * 0.042 : 0,
                                ease: [0.22, 1, 0.36, 1],
                              }
                            : { duration: 0 }
                        }
                        className="inline-block will-change-transform"
                      >
                        {ch}
                      </motion.span>
                    </span>
                  ),
                )}
              </span>
            </span>
          </motion.span>
        </h1>

        {/* 2 & 3. Lower Stage (`z-20`): Upper-mid aligned bio + right Oswald stack, bottom-baseline split for socials left & CTA right */}
        <div
          data-testid="hero-lower-stage"
          className="relative z-20 mt-[24px] flex w-full flex-col md:mt-0 md:flex-1 md:justify-between"
        >
          {/* Upper-mid aligned split centered cleanly within left & right side fields */}
          <div className={`flex flex-col items-start gap-[20px] md:my-auto ${SIDE_FIELD_GRID_CLASS}`}>
            {/* Mid-Left Column — bio paragraph centered within left side field */}
            <motion.div
              data-testid="hero-left-col"
              style={lowerScrollStyle}
              className="w-full md:col-start-1 md:w-auto md:justify-self-center"
            >
              <motion.div
                initial={shouldAnimateEntrance ? { opacity: 0, y: 20 } : false}
                animate={
                  shouldAnimateEntrance
                    ? revealStarted
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 20 }
                    : { opacity: 1, y: 0 }
                }
                transition={
                  shouldAnimateEntrance
                    ? {
                        duration: 0.75,
                        delay: revealStarted ? 0.18 : 0,
                        ease: APPLE_SETTLE,
                      }
                    : { duration: 0 }
                }
              >
                <p
                  data-testid="hero-positioning"
                  className="m-0 max-w-[30ch] font-sans text-body-1 font-normal leading-[1.35] text-[#111110] md:max-w-[11.5rem] lg:max-w-[15rem] xl:max-w-[19rem] 2xl:max-w-[clamp(24rem,24vw,28rem)]"
                >
                  Creative frontend engineer and product designer building
                  interactive web, 3D, and full-stack software for ambitious
                  brands and product teams.
                </p>
              </motion.div>
            </motion.div>

            {/* Mid-Right Column — lifted left-aligned Oswald stack centered within right side field */}
            <motion.div
              data-testid="hero-right-stack"
              style={lowerScrollStyle}
              className="w-full md:col-start-3 md:w-auto md:justify-self-center"
            >
              <motion.div
                initial={shouldAnimateEntrance ? { opacity: 0, y: 16 } : false}
                animate={
                  shouldAnimateEntrance
                    ? revealStarted
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 16 }
                    : { opacity: 1, y: 0 }
                }
                transition={
                  shouldAnimateEntrance
                    ? {
                        duration: 0.72,
                        delay: revealStarted ? 0.22 : 0,
                        ease: APPLE_SETTLE,
                      }
                    : { duration: 0 }
                }
                className="flex flex-col items-start"
              >
                <ul
                  aria-label="Core disciplines"
                  data-testid="hero-disciplines"
                  className="m-0 grid list-none grid-cols-2 gap-[8px] p-0 font-meta text-discipline font-medium uppercase leading-[1.35] tracking-[0.08em] text-[#111110] md:flex md:flex-col md:gap-[8px]"
                >
                  {DISCIPLINES.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <motion.span
                  data-testid="hero-location"
                  initial={shouldAnimateEntrance ? { opacity: 0, y: 12 } : false}
                  animate={
                    shouldAnimateEntrance
                      ? revealStarted
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 12 }
                      : { opacity: 1, y: 0 }
                  }
                  transition={
                    shouldAnimateEntrance
                      ? {
                          duration: 0.68,
                          delay: revealStarted ? 0.28 : 0,
                          ease: APPLE_SETTLE,
                        }
                      : { duration: 0 }
                  }
                  className="meta-label mt-[16px] block text-[#C85A32]"
                >
                  BASED IN KERALA
                </motion.span>
              </motion.div>
            </motion.div>
          </div>

          {/* Bottom Baseline Split — Social icons centered in left field, `Selected work ↓` centered in right field */}
          <div
            data-testid="hero-action-row"
            className={`mt-[24px] mb-[16px] flex items-center justify-between md:mt-0 md:mb-0 md:pb-[clamp(44px,7.5vh,88px)] ${SIDE_FIELD_GRID_CLASS}`}
          >
            <motion.div
              data-testid="hero-social-col"
              style={lowerScrollStyle}
              className="md:col-start-1 md:justify-self-center"
            >
              <motion.div
                {...lowerRevealAnimation}
                data-testid="hero-social-links"
                className="flex min-h-[44px] items-center gap-[24px]"
              >
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.testId}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={item.testId}
                    aria-label={item.label}
                    className='relative inline-flex items-center justify-center text-[#111110] transition-[color,opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-70 hover:-translate-y-[2px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110] motion-reduce:transition-none motion-reduce:hover:translate-y-0 after:absolute after:-inset-[10px] after:content-[""]'
                  >
                    {item.icon}
                  </a>
                ))}
              </motion.div>
            </motion.div>

            <motion.div
              data-testid="hero-right-col"
              style={lowerScrollStyle}
              className="shrink-0 md:col-start-3 md:justify-self-center"
            >
              <motion.div {...lowerRevealAnimation}>
                <a
                  href="#works"
                  data-testid="selected-work-link"
                  onClick={handleSelectedWorkClick}
                  className="group inline-flex min-h-[44px] items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110]"
                >
                  <span className="inline-flex items-center gap-[8px] whitespace-nowrap border-b border-[#111110] pb-[4px] font-sans text-button font-medium leading-none tracking-[-0.01em] text-[#111110]">
                    <span>Selected work</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                    >
                      ↓
                    </span>
                  </span>
                </a>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Non-circular, non-arch organic sculptural backdrop (`z-[5]`) behind portrait */}
        <HeroBackdropVector
          revealStarted={revealStarted}
          shouldAnimateEntrance={shouldAnimateEntrance}
          disableScrollScrub={disableScrollScrub}
          scrollY={backdropScrollY}
          scrollOpacity={backdropScrollOpacity}
        />

        {/* 4. Center Bottom-Anchored Overlapping Cutout (`z-10`, `bottom: 0`, top curls meet DESIGN ENGINEER edge) */}
        <motion.div
          data-testid="hero-portrait-scroll"
          style={
            disableScrollScrub
              ? { y: 0, scale: 1, opacity: 1, transformOrigin: "bottom center" }
              : {
                  y: portraitScrollY,
                  scale: portraitScrollScale,
                  opacity: portraitScrollOpacity,
                  transformOrigin: "bottom center",
                }
          }
          className="pointer-events-none relative z-10 mx-auto mt-auto mb-0 flex w-[82vw] max-w-[340px] origin-bottom justify-center pt-[32px] select-none md:absolute md:bottom-0 md:left-1/2 md:mt-0 md:w-auto md:max-w-none md:-translate-x-1/2 md:pt-0"
        >
          <motion.div
            data-testid="hero-portrait-mask"
            style={{ transformOrigin: "bottom center" }}
            initial={
              shouldAnimateEntrance ? { y: 56, opacity: 0 } : false
            }
            animate={
              shouldAnimateEntrance
                ? revealStarted
                  ? { y: 0, opacity: 1 }
                  : { y: 56, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={
              shouldAnimateEntrance
                ? {
                    duration: 0.85,
                    delay: revealStarted ? 0.12 : 0,
                    ease: APPLE_SETTLE,
                  }
                : { duration: 0 }
            }
            className="w-full md:w-auto"
          >
            <img
              data-testid="hero-portrait-img"
              src={HERO_PORTRAIT_PATH}
              alt="Monochrome cutout portrait of Sanush"
              width={1024}
              height={977}
              decoding="sync"
              fetchPriority="high"
              style={{ filter: "contrast(1.02) sepia(0.04)" }}
              className="block h-auto w-full object-contain object-bottom will-change-transform md:h-[clamp(280px,36vw,400px)] xl:h-[clamp(360px,min(64vh,36vw),620px)] md:w-auto"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
