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
      "Company portfolio and brand showcase built for theblyve (Believe and Live), presenting client work across automotive, hospitality, culinary, and healthcare.",
    summary:
      "Built a React and Three.js portfolio site with scroll-linked motion and responsive project sections.",
    role: "Designed and built the brand site, 3D motion, and frontend showcase for theblyve.",
    whatIDid:
      "Designed and built the company portfolio for theblyve, covering layout, scroll-driven transitions, 3D and video staging, and multi-sector project pages.",
    whyIDidIt:
      "Working across several industries, theblyve needed a live site where visitors can browse real work in the browser instead of downloading static pitch decks.",
    howIDidIt:
      "Used React, Three.js, Framer Motion, GSAP, and Tailwind CSS with responsive media staging for desktop and mobile screens.",
    stack: ["React", "Three.js", "Framer Motion", "GSAP", "Tailwind CSS"],
    outcome:
      "Live company portfolio presenting multi-industry client work in the browser.",
    resultStatus:
      "Shipped and used as theblyve's main web showcase for prospective clients.",
    caption:
      "Desktop view of theblyve portfolio home and project showcase.",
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
      "Mental wellness tracker built as an MCA mini project, pairing daily mood check-ins with machine learning analysis, audio frequency presets, and interactive 3D views.",
    summary:
      "Built a full-stack web application combining Python machine learning mood analysis with an interactive React, Three.js, and WebGL frontend.",
    role: "Designed and built AI/ML mood analysis, UI/UX, and full-stack 3D interface.",
    whatIDid:
      "Designed and built DayTone, an AI and machine learning mental wellness tracker featuring daily emotional check-ins, acoustic frequency calibration, and a scroll-driven 3D interface.",
    whyIDidIt:
      "Many mood trackers feel like dry clinical forms, so people stop logging after a few days. I built a simpler check-in flow with audio and 3D feedback to make daily use less tedious.",
    howIDidIt:
      "Built a full-stack web application combining Python machine learning mood analysis with an interactive React, Three.js, and WebGL frontend, guiding users through Overview, Baseline, Resonance, Harmonics, and Sanctuary stages.",
    stack: [
      "Python",
      "Machine Learning",
      "React",
      "Three.js",
      "WebGL",
      "Tailwind CSS",
    ],
    outcome:
      "Working MCA mini project combining Python mood analysis with a React and Three.js web interface.",
    resultStatus:
      "Completed five-stage flow: Overview, Baseline, Resonance, Harmonics, and Sanctuary.",
    caption:
      "DayTone interface showing the mood check-in flow and 3D view.",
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
      "Prospective clients needed a straightforward way to browse services, see the project process, and send an inquiry with the right scope.",
    howIDidIt:
      "Built a modular React and Next.js site with service filters, Book a Call and Get a Quote actions, and a guided project inquiry form.",
    stack: ["React", "Next.js", "Tailwind CSS", "TypeScript"],
    outcome:
      "Live service and inquiry site for theblyve.com.",
    resultStatus:
      "Deployed with discipline filters, a 6-D delivery breakdown, partner showcase, and direct inquiry form.",
    caption:
      "Service filtering, delivery process, and inquiry flow on theblyve.com.",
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
      "Working Flask web app for resume scoring, skill matching, scan history, and PDF export.",
    resultStatus:
      "Delivered as team lead during the ICT Academy of Kerala internship.",
    caption:
      "Resume upload, criteria breakdown, role matching, and PDF report export.",
    video: assetUrl("videos/tas.mp4"),
    architecturalMotif: "cantilever",
  },
] as const;
