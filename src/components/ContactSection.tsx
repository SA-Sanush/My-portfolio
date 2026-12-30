import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { APPLE_EASE } from "../lib/motion";
import {
  EditorialLineReveal,
  EyebrowReveal,
  MagneticUnderlineLink,
} from "./motion/TextPrimitives";
import { PosterMasthead } from "./PosterMasthead";

const EMAIL_ADDRESS = "sasanush86@gmail.com";
const COPY_RESET_MS = 1800;

interface ContactSectionProps {
  id?: string;
  className?: string;
  insideModal?: boolean;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function ContactSection({
  id,
  className = "",
  insideModal = false,
  scrollContainerRef,
}: ContactSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok && typeof document !== "undefined") {
      const area = document.createElement("textarea");
      try {
        area.value = EMAIL_ADDRESS;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-9999px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      } finally {
        area.remove();
      }
    }

    if (ok) {
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, COPY_RESET_MS);
    }
  }, []);

  const isDarkSurface = insideModal;
  const inkTextClass = isDarkSurface ? "text-[#F3F1EC]" : "text-[#111110]";
  const underlineBgClass = isDarkSurface ? "bg-[#F3F1EC]" : "bg-[#111110]";
  const focusOutlineClass = isDarkSurface
    ? "focus-visible:outline-[#F3F1EC]"
    : "focus-visible:outline-[#111110]";
  const titleGradient = isDarkSurface
    ? "linear-gradient(125deg, #F3F1EC 0%, #E5DEC9 42%, #D4883A 76%, #C85A32 100%)"
    : "linear-gradient(125deg, #181715 0%, #3A2A22 52%, #C85A32 100%)";

  const content = (
    <div className="mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16">
      {/* Full-Width Monumental Poster Masthead */}
      <PosterMasthead
        title="GET IN TOUCH"
        testId={insideModal ? "inspection-contact-heading" : "contact-section-heading"}
        colorClass={inkTextClass}
        sizeClass="text-[clamp(44px,12.5vw,230px)]"
        fitToContainer
        maxFontPx={230}
        gradient={titleGradient}
        scrollContainerRef={scrollContainerRef}
      />

      {/* Symmetrical Two-Column Poster Anchors */}
      <div className="relative mt-12 grid grid-cols-1 gap-y-10 md:mt-16 md:grid-cols-2 md:items-end md:gap-x-12">
        {/* Left Anchor: Editorial Invite + Location */}
        <div className="flex flex-col items-start">
          <EditorialLineReveal delay={0.08}>
            <p
              className={`m-0 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.38] ${inkTextClass}`}
            >
              Based in Kerala, open to remote and product engineering roles.
            </p>
          </EditorialLineReveal>

          <EyebrowReveal delay={0.14}>
            <a
              href={`mailto:${EMAIL_ADDRESS}`}
              className={`meta-label mt-8 inline-block tracking-[0.1em] ${
                isDarkSurface ? "text-[#EA7B52]" : "text-[#9E4428]"
              } hover:underline`}
            >
              {EMAIL_ADDRESS}
            </a>
          </EyebrowReveal>
        </div>

        {/* Right Anchor: Symmetrical Email Copy & Profile Links */}
        <div className="flex flex-col items-start md:items-end">
          <MagneticUnderlineLink
            as="button"
            type="button"
            data-testid={insideModal ? "inspection-copy-email-btn" : "contact-copy-email-btn"}
            data-copied={copied ? "true" : "false"}
            onClick={handleCopy}
            aria-label={`Copy email address ${EMAIL_ADDRESS}`}
            underlineColorClass={underlineBgClass}
            className={`items-center gap-[10px] font-sans text-button font-normal leading-none ${inkTextClass} transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 ${focusOutlineClass}`}
          >
            <span>{EMAIL_ADDRESS}</span>
            <span aria-hidden="true" className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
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
                  className="h-full w-full transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] motion-reduce:transition-none"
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
            </span>
          </MagneticUnderlineLink>
          <span className="sr-only" aria-live="polite">
            {copied ? "Email copied" : ""}
          </span>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <MagneticUnderlineLink
              href="https://www.linkedin.com/in/sa-sanush/"
              target="_blank"
              rel="noopener noreferrer"
              underlineColorClass={underlineBgClass}
              className={`font-sans text-link font-normal ${inkTextClass} transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 ${focusOutlineClass}`}
            >
              <span>LinkedIn</span>
              <span aria-hidden="true">↗</span>
            </MagneticUnderlineLink>
            <MagneticUnderlineLink
              href="https://github.com/SA-Sanush"
              target="_blank"
              rel="noopener noreferrer"
              underlineColorClass={underlineBgClass}
              className={`font-sans text-link font-normal ${inkTextClass} transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 ${focusOutlineClass}`}
            >
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </MagneticUnderlineLink>
          </div>
        </div>
      </div>
    </div>
  );

  if (insideModal) {
    return (
      <section
        aria-label="Contact Sanush"
        data-testid="inspection-contact-section"
        className={`w-full bg-[#181715] py-16 text-[#F3F1EC] md:py-24 ${className}`}
      >
        {content}
      </section>
    );
  }

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-label="Contact Sanush"
      data-testid="act05-contact"
      className={`relative w-full scroll-mt-[72px] bg-[#F3F1EC] py-16 pb-20 text-[#111110] outline-none md:py-24 md:pb-24 lg:py-28 lg:pb-28 lg:scroll-mt-[80px] ${className}`}
    >
      <div
        aria-hidden="true"
        className="obsidian-grain pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        style={{
          background:
            "linear-gradient(to bottom, rgba(24, 23, 21, 0.14) 0%, rgba(24, 23, 21, 0) 100%)",
        }}
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-6 md:h-8"
      />
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.85, ease: APPLE_EASE }
        }
        className="relative z-10"
      >
        {content}
      </motion.div>
    </section>
  );
}
