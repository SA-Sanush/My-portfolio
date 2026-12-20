import type { ScreeningProject } from "../data/screeningProjects";

export function ArchitecturalPlateArtwork({
  motif,
}: {
  motif: ScreeningProject["architecturalMotif"];
}) {
  if (motif === "stepped-court") {
    return (
      <svg
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="block h-full w-full"
      >
        <rect width="800" height="450" fill="#EAE6DE" />
        <rect x="96" y="72" width="280" height="378" fill="#E1DDD4" />
        <rect x="376" y="148" width="184" height="302" fill="#D8D3C8" />
        <path
          d="M 480 450 L 480 250 A 112 112 0 0 1 704 250 L 704 450 Z"
          fill="#E4E0D6"
        />
      </svg>
    );
  }

  if (motif === "cantilever") {
    return (
      <svg
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="block h-full w-full"
      >
        <rect width="800" height="450" fill="#EAE6DE" />
        <rect x="120" y="96" width="420" height="140" fill="#DDD8CE" />
        <rect x="260" y="236" width="420" height="214" fill="#E3DFD5" />
        <rect x="180" y="300" width="140" height="150" fill="#D6D1C6" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 800 450"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="block h-full w-full"
    >
      <rect width="800" height="450" fill="#E6E2D8" />
      <path
        d="M 220 450 L 220 190 A 180 180 0 0 1 580 190 L 580 450 Z"
        fill="#DDD8CC"
      />
      <rect x="340" y="210" width="120" height="240" fill="#D4CFC2" />
    </svg>
  );
}
