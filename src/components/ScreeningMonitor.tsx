import { useEffect, useRef } from "react";

interface ScreeningMonitorProps {
  videoSrc: string;
  posterSrc?: string;
  title: string;
  plate: string;
  prefersReducedMotion: boolean;
  onInspect?: (triggerEl: HTMLButtonElement) => void;
  inspectTestId?: string;
}

export function ScreeningMonitor({
  videoSrc,
  posterSrc,
  title,
  plate,
  prefersReducedMotion,
  onInspect,
  inspectTestId,
}: ScreeningMonitorProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (prefersReducedMotion) {
      el.pause();
    } else {
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }
  }, [prefersReducedMotion]);

  const videoFrame = (
    <div className="aspect-video w-full overflow-hidden bg-[#111110]">
      <video
        ref={videoRef}
        data-testid={onInspect ? "blyve-screening-video" : "inspection-screening-video"}
        src={videoSrc}
        poster={posterSrc}
        autoPlay={!prefersReducedMotion}
        loop
        muted
        playsInline
        preload="metadata"
        width={1920}
        height={1080}
        aria-label={`${title} screening film`}
        className={`block h-full w-full object-cover ${
          onInspect
            ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015] group-focus-visible:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            : ""
        }`}
      />
    </div>
  );

  if (onInspect) {
    return (
      <button
        type="button"
        data-testid={inspectTestId}
        aria-label={`Inspect ${title} (${plate})`}
        onClick={(e) => onInspect(e.currentTarget)}
        className="group block w-full cursor-pointer overflow-hidden bg-[#111110] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110]"
      >
        {videoFrame}
      </button>
    );
  }

  return videoFrame;
}
