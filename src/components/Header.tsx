import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import type { IntroPhase } from "./LoadingScreen";
import { APPLE_EASE, APPLE_MICRO } from "../lib/motion";

const EMAIL_ADDRESS = "sasanush86@gmail.com";
const COPY_RESET_MS = 1800;
const SCROLL_BACKDROP_THRESHOLD_PX = 32;

const NAV_ITEMS = [
  { label: "WORKS", href: "#works" },
  { label: "ABOUT", href: "#about" },
  { label: "CONTACT", href: "#contact" },
] as const;

interface HeaderProps {
  phase: IntroPhase;
  handoffFromCurtain: boolean;
  prefersReducedMotion: boolean;
  revealStarted: boolean;
  onHandoffComplete?: () => void;
  onNavigate?: (href: string) => void;
}

function copyTextFallback(value: string): boolean {
  if (typeof document === "undefined") return false;
  const previousActive =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const area = document.createElement("textarea");
  try {
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
    previousActive?.focus({ preventScroll: true });
  }
}

interface EmailCopyButtonProps {
  copied: boolean;
  prefersReducedMotion: boolean;
  onCopy: () => void;
  testId?: string;
}

function EmailCopyButton({
  copied,
  prefersReducedMotion,
  onCopy,
  testId,
}: EmailCopyButtonProps) {
  return (
    <button
      type="button"
      data-testid={testId}
      data-copied={copied ? "true" : "false"}
      onClick={onCopy}
      aria-label={`Copy email address ${EMAIL_ADDRESS}`}
      className="group inline-flex min-h-[44px] cursor-pointer items-center gap-[8px] whitespace-nowrap font-sans text-link font-medium leading-none tracking-[0.02em] text-[#111110] transition-[color,opacity] duration-200 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110] motion-reduce:transition-none"
    >
      <span>{EMAIL_ADDRESS}</span>
      <span
        aria-hidden="true"
        className="inline-grid h-[16px] w-[16px] shrink-0 place-items-center xl:h-[18px] xl:w-[18px]"
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={copied ? "check" : "copy"}
            data-testid={
              testId ? `${testId}-${copied ? "check" : "copy"}-icon` : undefined
            }
            className="col-start-1 row-start-1 inline-flex h-full w-full items-center justify-center"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.16, ease: APPLE_EASE }}
          >
            {copied ? (
              <svg viewBox="0 0 18 18" fill="none" className="h-full w-full">
                <path
                  d="M3.75 9.5L7.25 13L14.25 5.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 18 18"
                fill="none"
                className="h-full w-full transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
              >
                <rect
                  x="6.5"
                  y="6.5"
                  width="9"
                  height="9"
                  rx="1.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d="M4.5 11.5H3.75A1.25 1.25 0 0 1 2.5 10.25V3.75A1.25 1.25 0 0 1 3.75 2.5H10.25A1.25 1.25 0 0 1 11.5 3.75V4.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}

interface MobileNavDrawerProps {
  prefersReducedMotion: boolean;
  emailCopied: boolean;
  onLinkClick: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
  onCopyEmail: () => void;
}

function MobileNavDrawer({
  prefersReducedMotion,
  emailCopied,
  onLinkClick,
  onCopyEmail,
}: MobileNavDrawerProps) {
  // useIsPresent flips synchronously on exit so exited drawer stays non-interactive & inert.
  const isPresent = useIsPresent();

  return (
    <motion.nav
      id="mobile-nav-drawer"
      aria-label="Mobile navigation"
      inert={!isPresent}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: APPLE_EASE }}
      className={`${
        isPresent ? "pointer-events-auto" : "pointer-events-none"
      } fixed inset-x-0 top-[72px] bottom-0 z-50 overflow-y-auto overscroll-contain bg-[#F3F1EC] px-[24px] py-[28px] md:hidden`}
    >
      <ul className="m-0 flex list-none flex-col gap-[4px] p-0">
        {NAV_ITEMS.map((item) => (
          <li key={item.label}>
            <a
              href={item.href}
              onClick={(e) => onLinkClick(e, item.href)}
              className="flex min-h-[44px] items-center justify-between font-sans text-link font-medium uppercase tracking-[0.08em] text-[#111110] transition-opacity duration-200 hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110] motion-reduce:transition-none"
            >
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-[12px] pt-[8px]">
        <EmailCopyButton
          copied={emailCopied}
          prefersReducedMotion={prefersReducedMotion}
          onCopy={onCopyEmail}
          testId="mobile-copy-email-btn"
        />
      </div>
    </motion.nav>
  );
}

/**
 * Persistent Fixed Header (`h-[72px] lg:h-[80px]`, `z-40`, `z-[60]` during curtain handoff).
 * Receives `layoutId="brand-mark"` for `SANUSH` (`clamp(24px,1.6vw,32px)`), centers `WORKS / ABOUT / RESUME`,
 * exposes a single borderless copy-email `<button>` (`sasanush86@gmail.com` + icon) using `--text-link`, and uses an overlay drawer < 768px.
 */
export function Header({
  phase,
  handoffFromCurtain,
  prefersReducedMotion,
  revealStarted,
  onHandoffComplete,
  onNavigate,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  const isIntroActive = phase !== "done";
  const showHeaderWordmark = phase === "revealing" || phase === "done";
  const shouldAnimateEntrance = !prefersReducedMotion && handoffFromCurtain;
  const isDrawerOpen = mobileMenuOpen && !isIntroActive;
  const navInteractive = revealStarted && !isIntroActive;

  const revealMotionProps = {
    inert: !navInteractive,
    "aria-hidden": !navInteractive,
    initial: shouldAnimateEntrance ? { opacity: 0, y: -14 } : false,
    animate: shouldAnimateEntrance
      ? revealStarted
        ? { opacity: 1, y: 0 }
        : { opacity: 0, y: -14 }
      : { opacity: 1, y: 0 },
    transition: shouldAnimateEntrance
      ? { duration: 0.9, delay: revealStarted ? 6.32 : 0, ease: [0.32, 0, 0.18, 1] as const }
      : { duration: 0 },
  } as const;

  // Monitor scrollY > 32px to reveal the subtle legibility gradient smoothly.
  useEffect(() => {
    const updateScrollState = () => {
      const next = window.scrollY > SCROLL_BACKDROP_THRESHOLD_PX;
      setHasScrolled((prev) => (prev === next ? prev : next));
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateScrollState);
    };
  }, []);

  // Track active section (#works, #about, #contact) deterministically via viewport probe line.
  // Returns null while viewing Hero.
  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const probeY = Math.max(120, Math.min(window.innerHeight * 0.36, 320));
      const atPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 80;
      let next: string | null = null;

      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const contactRect = contactEl.getBoundingClientRect();
        if (
          contactRect.top <= window.innerHeight * 0.6 ||
          (atPageBottom && contactRect.top < window.innerHeight)
        ) {
          next = "#contact";
        }
      }

      if (!next) {
        for (const id of ["works", "about"] as const) {
          const el = document.getElementById(id);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom > probeY) {
            next = `#${id}`;
            break;
          }
        }
      }

      setActiveSection((prev) => (prev === next ? prev : next));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  // Track mount status & clean up any active clipboard confirmation timeout on unmount.
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
    };
  }, []);

  // Close mobile menu cleanly if intro restarts or completes transitions.
  useEffect(() => {
    if (isIntroActive && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  }, [isIntroActive, mobileMenuOpen]);

  // Close mobile drawer on Escape, outside click/tap, or desktop resize.
  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isDrawerOpen]);

  const handleLinkClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setMobileMenuOpen(false);
      if (onNavigate) {
        e.preventDefault();
        onNavigate(href);
      }
    },
    [onNavigate],
  );

  const handleCopyEmail = useCallback(async () => {
    let copied = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copied = copyTextFallback(EMAIL_ADDRESS);
    }

    if (!isMountedRef.current || !copied) {
      return;
    }

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setEmailCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      if (isMountedRef.current) {
        setEmailCopied(false);
      }
      copyTimerRef.current = null;
    }, COPY_RESET_MS);
  }, []);

  const handleHeaderBlur = useCallback(
    (e: React.FocusEvent<HTMLElement>) => {
      if (
        isDrawerOpen &&
        !e.currentTarget.contains(e.relatedTarget as Node | null)
      ) {
        setMobileMenuOpen(false);
      }
    },
    [isDrawerOpen],
  );

  return (
    <header
      ref={headerRef}
      onBlur={handleHeaderBlur}
      data-testid="site-header"
      data-scrolled={hasScrolled ? "true" : "false"}
      className={`pointer-events-none fixed inset-x-0 top-0 ${
        phase === "revealing" ? "z-[60]" : "z-50"
      }`}
    >
      {/* Screen-reader live announcement only on successful copy, silent on reset */}
      <span
        data-testid="copy-email-live"
        className="sr-only"
        aria-live="polite"
      >
        {emailCopied ? "Email copied" : ""}
      </span>

      {/* Subtle top scroll feather below the solid #F3F1EC header bar once scrollY > 32px */}
      <div
        aria-hidden="true"
        data-testid="header-scroll-gradient"
        className={`pointer-events-none absolute inset-x-0 top-[72px] h-[14px] bg-gradient-to-b from-[#F3F1EC] to-transparent transition-opacity duration-300 motion-reduce:transition-none lg:top-[80px] ${
          hasScrolled && !isIntroActive ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Fixed non-jumpy bar (72px mobile/tablet, 80px desktop) with solid #F3F1EC occlusion once intro completes */}
      <div
        className={`relative mx-auto flex h-[72px] w-full max-w-[1920px] items-center justify-between px-6 transition-colors duration-200 motion-reduce:transition-none md:grid md:grid-cols-[1fr_auto_1fr] md:gap-x-[16px] md:px-12 lg:h-[80px] lg:px-16 ${
          isIntroActive ? "bg-transparent" : "bg-[#F3F1EC]"
        }`}
      >
        {/* Left: SANUSH wordmark receiving layoutId="brand-mark" */}
        <div
          inert={isIntroActive}
          aria-hidden={isIntroActive}
          className="md:justify-self-start"
        >
          {showHeaderWordmark ? (
            <a
              href="#top"
              onClick={(e) => handleLinkClick(e, "#top")}
              aria-label="Sanush, Portfolio Home"
              className={`inline-flex min-h-[44px] min-w-[44px] -ml-[8px] items-center px-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110] ${
                isIntroActive ? "pointer-events-none" : "pointer-events-auto"
              }`}
            >
              <motion.span
                data-testid="header-wordmark"
                initial={shouldAnimateEntrance ? { opacity: 0, y: -14 } : false}
                animate={
                  shouldAnimateEntrance
                    ? revealStarted
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -14 }
                    : { opacity: 1, y: 0 }
                }
                transition={{
                  duration: shouldAnimateEntrance ? 0.9 : 0,
                  delay: shouldAnimateEntrance && revealStarted ? 6.32 : 0,
                  ease: [0.32, 0, 0.18, 1],
                }}
                onAnimationComplete={() => {
                  if (phase === "revealing" && handoffFromCurtain) {
                    onHandoffComplete?.();
                  }
                }}
                className="brand-wordmark inline-block whitespace-nowrap"
              >
                SANUSH
              </motion.span>
            </a>
          ) : (
            <div
              aria-hidden="true"
              className="inline-flex min-h-[44px] min-w-[44px] -ml-[8px] items-center px-[8px]"
            >
              <span className="brand-wordmark invisible inline-block whitespace-nowrap">
                SANUSH
              </span>
            </div>
          )}
        </div>

        {/* Center: Primary Navigation (Desktop >= 768px) */}
        <motion.nav
          aria-label="Primary navigation"
          {...revealMotionProps}
          className={`hidden md:flex md:justify-self-center items-center md:gap-[24px] lg:gap-[32px] ${
            navInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          {NAV_ITEMS.map((item, idx) => {
            const isActive = activeSection === item.href;
            return (
              <motion.a
                key={item.label}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                initial={shouldAnimateEntrance ? { opacity: 0, y: -12 } : false}
                animate={
                  shouldAnimateEntrance
                    ? revealStarted
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: -12 }
                    : { opacity: 1, y: 0 }
                }
                transition={
                  shouldAnimateEntrance
                    ? {
                        duration: 0.9,
                        delay: revealStarted ? 6.4 + idx * 0.06 : 0,
                        ease: [0.32, 0, 0.18, 1],
                      }
                    : { duration: 0 }
                }
                className={`group relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center whitespace-nowrap font-sans text-link font-medium uppercase leading-none tracking-[0.08em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110] motion-reduce:transition-none ${
                  isActive ? "text-[#C85A32]" : "text-[#111110] hover:text-[#C85A32]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] origin-left scale-x-0 bg-[#111110] transition-transform duration-250 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                />
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "header-active-underline"}
                    aria-hidden="true"
                    transition={{ duration: 0.28, ease: APPLE_MICRO }}
                    className="pointer-events-none absolute inset-x-0 bottom-[9px] h-[1px] bg-[#C85A32]"
                  />
                )}
              </motion.a>
            );
          })}
        </motion.nav>

        {/* Far Right: Single borderless copy-email button with icon (Desktop >= 768px) */}
        <motion.div
          {...revealMotionProps}
          className={`hidden md:flex md:justify-self-end items-center ${
            navInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <EmailCopyButton
            copied={emailCopied}
            prefersReducedMotion={prefersReducedMotion}
            onCopy={handleCopyEmail}
            testId="copy-email-btn"
          />
        </motion.div>

        {/* Mobile Right Action Row (< 768px): Direct EMAIL + MENU overlay trigger */}
        <motion.div
          {...revealMotionProps}
          className={`flex items-center gap-[16px] md:hidden ${
            navInteractive ? "pointer-events-auto" : "pointer-events-none"
          }`}
        >
          <a
            href={`mailto:${EMAIL_ADDRESS}`}
            data-testid="mobile-email-link"
            aria-label={`Email ${EMAIL_ADDRESS}`}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-sans text-link font-medium uppercase leading-none tracking-[0.06em] text-[#4A4844] transition-colors duration-200 hover:text-[#111110] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110] motion-reduce:transition-none"
          >
            EMAIL
          </a>

          <button
            ref={mobileTriggerRef}
            type="button"
            data-testid="mobile-menu-trigger"
            aria-expanded={isDrawerOpen}
            aria-controls={isDrawerOpen ? "mobile-nav-drawer" : undefined}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex min-h-[44px] min-w-[44px] -mr-[8px] cursor-pointer items-center justify-end px-[8px] font-sans text-link font-medium uppercase leading-none tracking-[0.06em] text-[#111110] transition-opacity duration-200 hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111110] motion-reduce:transition-none"
          >
            {isDrawerOpen ? "CLOSE" : "MENU"}
          </button>
        </motion.div>
      </div>

      {/* Overlay mobile drawer positioned cleanly below fixed 64px bar so header height never jumps */}
      <AnimatePresence>
        {isDrawerOpen && (
          <MobileNavDrawer
            prefersReducedMotion={prefersReducedMotion}
            emailCopied={emailCopied}
            onLinkClick={handleLinkClick}
            onCopyEmail={handleCopyEmail}
          />
        )}
      </AnimatePresence>
    </header>
  );
}
