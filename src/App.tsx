import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Lenis from "lenis";
import { LayoutGroup, MotionConfig, useReducedMotion } from "framer-motion";
import { LoadingScreen, type IntroPhase } from "./components/LoadingScreen";
import { Header } from "./components/Header";
import { Act01Hero } from "./components/Act01Hero";
import { Act02ScreeningRoom } from "./components/Act02ScreeningRoom";
import { Act03About } from "./components/Act03About";
import { ContactSection } from "./components/ContactSection";
import {
  usePreloadProgress,
  type PreloadFrameCallback,
} from "./hooks/usePreloadProgress";

const SEAL_BREATH_MS = 220;
const FADE_OUT_MS = 220;
const REVEAL_FALLBACK_MS = 1800;

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return () => {};
      }
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onStoreChange);
      return () => mql.removeEventListener("change", onStoreChange);
    },
    [query],
  );

  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia(query).matches;
  }, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

let introPlayedInMemory = false;

function readInitialShouldPlay(): boolean {
  if (introPlayedInMemory) return false;
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  try {
    if (window.sessionStorage?.getItem("sanush_intro_played") === "1") {
      return false;
    }
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return true;
  }
}

const SCROLL_LOCK_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

export function App() {
  const motionReduced = useReducedMotion();
  const systemReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = Boolean(motionReduced) || systemReducedMotion;
  const isMobile = useMediaQuery("(max-width: 767px)");

  const [initialShouldPlay] = useState<boolean>(() => readInitialShouldPlay());
  const [phase, setPhase] = useState<IntroPhase>(() =>
    initialShouldPlay ? "calibrating" : "done",
  );
  const [handoffFromCurtain, setHandoffFromCurtain] = useState<boolean>(
    initialShouldPlay,
  );

  const lenisRef = useRef<Lenis | null>(null);
  const completedRef = useRef<boolean>(false);
  const frameDriverRef = useRef<PreloadFrameCallback | null>(null);

  const registerFrameDriver = useCallback(
    (driver: PreloadFrameCallback | null) => {
      frameDriverRef.current = driver;
    },
    [],
  );

  const handleFrame = useCallback<PreloadFrameCallback>((ratio, elapsedMs) => {
    frameDriverRef.current?.(ratio, elapsedMs);
  }, []);

  const isIntroActive = phase !== "done";
  const { progress, isComplete } = usePreloadProgress(
    phase === "calibrating",
    handleFrame,
  );

  const completeIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    introPlayedInMemory = true;
    try {
      window.sessionStorage?.setItem("sanush_intro_played", "1");
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
    document.documentElement.dataset.introState = "done";
    setPhase("done");
  }, []);

  // Always reset browser scroll restoration to top when the intro plays on refresh.
  useEffect(() => {
    if (!initialShouldPlay || typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [initialShouldPlay]);

  // Initialize Lenis only when reduced motion is inactive; destroy cleanly on toggle or unmount.
  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.095,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;

    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  // Guarantee scroll unlock and key listener teardown on completion, Escape, or unmount.
  useEffect(() => {
    document.documentElement.dataset.introState = isIntroActive
      ? "pending"
      : "done";

    if (!isIntroActive) {
      delete document.documentElement.dataset.scrollLocked;
      lenisRef.current?.start();
      return;
    }

    document.documentElement.dataset.scrollLocked = "true";
    lenisRef.current?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setHandoffFromCurtain(false);
        completeIntro();
        return;
      }

      if (SCROLL_LOCK_KEYS.has(event.key)) {
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      delete document.documentElement.dataset.scrollLocked;
      document.documentElement.dataset.introState = "done";
      lenisRef.current?.start();
    };
  }, [isIntroActive, completeIntro]);

  // Enforce accessibility bypass if reduced-motion switches on dynamically.
  useEffect(() => {
    if (prefersReducedMotion && isIntroActive) {
      setHandoffFromCurtain(false);
      completeIntro();
    }
  }, [prefersReducedMotion, isIntroActive, completeIntro]);

  // Beat 1 -> Beat 2 ("The Seal & Breath": hold sealed 100 circle still for 250ms).
  useEffect(() => {
    if (phase === "calibrating" && isComplete) {
      setPhase("seal");
    }
  }, [phase, isComplete]);

  // Beat 2 -> Beat 3a ("Fade": 200ms calm fade-out of 100 and bottom-left metadata).
  useEffect(() => {
    if (phase !== "seal") return;

    const timerId = window.setTimeout(() => {
      setPhase("fading");
    }, SEAL_BREATH_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [phase]);

  // Beat 3a -> Beat 3b ("The Reveal": 0.75s backdrop dissolve + 0.85s SANUSH handoff + staggered Hero entrance).
  useEffect(() => {
    if (phase !== "fading") return;

    const timerId = window.setTimeout(() => {
      setPhase("revealing");
    }, FADE_OUT_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [phase]);

  // Beat 3b safety completion fallback in case onAnimationComplete is interrupted.
  useEffect(() => {
    if (phase !== "revealing") return;

    const fallbackId = window.setTimeout(() => {
      completeIntro();
    }, REVEAL_FALLBACK_MS);

    return () => {
      window.clearTimeout(fallbackId);
    };
  }, [phase, completeIntro]);

  const handleNavigate = useCallback(
    (href: string) => {
      window.dispatchEvent(new CustomEvent("portfolio:close-inspection"));
      if (href === "#top") {
        if (lenisRef.current && !prefersReducedMotion) {
          lenisRef.current.scrollTo(0, { duration: 0.9 });
        } else {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        }
        document.getElementById("top")?.focus({ preventScroll: true });
        return;
      }

      const targetEl = document.querySelector<HTMLElement>(href);
      if (targetEl) {
        if (lenisRef.current && !prefersReducedMotion) {
          lenisRef.current.scrollTo(targetEl, { duration: 0.9 });
        } else {
          targetEl.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
          });
        }
        targetEl.focus({ preventScroll: true });
      }
    },
    [prefersReducedMotion],
  );

  // Trigger Hero entrance masks seamlessly as the preloader circle begins contracting.
  const revealStarted = phase === "revealing" || phase === "done";

  return (
    <MotionConfig reducedMotion="user">
      {/* Use overflow-x-clip (never overflow-hidden) so desktop position:sticky works cleanly */}
      <div
        id="top"
        tabIndex={-1}
        className="relative min-h-dvh w-full overflow-x-clip bg-[#F3F1EC] text-[#111110] outline-none"
      >
        <LayoutGroup id="intro">
          {isIntroActive && (
            <LoadingScreen
              phase={phase}
              progress={progress}
              registerFrameDriver={registerFrameDriver}
            />
          )}

          <Header
            phase={phase}
            handoffFromCurtain={handoffFromCurtain}
            prefersReducedMotion={prefersReducedMotion}
            revealStarted={revealStarted}
            onHandoffComplete={completeIntro}
            onNavigate={handleNavigate}
          />
        </LayoutGroup>

        <main
          data-testid="page-stage"
          inert={isIntroActive}
          aria-hidden={isIntroActive}
          className={`relative w-full ${!revealStarted ? "invisible" : ""}`}
        >
          <Act01Hero
            revealStarted={revealStarted}
            handoffFromCurtain={handoffFromCurtain}
            prefersReducedMotion={prefersReducedMotion}
            isMobile={isMobile}
            onNavigate={handleNavigate}
          />

          <Act02ScreeningRoom />
          <Act03About />
          <ContactSection id="contact" />
        </main>
      </div>
    </MotionConfig>
  );
}

export default App;
