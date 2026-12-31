import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { identity } from "@/content/portfolio";

/**
 * Brief opening splash inspired by krarjan.dev's landing mode.
 * Smoothly reveals the hero after ~1.1s, can be skipped immediately on click/key,
 * and is bypassed completely when prefers-reduced-motion is enabled.
 */
export function IntroSplash() {
  const reduce = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (reduce) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => setVisible(false), 1150);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [dismiss, reduce]);

  if (reduce) return null;

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Intro greeting"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-background px-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <p className="font-mono text-sm text-plum">
              {identity.greeting}
              <span
                className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 bg-plum motion-safe:animate-[blink_0.9s_steps(1)_infinite]"
                aria-hidden
              />
            </p>
            <p className="mt-3 font-display text-5xl font-medium italic tracking-tight text-ink sm:text-6xl">
              adrita<span className="text-plum">.</span>
            </p>
            <div className="mx-auto mt-6 h-px w-32 overflow-hidden bg-border" aria-hidden>
              <div className="h-full origin-left bg-primary motion-safe:animate-[splash-line_1.05s_cubic-bezier(0.22,1,0.36,1)_both]" />
            </div>
          </motion.div>
          <p className="absolute bottom-8 font-mono text-xs text-muted-foreground">
            Click anywhere to skip
          </p>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
