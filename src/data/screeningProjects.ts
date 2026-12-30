import { assetUrl } from "../lib/assetUrl";

export interface FindingDecisionItem {
  finding: string;
  decision: string;
}

export interface ScreeningProject {
  id: string;
  plate: string;
  title: string;
  year: string;
  disciplines: readonly string[];
  provenance?: string;
  problemStatement?: string;
  thesis: string;
  summary: string;
  role: string;
  whatIDid: string;
  whyIDidIt: string;
  howIDidIt: string;
  constraint?: string;
  findingDecisions?: readonly FindingDecisionItem[];
  rejectedOption?: string;
  stack: readonly string[];
  outcome: string;
  resultStatus?: string;
  caption?: string;
  video?: string;
  image?: string;
  imageAlt?: string;
  architecturalMotif: "arch-monolith" | "stepped-court" | "cantilever";
}

export const SCREENING_PROJECTS: readonly ScreeningProject[] = [
  {
    id: "blyve",
    plate: "PLATE 01",
    title: "theblyve",
    year: "2025",
    disciplines: ["UI/UX DESIGN", "3D & MOTION", "FULL-STACK DEV"],
    provenance: "Client work",
    problemStatement:
      "Showcasing multi-industry client work directly in the browser without relying on static decks.",
    thesis:
      "Scroll-driven company portfolio and brand showcase built for theblyve (Believe and Live). Designed to pair calm motion pacing, interactive storytelling, and full-stack web engineering across multi-industry client work.",
    summary:
      "Engineered a choreographed WebGL and editorial commerce experience pairing Draco-compressed 3D staging with fluid typography and zero-jank state transitions.",
    role: "Designed and built brand, motion, and full-stack portfolio for theblyve.",
    whatIDid:
      "Designed and built the company portfolio and brand experience for theblyve, combining scroll-driven storytelling, interactive 3D and motion transitions, and a modular multi-sector project showcase.",
    whyIDidIt:
      "Working across automotive, hospitality, culinary, and healthcare brands, theblyve needed a portfolio that proves design and engineering craft directly in the browser rather than relying on static decks.",
    howIDidIt:
      "Built a React and Tailwind CSS frontend with custom scroll-triggered motion, responsive video and 3D staging, and clean navigation that runs smoothly across desktop and mobile.",
    stack: ["React", "Three.js", "Framer Motion", "GSAP", "Tailwind CSS"],
    outcome:
      "Scroll-driven company flagship showcasing multi-industry client work at 60fps",
    caption:
      "theblyve (BELIEVE & LIVE): scroll-driven company flagship showcasing multi-industry client work.",
    video: assetUrl("videos/blyve_portfolio.mp4"),
    image: assetUrl("images/blyve-preview.jpg"),
    imageAlt:
      "theblyve (BELIEVE & LIVE) scroll-driven brand identity and interactive 3D spatial platform",
    architecturalMotif: "arch-monolith",
  },
  {
    id: "daytone",
    plate: "PLATE 02",
    title: "DayTone",
    year: "2026",
    disciplines: ["AI/ML", "UI/UX Design", "3D and Full stack"],
    provenance: "MCA Mini Project",
    problemStatement:
      "Tracking daily moods consistently without clinical, repetitive check-in flows.",
    thesis:
      "AI and machine learning powered mental wellness tracker built as an MCA mini project. Combines daily mood calibration, acoustic frequency resonance, and interactive scroll-driven 3D storytelling to turn emotional check-ins into a calm daily ritual.",
    summary:
      "Built a full-stack web application combining Python machine learning mood analysis with an interactive React, Three.js, and WebGL frontend.",
    role: "Designed and built AI/ML mood analysis, UI/UX, and full-stack 3D interface.",
    whatIDid:
      "Designed and built DayTone, an AI and machine learning mental wellness tracker featuring daily emotional check-ins, acoustic frequency calibration, and a scroll-driven 3D interface.",
    whyIDidIt:
      "Conventional mood trackers often feel clinical and repetitive, which causes people to drop off after a few days. For my MCA mini project, I wanted to pair machine learning mood insights with a sensory, calming interface that encourages consistent reflection.",
    howIDidIt:
      "Built a full-stack web application combining Python machine learning mood analysis with an interactive React, Three.js, and WebGL frontend, guiding users smoothly through Overview, Baseline, Resonance, Harmonics, and Sanctuary stages.",
    stack: [
      "Python",
      "Machine Learning",
      "React",
      "Three.js",
      "WebGL",
      "Tailwind CSS",
    ],
    outcome:
      "MCA mini project pairing AI mood tracking with tactile 3D and acoustic wellness workflows",
    caption:
      "DayTone: mental wellness tracker pairing ML mood analysis with 3D and acoustic calibration.",
    video: assetUrl("videos/daytone.mp4"),
    architecturalMotif: "stepped-court",
  },
  {
    id: "blyve-booking",
    plate: "PLATE 03",
    title: "theblyve Booking Platform",
    year: "2025",
    disciplines: ["UI/UX Design", "Web Engineering and Full stack"],
    provenance: "Client work",
    problemStatement:
      "Exploring marketing and design services and booking a project without friction.",
    thesis:
      "Client booking and service platform built for theblyve.com. Features interactive service discipline filtering, a 6-D delivery process, partner and work showcases, and a direct project inquiry flow for prospective clients.",
    summary:
      "Structured a modular web application with interactive discipline filters, clear conversion actions like Book a Call and Get a Quote, and a guided inquiry form tailored to service selection and project scope.",
    role: "Designed and built UI/UX, discipline filters, 6-D process breakdown, and inquiry flow for theblyve.com.",
    whatIDid:
      "Designed and built the client-facing service and booking platform for theblyve.com, including service category filtering, the 6-D process breakdown, selected work cards, partner logos, and the project inquiry form.",
    whyIDidIt:
      "Clients visiting theblyve needed a clear, structured way to explore specific marketing and design services, understand how projects are delivered, and book or inquire directly without friction.",
    howIDidIt:
      "Structured a modular web application with interactive discipline filters, clear conversion actions like Book a Call and Get a Quote, and a guided inquiry form tailored to service selection and project scope.",
    stack: ["React", "Next.js", "Tailwind CSS", "TypeScript"],
    outcome:
      "Live client booking and service inquiry platform for theblyve.com",
    caption:
      "theblyve Booking Platform: service filtering, 6-D delivery process, and direct inquiry flow.",
    video: assetUrl("videos/blyve-booking.mp4"),
    architecturalMotif: "arch-monolith",
  },
  {
    id: "talent-acquisition-system",
    plate: "PLATE 04",
    title: "Talent Acquisition System",
    year: "2024",
    disciplines: ["Team Lead", "Full stack and AI/NLP"],
    provenance: "Team Lead, ICT Academy of Kerala Internship",
    problemStatement:
      "Evaluating resume strengths and missing skills against target roles without guesswork.",
    thesis:
      "Resume scanning, criteria scoring, and job matching web application built as team lead for an ICT Academy of Kerala internship. Evaluates resumes against target roles, highlights skill gaps, suggests bullet improvements, and tracks scan history with PDF export.",
    summary:
      "Built a Flask web application with HTML, CSS, and JavaScript interfaces for uploading resumes, computing criteria scores and skill matches, saving user scan history, and exporting reports as PDF.",
    role: "Led team to build Flask resume parsing, scoring, role matching, and PDF report export.",
    whatIDid:
      "Led a team to build the Talent Acquisition System for an ICT Academy of Kerala internship, delivering resume parsing, criteria breakdown scoring, job role matching, bullet rewrite suggestions, scan history dashboards, and PDF report downloads.",
    whyIDidIt:
      "Job seekers often do not know how their resumes score on key signals or which roles and skills align best with their experience. We wanted a clear tool that breaks down resume strengths and missing skills in plain view.",
    howIDidIt:
      "Built a Flask web application with HTML, CSS, and JavaScript interfaces for uploading resumes, computing criteria scores and skill matches, saving user scan history, and exporting reports as PDF.",
    stack: ["Python", "Flask", "HTML", "CSS", "JavaScript"],
    outcome:
      "Resume analyzer and role matching platform with scan history and PDF reports built during an ICT Academy of Kerala internship",
    caption:
      "Talent Acquisition System: resume parsing, criteria scoring, role matching, and PDF export.",
    video: assetUrl("videos/tas.mp4"),
    architecturalMotif: "cantilever",
  },
] as const;
