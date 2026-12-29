import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { ScreeningProject } from "../data/screeningProjects";
import { APPLE_EASE } from "../lib/motion";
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
          ref={modalScrollRef}
          key="screening-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="screening-modal-title"
          data-testid="screening-modal-dialog"
          data-lenis-prevent=""
          data-lenis-prevent-wheel=""
          data-lenis-prevent-touch=""
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            transition: { duration: prefersReducedMotion ? 0 : 0.22, ease: APPLE_EASE },
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.4, ease: APPLE_EASE }
          }
          className="fixed inset-0 z-50 overflow-x-hidden overflow-y-auto overscroll-contain bg-[#F3F1EC] text-[#111110]"
        >
          <div
            aria-hidden="true"
            className="obsidian-grain pointer-events-none fixed inset-0"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1920px] px-6 pt-6 pb-16 md:px-12 md:pt-8 md:pb-24 lg:px-16">
            {/* 1. Top Title / Brand Header */}
            <header className="flex flex-col gap-[16px] md:flex-row md:items-start md:justify-between">
              <div>
                <h2
                  id="screening-modal-title"
                  data-testid="inspection-project-title"
                  className="m-0 mb-2 pb-1 font-masthead text-h2 font-extrabold leading-[1.08] tracking-[-0.02em] text-[#111110]"
                >
                  <MaskedDisplayReveal text={project.title} trigger="mount" settle />
                </h2>

                <EyebrowReveal trigger="mount" delay={0.08}>
                  <p className="m-0 font-meta text-meta uppercase tracking-[0.08em] text-[#C85A32]">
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

            {/* 2. Project Video / Media Reel */}
            <div
              data-testid="inspection-media-reel"
              className="mt-5 md:mt-6"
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
            </div>

            {/* 3. Role Block */}
            <section
              data-testid="inspection-role-block"
              aria-label="Project Role"
              className="mt-8 grid grid-cols-1 items-start gap-[24px] md:mt-10 md:grid-cols-12 md:gap-[48px]"
            >
              <div className="md:col-span-4">
                <EyebrowReveal delay={0.04}>
                  <span className="meta-label block tracking-[0.1em] text-[#C85A32]">
                    ROLE
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.08}>
                  <p
                    data-testid="inspection-role-value"
                    className="m-0 mt-[8px] font-sans text-link font-normal leading-[1.4] text-[#111110]"
                  >
                    {project.role}
                  </p>
                </EditorialLineReveal>
              </div>

              <div className="md:col-span-4">
                <EyebrowReveal delay={0.08}>
                  <span className="meta-label block tracking-[0.1em] text-[#C85A32]">
                    STACK
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.12}>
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
                <EyebrowReveal delay={0.12}>
                  <span className="meta-label block tracking-[0.1em] text-[#C85A32]">
                    OUTCOME
                  </span>
                </EyebrowReveal>
                <EditorialLineReveal delay={0.16}>
                  <p
                    data-testid="inspection-outcome-value"
                    className="m-0 mt-[8px] font-sans text-link font-normal leading-[1.4] text-[#111110]"
                  >
                    {project.outcome}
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
                  <EyebrowReveal delay={0.05 * idx}>
                    <h3 className="m-0 font-meta text-meta font-medium uppercase tracking-[0.1em] text-[#C85A32]">
                      {section.label}
                    </h3>
                  </EyebrowReveal>
                  <EditorialLineReveal delay={0.08 + 0.05 * idx}>
                    <p className="m-0 mt-[12px] max-w-[34ch] font-sans text-body-1 font-normal leading-[1.4] text-[#111110]">
                      {section.body}
                    </p>
                  </EditorialLineReveal>
                </div>
              ))}
            </section>
          </div>

          <ContactSection
            insideModal
            scrollContainerRef={modalScrollRef}
            className="relative z-10 mt-12 pb-24 md:mt-16 md:pb-28 lg:mt-20"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
