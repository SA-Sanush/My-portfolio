import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { APPLE_EASE } from "../lib/motion";

interface ExitConfirmModalProps {
  url: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

function getHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

/**
 * Editorial confirmation dialog shown before opening any external website from the portfolio.
 */
export function ExitConfirmModal({
  url,
  onCancel,
  onConfirm,
}: ExitConfirmModalProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stayButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!url) return;

    const prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stayButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [url, onCancel]);

  const hostname = url ? getHostname(url) : "";

  return (
    <AnimatePresence>
      {url && (
        <motion.div
          key="exit-confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-confirm-title"
          data-testid="exit-confirm-modal"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0 : 0.16 } }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: APPLE_EASE }}
          onClick={onCancel}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#181715]/55 px-6 backdrop-blur-[2px]"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, transition: { duration: 0.15 } }
            }
            transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] border border-[#D8D5CE] bg-[#F3F1EC] p-6 text-[#111110] md:p-8"
          >
            <p className="m-0 font-meta text-meta font-medium uppercase tracking-[0.12em] text-[#9E4428]">
              LEAVING SITE
            </p>
            <h2
              id="exit-confirm-title"
              className="m-0 mt-2 font-masthead text-[clamp(28px,4vw,40px)] font-extrabold uppercase leading-[1.06] tracking-[-0.015em] text-[#111110]"
            >
              Leaving this portfolio
            </h2>
            <p className="m-0 mt-3 font-sans text-link font-normal leading-[1.45] text-[#4A4844]">
              You are about to visit <strong className="font-medium text-[#111110]">{hostname}</strong> in a new tab.
            </p>
            <p className="m-0 mt-2 break-all font-sans text-meta text-[#65625D]">
              {url}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-end gap-6">
              <button
                ref={stayButtonRef}
                type="button"
                data-testid="exit-confirm-cancel"
                onClick={onCancel}
                className="min-h-[44px] cursor-pointer whitespace-nowrap bg-transparent p-0 font-sans text-link font-normal text-[#4A4844] transition-colors duration-200 hover:text-[#111110] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110]"
              >
                Stay here
              </button>
              <button
                type="button"
                data-testid="exit-confirm-continue"
                onClick={onConfirm}
                className="min-h-[44px] cursor-pointer whitespace-nowrap border-b border-[#111110] bg-transparent pb-[2px] font-sans text-link font-medium text-[#111110] transition-colors duration-200 hover:border-[#9E4428] hover:text-[#9E4428] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111110]"
              >
                Continue to {hostname} →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
