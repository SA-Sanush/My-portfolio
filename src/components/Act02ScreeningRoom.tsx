import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  SCREENING_PROJECTS,
  type ScreeningProject,
} from "../data/screeningProjects";
import { APPLE_DECEL, APPLE_MICRO, APPLE_SETTLE } from "../lib/motion";
import { assetUrl } from "../lib/assetUrl";
import { EditorialLineReveal, MagneticUnderlineLink } from "./motion/TextPrimitives";
import { PosterMasthead } from "./PosterMasthead";
import { ScreeningPlateModal } from "./ScreeningPlateModal";

const StudioMonitorStage = lazy(() =>
  import("./StudioMonitorStage").then((m) => ({ default: m.StudioMonitorStage })),
);

export function Act02ScreeningRoom() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalProject, setModalProject] = useState<ScreeningProject | null>(
    null,
  );
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeProject = SCREENING_PROJECTS[activeIndex] ?? SCREENING_PROJECTS[0];

  const handleOpenProject = useCallback(
    (project: ScreeningProject, triggerEl: HTMLButtonElement) => {
      lastTriggerRef.current = triggerEl;
      setModalProject(project);
    },
    [],
  );

  const handleCloseModal = useCallback(() => {
    setModalProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  useEffect(() => {
    const onCloseInspection = () => {
      setModalProject(null);
    };
    window.addEventListener("portfolio:close-inspection", onCloseInspection);
    return () => {
      window.removeEventListener("portfolio:close-inspection", onCloseInspection);
    };
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === 0 ? SCREENING_PROJECTS.length - 1 : prev - 1,
    );
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SCREENING_PROJECTS.length);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="works"
      tabIndex={-1}
      aria-label="Selected Works, Architectural Screening Room"
      data-testid="act02-screening-room"
      className="relative w-full scroll-mt-[72px] overflow-x-clip bg-[#F3F1EC] pt-24 pb-0 outline-none md:pt-28 md:pb-0 lg:scroll-mt-[80px] lg:pt-28 lg:pb-0"
    >
      <div
        aria-hidden="true"
        className="obsidian-grain pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16">
        {/* Full-Width Centered Poster Masthead + Balanced Subcopy */}
        <motion.header
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 1.45, ease: [0.22, 1, 0.36, 1] }
          }
        >
          <PosterMasthead
            title="SELECTED WORKS"
            testId="works-section-heading"
            sizeClass="text-[clamp(44px,11.8vw,220px)]"
            fitToContainer
            maxFontPx={220}
          />

          <EditorialLineReveal delay={0.1}>
            <p className="mx-auto my-0 mt-4 max-w-[76ch] text-center font-sans text-body-1 font-normal leading-[1.35] text-[#111110] md:mt-5">
              Curated software, spatial interfaces, and interactive 3D systems.
            </p>
          </EditorialLineReveal>
        </motion.header>
      </div>

      {/* Full-Width, Full-Viewport 3D Studio Room Stage + Minimal Editorial Floor HUD */}
      <div
        data-testid="screening-plates-list"
        className="relative z-10 mt-4 w-full md:mt-6"
      >
        <div
          data-testid={`screening-plate-${activeProject.id}`}
          className="relative h-[calc(100svh-72px)] min-h-[520px] w-full overflow-hidden lg:h-[calc(100dvh-80px)]"
        >
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center bg-[#A4A29D]/20 font-meta text-meta uppercase tracking-[0.12em] text-[#4A4844]"
              >
                Loading studio
              </div>
            }
          >
            <StudioMonitorStage
              activeIndex={activeIndex}
              videoSrc={activeProject.video || assetUrl("videos/blyve_portfolio.mp4")}
              posterSrc={activeProject.image}
              title={activeProject.title}
              plate={activeProject.plate}
              prefersReducedMotion={prefersReducedMotion}
              onInspect={(el) => handleOpenProject(activeProject, el)}
              fullViewport
            />
          </Suspense>

          {/* Subtle 20px bottom edge feather blending wood floor seamlessly into #181715 About */}
          <div
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(to bottom, rgba(24, 23, 21, 0) 0%, rgba(24, 23, 21, 0.45) 55%, #181715 100%)",
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-5 md:h-6"
          />

          {/* Unobtrusive Editorial HUD Anchored Over Studio Floor Margins */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 pt-24">
            <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-6 px-6 pb-6 md:flex-row md:items-end md:justify-between md:px-12 md:pb-10 lg:px-16 lg:pb-12">
              {/* Bottom-Left: Plate Counter + Active Project Title & Discipline Line */}
              <div className="pointer-events-auto flex flex-col items-start">
                <div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={activeProject.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : {
                              opacity: 0,
                              y: -6,
                              transition: { duration: 0.18, ease: APPLE_MICRO },
                            }
                      }
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: 0.24, ease: APPLE_SETTLE }
                      }
                      className="m-0 font-meta text-meta font-semibold uppercase tracking-[0.12em] text-[#EA7B52] [text-shadow:0_1px_6px_rgba(17,17,16,0.45)]"
                    >
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(SCREENING_PROJECTS.length).padStart(2, "0")}
                      {activeProject.provenance ? `, ${activeProject.provenance}` : ""}
                    </motion.p>
                  </AnimatePresence>
                </div>

              <div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            y: -8,
                            transition: { duration: 0.18, ease: APPLE_DECEL },
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.24, ease: APPLE_SETTLE }
                    }
                    className="mt-2 flex flex-col items-start"
                  >
                    <h3 className="m-0 pb-1 font-masthead text-[clamp(30px,3.6vw,60px)] font-extrabold leading-[1.08] tracking-[-0.015em] text-[#F3F1EC] [text-shadow:0_2px_12px_rgba(17,17,16,0.45)]">
                      <button
                        type="button"
                        onClick={(e) => handleOpenProject(activeProject, e.currentTarget)}
                        className="cursor-pointer bg-transparent p-0 text-left font-inherit text-inherit transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F1EC]"
                      >
                        {activeProject.title}
                      </button>
                    </h3>

                    <p className="m-0 mt-1 font-meta text-meta font-medium uppercase tracking-[0.08em] text-[rgba(243,241,236,0.86)] [text-shadow:0_1px_6px_rgba(17,17,16,0.45)]">
                      {activeProject.disciplines.join(", ")}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom-Right: Plate Tabs, Prev/Next Controls & Inspect Plate Action */}
            <div className="pointer-events-auto flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-3 md:w-auto md:justify-end md:gap-x-8 md:gap-y-4">
              <div className="flex items-center gap-6">
              <div
                role="tablist"
                aria-label="Select project plate"
                className="flex items-center gap-4"
              >
                {SCREENING_PROJECTS.map((project, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      data-testid={`plate-selector-${project.id}`}
                      onClick={() => setActiveIndex(index)}
                      className={`relative cursor-pointer pb-[3px] font-meta text-meta uppercase tracking-[0.08em] [text-shadow:0_1px_6px_rgba(17,17,16,0.45)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F1EC] ${
                        isActive
                          ? 'font-medium text-[#EA7B52] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-[#EA7B52] after:content-[""]'
                          : "text-[rgba(243,241,236,0.78)] hover:text-[#F3F1EC]"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  data-testid="plate-prev-btn"
                  onClick={handlePrev}
                  aria-label="Previous project plate"
                  className="cursor-pointer font-meta text-meta uppercase tracking-[0.08em] text-[rgba(243,241,236,0.78)] [text-shadow:0_1px_6px_rgba(17,17,16,0.45)] transition-colors duration-200 hover:text-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F1EC]"
                >
                  Prev
                </button>
                <button
                  type="button"
                  data-testid="plate-next-btn"
                  onClick={handleNext}
                  aria-label="Next project plate"
                  className="cursor-pointer font-meta text-meta uppercase tracking-[0.08em] text-[rgba(243,241,236,0.78)] [text-shadow:0_1px_6px_rgba(17,17,16,0.45)] transition-colors duration-200 hover:text-[#F3F1EC] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F1EC]"
                >
                  Next
                </button>
              </div>
              </div>

              <MagneticUnderlineLink
                as="button"
                type="button"
                data-testid={`screening-plate-trigger-${activeProject.id}`}
                onClick={(e) =>
                  handleOpenProject(activeProject, e.currentTarget)
                }
                underlineColorClass="bg-[rgba(243,241,236,0.85)]"
                className="pr-[4px] font-sans text-link font-normal text-[#F3F1EC] [text-shadow:0_1px_8px_rgba(17,17,16,0.45)] transition-colors duration-200 hover:text-[#EA7B52] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F1EC]"
              >
                <span>Inspect plate</span>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[4px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                >
                  →
                </span>
              </MagneticUnderlineLink>
            </div>
            </div>
          </div>
        </div>
      </div>

      <ScreeningPlateModal
        project={modalProject}
        onClose={handleCloseModal}
      />
    </section>
  );
}
