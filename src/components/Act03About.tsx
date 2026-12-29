import { motion, useReducedMotion } from "framer-motion";
import { APPLE_EASE } from "../lib/motion";
import { EditorialLineReveal, ScrollKineticLine } from "./motion/TextPrimitives";
import { PosterMasthead } from "./PosterMasthead";

const ABOUT_CAPABILITIES = [
  {
    label: "INTERFACE & PRODUCT",
    detail:
      "Design systems, fluid typographic architecture, and zero-jank interaction choreography.",
  },
  {
    label: "3D & CREATIVE TECH",
    detail:
      "Real-time WebGL scenes, Three.js and React Three Fiber pipelines, and custom GLSL shaders.",
  },
  {
    label: "FULL STACK SYSTEMS",
    detail:
      "TypeScript, React, Node.js, and PostgreSQL engineered for sub-50ms responsiveness.",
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
              : { duration: 0.85, ease: APPLE_EASE }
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
            text="CALM INTERFACES BUILT WITH ARCHITECTURAL PRECISION"
            granularity="word"
            className="mx-auto mt-4 max-w-[38ch] text-center font-meta text-[clamp(16px,1.5vw,24px)] font-medium uppercase tracking-[0.14em] text-[#D4883A] md:mt-6"
          />

          {/* Hero-Mirrored Symmetrical 3-Track Stage (Left Bio, Clean Negative Space Center, Right Capabilities) */}
          <div className="mt-12 grid grid-cols-1 gap-y-10 md:mt-16 md:grid-cols-[1fr_minmax(100px,16vw)_1fr] md:items-center md:gap-x-8 lg:grid-cols-[1fr_minmax(220px,24vw)_1fr] lg:gap-x-10">
            <div className="flex flex-col items-start">
              <EditorialLineReveal delay={0.18} amount={0.2}>
                <span className="meta-label mb-4 block tracking-[0.12em] text-[#C85A32]">
                  DESIGN ENGINEER, KERALA
                </span>
              </EditorialLineReveal>

              <EditorialLineReveal delay={0.22} amount={0.2}>
                <p className="m-0 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.38] text-[#F3F1EC]">
                  I am a design engineer based in Kerala working at the
                  intersection of architectural typography, interactive 3D, and
                  resilient full-stack software.
                </p>
              </EditorialLineReveal>

              <EditorialLineReveal delay={0.28} amount={0.2}>
                <p className="m-0 mt-6 max-w-[34ch] font-sans text-body-1 font-normal leading-[1.38] text-[#C9C4BA]">
                  Every interface is treated like a quiet exhibition space,
                  stripped of decorative clutter, paced with physical motion, and
                  built to feel immediate on any screen.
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
