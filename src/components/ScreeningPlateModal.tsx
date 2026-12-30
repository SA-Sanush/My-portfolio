import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ScreeningProject } from "../data/screeningProjects";
import { ArchitecturalPlateArtwork } from "./ArchitecturalPlateArtwork";
import { ContactSection } from "./ContactSection";
import {
  EditorialLineReveal,
  EyebrowReveal,
  MagneticUnderlineLink,
  MaskedDisplayReveal,
} from "./motion/TextPrimitives";
import { ScreeningMonitor } from "./ScreeningMonitor";

interface ScreeningPlateModalProps {
  project: ScreeningProject | null;
  onClose: () => void;
}

export function ScreeningPlateModal({
  project,
  onClose,
}: ScreeningPlateModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const modalScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!project) return;

    const prevScrollLocked = document.documentElement.dataset.scrollLocked;
    document.documentElement.dataset.scrollLocked = "true";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (prevScrollLocked) {
        document.documentElement.dataset.scrollLocked = prevScrollLocked;
      } else {
        delete document.documentElement.dataset.scrollLocked;
      }
    };
  }, [project, onClose]);

  const briefSections = project
    ? [
        {
          id: "what",
          label: "WHAT I DID",
          body: project.whatIDid,
        },
        {
          id: "why",
          label: "WHY I DID IT",
          body: project.whyIDidIt,
        },
        {
          id: "how",
          label: "HOW I DID IT",
          body: project.howIDidIt,
        },
      ]
    : [];

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="screening-modal-backdrop"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: prefersReducedMotion ? 0 : 0.98,
              delay: prefersReducedMotion ? 0 : 0.38,
              ease: [0.32, 0, 0.18, 1],
            },
          }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.86, ease: [0.32, 0, 0.18, 1] }}
          className="fixed inset-0 z-50 bg-[#181715]/50 backdrop-blur-[4px] will-change-[opacity]"
        >
          <motion.div
            ref={modalScrollRef}
            key="screening-modal-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="screening-modal-title"
            data-testid="screening-modal-dialog"
            data-lenis-prevent=""
            data-lenis-prevent-wheel=""
            data-lenis-prevent-touch=""
            initial={
              prefersReducedMotion
                ? false
                : { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.98 }
            }
            animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
            exit={{
              clipPath: prefersReducedMotion
                ? "inset(0% 0% 0% 0%)"
                : "inset(100% 0% 0% 0%)",
              opacity: prefersReducedMotion ? 0 : 0.98,
              transition: {
                duration: prefersReducedMotion ? 0 : 1.42,
                delay: prefersReducedMotion ? 0 : 0.22,
                ease: [0.32, 0, 0.18, 1],
              },
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 1.82, ease: [0.32, 0, 0.18, 1] }
            }
            className="fixed inset-0 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F3F1EC] text-[#111110] will-change-[clip-path,opacity]"
          >
            {/* Subtle architectural terracotta leading edge rule during reveal */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: 1, opacity: [1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.92, ease: [0.32, 0, 0.18, 1] }}
                className="pointer-events-none sticky top-0 z-20 h-[2px] w-full origin-left bg-[#9E4428]"
              />
            )}

            <div
              aria-hidden="true"
              className="obsidian-grain pointer-events-none fixed inset-0"
            />

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: prefersReducedMotion ? 0 : 16,
                transition: { duration: prefersReducedMotion ? 0 : 0.48, ease: [0.32, 0, 0.18, 1] },
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 1.38, delay: 0.5, ease: [0.32, 0, 0.18, 1] }
              }
              className="relative z-10 mx-auto w-full max-w-[1920px] px-6 pt-6 pb-16 md:px-12 md:pt-8 md:pb-24 lg:px-16"
            >
            {/* 1. Top Two-Column Title / Brand Header */}
            <header className="grid grid-cols-1 items-stretch gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1.45fr)_minmax(240px,0.75fr)]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 md:block">
                  {project.provenance && (
                    <p className="m-0 font-meta text-meta font-medium uppercase tracking-[0.12em] text-[#9E4428] md:mb-2">
                      {project.provenance}, {project.year}
                    </p>
                  )}
                  <MagneticUnderlineLink
                    as="button"
                    type="button"
                    data-testid="screening-modal-close-mobile"
                    onClick={onClose}
                    aria-label="Back to screening plates"
                    underlineColorClass="bg-[#111110]"
                    className="shrink-0 font-sans text-link font-normal text-[#111110] transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110] md:hidden"
                  >
                    <span aria-hidden="true">←</span>
                    <span>Back to plates</span>
                  </MagneticUnderlineLink>
                </div>

                <h2
                  id="screening-modal-title"
                  data-testid="inspection-project-title"
                  className="m-0 mt-2 mb-2 pb-1 font-masthead text-h2 font-extrabold leading-[1.08] tracking-[-0.02em] text-[#111110] md:mt-0"
                >
                  <MaskedDisplayReveal text={project.title} trigger="mount" settle />
                </h2>

                {project.problemStatement && (
                  <p className="m-0 mt-1 max-w-[54ch] font-sans text-body-1 font-normal leading-[1.38] text-[#111110]">
                    {project.problemStatement}
                  </p>
                )}

                <EyebrowReveal trigger="mount" delay={0.04}>
                  <p className="m-0 mt-3 font-meta text-meta uppercase tracking-[0.08em] text-[#9E4428]">
                    {project.disciplines.join(", ")}
                  </p>
                </EyebrowReveal>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-6">
                <MagneticUnderlineLink
                  as="button"
                  ref={closeButtonRef}
                  type="button"
                  data-testid="screening-modal-close"
                  onClick={onClose}
                  aria-label="Back to screening plates"
                  underlineColorClass="bg-[#111110]"
                  className="hidden shrink-0 self-start font-sans text-link font-normal text-[#111110] transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110] md:inline-flex md:self-end"
                >
                  <span aria-hidden="true">←</span>
                  <span>Back to plates</span>
                </MagneticUnderlineLink>

                <div className="min-w-0 md:my-auto md:self-center md:text-center">
                  <span className="block font-meta text-[clamp(22px,2vw,30px)] font-semibold uppercase leading-[1.1] tracking-[0.12em] text-[#9E4428]">
                    OUTCOME
                  </span>
                  <p
                    data-testid="inspection-outcome-top"
                    className="m-0 mt-2 max-w-[36ch] font-sans text-link font-normal leading-[1.42] text-[#2B2926] md:mx-auto"
                  >
                    {project.outcome}
                  </p>
                </div>
              </div>
            </header>

            {/* Optional Constraint Slot (Fix 09) */}
            {project.constraint && (
              <div className="mt-6">
                <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                  CONSTRAINT
                </span>
                <p className="m-0 mt-1 max-w-[60ch] font-sans text-link font-normal leading-[1.4] text-[#4A4844]">
                  {project.constraint}
                </p>
              </div>
            )}

            {/* 2. Flat, Legible Project Video / Media Reel + Functional Caption (Fix 04 & Fix 16) */}
            <figure
              data-testid="inspection-media-reel"
              className="m-0 mt-5 md:mt-6"
            >
              {project.video ? (
                <ScreeningMonitor
                  videoSrc={project.video}
                  posterSrc={project.image}
                  title={project.title}
                  plate={project.plate}
                  prefersReducedMotion={prefersReducedMotion}
                />
              ) : (
                <div className="aspect-video w-full overflow-hidden bg-[#EAE6DE]">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.imageAlt || project.title}
                      width={1600}
                      height={900}
                      className="block h-full w-full object-cover"
                    />
                  ) : (
                    <ArchitecturalPlateArtwork motif={project.architecturalMotif} />
                  )}
                </div>
              )}
              {project.caption && (
                <figcaption className="m-0 mt-3 font-sans text-meta font-normal leading-[1.45] text-[#4A4844]">
                  {project.caption}
                </figcaption>
              )}
            </figure>

            {/* 3. Role Block */}
            <section
              data-testid="inspection-role-block"
              aria-label="Project Role"
              className="mt-8 grid grid-cols-1 items-start gap-[24px] md:mt-10 md:grid-cols-12 md:gap-[48px]"
            >
              <div className="md:col-span-6">
                <EyebrowReveal delay={0.04}>
                  <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                    ROLE
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.06}>
                  <p
                    data-testid="inspection-role-value"
                    className="m-0 mt-[8px] font-sans text-link font-normal leading-[1.4] text-[#111110]"
                  >
                    {project.role}
                  </p>
                </EditorialLineReveal>
              </div>

              <div className="md:col-span-6">
                <EyebrowReveal delay={0.06}>
                  <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                    STACK
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.08}>
                  <p
                    data-testid="inspection-stack-value"
                    className="m-0 mt-[8px] font-sans text-link font-normal leading-[1.4] text-[#111110]"
                  >
                    {project.stack.length > 1
                      ? `${project.stack.slice(0, -1).join(", ")} and ${project.stack[project.stack.length - 1]}`
                      : project.stack[0]}
                  </p>
                </EditorialLineReveal>
              </div>
            </section>

            {/* 4. Structured Brief Description, What, Why and How */}
            <section
              data-testid="inspection-brief-sections"
              aria-label="Project Brief, What, Why and How"
              className="mt-8 grid grid-cols-1 items-start gap-[36px] md:mt-12 md:grid-cols-3 md:gap-[48px]"
            >
              {briefSections.map((section, idx) => (
                <div key={section.id} data-testid={`inspection-brief-${section.id}`}>
                  <EyebrowReveal delay={0.04 * idx}>
                    <h3 className="m-0 font-meta text-meta font-medium uppercase tracking-[0.1em] text-[#9E4428]">
                      {section.label}
                    </h3>
                  </EyebrowReveal>
                  <EditorialLineReveal delay={0.06 + 0.04 * idx}>
                    <p className="m-0 mt-[12px] max-w-[34ch] font-sans text-body-1 font-normal leading-[1.4] text-[#111110]">
                      {section.body}
                    </p>
                  </EditorialLineReveal>
                </div>
              ))}
            </section>

            {/* Optional Finding -> Decision 2-Column Strip (Fix 10) */}
            {project.findingDecisions && project.findingDecisions.length > 0 && (
              <section
                aria-label="Findings and Decisions"
                className="mt-10 grid grid-cols-1 gap-6 border-t border-[#D8D5CE] pt-8 md:mt-12 md:grid-cols-2 md:gap-10"
              >
                {project.findingDecisions.map((item, i) => (
                  <div key={i} className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                        FINDING
                      </span>
                      <p className="m-0 mt-1 font-sans text-link leading-[1.4] text-[#4A4844]">
                        {item.finding}
                      </p>
                    </div>
                    <div>
                      <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                        DECISION
                      </span>
                      <p className="m-0 mt-1 font-sans text-link leading-[1.4] text-[#111110]">
                        {item.decision}
                      </p>
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Optional Rejected Option (Fix 13) & Factual Result Footer (Fix 14) */}
            <div className="mt-10 border-t border-[#D8D5CE] pt-8 md:mt-12">
              {project.rejectedOption && (
                <div className="mb-6">
                  <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                    REJECTED OPTION
                  </span>
                  <p className="m-0 mt-1 max-w-[60ch] font-sans text-link leading-[1.4] text-[#4A4844]">
                    {project.rejectedOption}
                  </p>
                </div>
              )}
              <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                RESULT
              </span>
              <p
                data-testid="inspection-outcome-value"
                className="m-0 mt-1 max-w-[64ch] font-sans text-link font-normal leading-[1.4] text-[#111110]"
              >
                {project.resultStatus || project.outcome}
              </p>
            </div>
            </motion.div>

            <ContactSection
              insideModal
              scrollContainerRef={modalScrollRef}
              className="relative z-10 mt-6 pb-20 md:mt-8 md:pb-24 lg:mt-10"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
