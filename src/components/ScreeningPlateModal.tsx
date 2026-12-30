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
              duration: prefersReducedMotion ? 0 : 0.95,
              delay: prefersReducedMotion ? 0 : 0.38,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 bg-[#181715]/50 backdrop-blur-[6px]"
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
                duration: prefersReducedMotion ? 0 : 1.15,
                delay: prefersReducedMotion ? 0 : 0.22,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 1.55, ease: [0.22, 1, 0.36, 1] }
            }
            className="fixed inset-0 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F3F1EC] text-[#111110]"
          >
            {/* Subtle architectural terracotta leading edge rule during reveal */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: 1, opacity: [1, 1, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.65, ease: [0.22, 1, 0.36, 1] }}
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
                transition: { duration: prefersReducedMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] },
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 1.25, delay: 0.45, ease: [0.22, 1, 0.36, 1] }
              }
              className="relative z-10 mx-auto w-full max-w-[1920px] px-6 pt-6 pb-16 md:px-12 md:pt-8 md:pb-24 lg:px-16"
            >
            {/* 1. Top Title / Brand Header */}
            <header className="flex flex-col gap-[16px] md:flex-row md:items-start md:justify-between">
              <div>
                {project.provenance && (
                  <p className="m-0 mb-2 font-meta text-meta font-medium uppercase tracking-[0.12em] text-[#9E4428]">
                    {project.provenance}, {project.year}
                  </p>
                )}
                <h2
                  id="screening-modal-title"
                  data-testid="inspection-project-title"
                  className="m-0 mb-2 pb-1 font-masthead text-h2 font-extrabold leading-[1.08] tracking-[-0.02em] text-[#111110]"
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

              <MagneticUnderlineLink
                as="button"
                ref={closeButtonRef}
                type="button"
                data-testid="screening-modal-close"
                onClick={onClose}
                aria-label="Back to screening plates"
                underlineColorClass="bg-[#111110]"
                className="shrink-0 self-start font-sans text-link font-normal text-[#111110] transition-colors duration-200 hover:text-[#C85A32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110]"
              >
                <span aria-hidden="true">←</span>
                <span>Back to plates</span>
              </MagneticUnderlineLink>
            </header>

            {/* Outcome Summary First (Fix 07) & Optional Constraint Slot (Fix 09) */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-8">
              <div className={project.constraint ? "md:col-span-7" : "md:col-span-12"}>
                <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                  OUTCOME
                </span>
                <p
                  data-testid="inspection-outcome-top"
                  className="m-0 mt-1 max-w-[60ch] font-sans text-link font-normal leading-[1.4] text-[#111110]"
                >
                  {project.outcome}
                </p>
              </div>
              {project.constraint && (
                <div className="md:col-span-5">
                  <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                    CONSTRAINT
                  </span>
                  <p className="m-0 mt-1 max-w-[46ch] font-sans text-link font-normal leading-[1.4] text-[#4A4844]">
                    {project.constraint}
                  </p>
                </div>
              )}
            </div>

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
              <div className="md:col-span-4">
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

              <div className="md:col-span-4">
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

              <div className="md:col-span-4">
                <EyebrowReveal delay={0.08}>
                  <span className="meta-label block tracking-[0.1em] text-[#9E4428]">
                    CONTACT
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.1}>
                  <a
                    href="mailto:sasanush86@gmail.com"
                    className="m-0 mt-[8px] inline-block break-all font-sans text-link font-normal leading-[1.4] text-[#111110] underline decoration-[#111110] underline-offset-4 transition-colors duration-200 hover:text-[#9E4428]"
                  >
                    sasanush86@gmail.com
                  </a>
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
              className="relative z-10 mt-12 pb-24 md:mt-16 md:pb-28 lg:mt-20"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
