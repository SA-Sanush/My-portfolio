import { motion, useReducedMotion } from "framer-motion";
import { EditorialLineReveal, ScrollKineticLine } from "./motion/TextPrimitives";
import { PosterMasthead } from "./PosterMasthead";

const ABOUT_CAPABILITIES = [
  {
    label: "INTERFACE & PRODUCT",
    detail:
      "Responsive layouts, React and Next.js frontends, Tailwind CSS styling, and interactive UI components.",
  },
  {
    label: "3D & CREATIVE TECH",
    detail:
      "Browser-based 3D scenes, Blender asset prep, Three.js and React Three Fiber staging, and scroll-linked motion.",
  },
  {
    label: "FULL-STACK SYSTEMS",
    detail:
      "Python and Flask backends, REST APIs, database-backed workflows, and form or report pipelines.",
  },
] as const;

export function Act03About() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="about"
      tabIndex={-1}
      aria-label="About Sanush"
      data-testid="act03-about"
      className="relative w-full scroll-mt-[72px] bg-[#181715] pt-10 pb-14 text-[#F3F1EC] outline-none md:pt-12 md:pb-20 lg:pt-14 lg:pb-24 lg:scroll-mt-[80px]"
    >
      <div
        aria-hidden="true"
        className="obsidian-grain pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1920px] px-6 md:px-12 lg:px-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 1.45, ease: [0.22, 1, 0.36, 1] }
          }
        >
          {/* Full-Width Poster Display Masthead */}
          <PosterMasthead
            title="ABOUT"
            testId="about-section-heading"
            colorClass="text-[#F3F1EC]"
            sizeClass="text-[clamp(56px,16vw,300px)]"
            fitToContainer
            maxFontPx={300}
          />

          <ScrollKineticLine
            text="FRONTEND, 3D WEB, AND PYTHON FULL-STACK"
            granularity="word"
            className="mx-auto mt-4 max-w-[38ch] text-center font-meta text-[clamp(16px,1.5vw,24px)] font-medium uppercase tracking-[0.14em] text-[#D4883A] md:mt-6"
          />

          {/* Hero-Mirrored Symmetrical 3-Track Stage (Left Bio, Clean Negative Space Center, Right Capabilities) */}
          <div className="mt-12 grid grid-cols-1 gap-y-10 md:mt-16 md:grid-cols-[1fr_minmax(100px,16vw)_1fr] md:items-start md:gap-x-8 lg:grid-cols-[1fr_minmax(220px,24vw)_1fr] lg:gap-x-10">
            <div className="flex flex-col items-start">
              <EditorialLineReveal delay={0.18} amount={0.2}>
                <span className="meta-label mb-4 block tracking-[0.12em] text-[#C85A32]">
                  SANUSH, KERALA
                </span>
              </EditorialLineReveal>

              <EditorialLineReveal delay={0.22} amount={0.2}>
                <p className="m-0 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.38] text-[#F3F1EC]">
                  I build web apps and interactive sites using React, Next.js,
                  Three.js, and Python/Flask. Most of my work is split between
                  client websites and academic or team software projects.
                </p>
              </EditorialLineReveal>

              <EditorialLineReveal delay={0.28} amount={0.2}>
                <p className="m-0 mt-6 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.38] text-[#C9C4BA]">
                  I focus on readable layouts, responsive controls, and code
                  that is straightforward to maintain on desktop and mobile.
                </p>
              </EditorialLineReveal>
            </div>

            {/* Clean negative-space center column on desktop */}
            <div aria-hidden="true" className="hidden md:block" />

            <dl className="m-0 space-y-7">
              {ABOUT_CAPABILITIES.map((item, idx) => (
                <EditorialLineReveal
                  key={item.label}
                  delay={0.18 + idx * 0.06}
                  amount={0.2}
                >
                  <dt className="meta-label block tracking-[0.12em] text-[#D4883A]">
                    {item.label}
                  </dt>
                  <dd className="m-0 mt-2 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.35] text-[#F3F1EC]">
                    {item.detail}
                  </dd>
                </EditorialLineReveal>
              ))}
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
