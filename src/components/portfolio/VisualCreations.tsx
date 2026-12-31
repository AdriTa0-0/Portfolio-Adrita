import { useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  visualCreations,
  visualCreationsHeading,
  visualCreationsSubtitle,
  type VisualCreation,
  type VisualCreationShape,
} from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Section, SectionHeading } from "./primitives";

function maskClasses(shape: VisualCreationShape): string {
  switch (shape) {
    case "circle":
      return "rounded-full";
    case "pill":
      return "rounded-[2.25rem]";
    case "oval":
    default:
      return "rounded-[1.75rem]";
  }
}

type MarqueeRowProps = {
  items: VisualCreation[];
  direction: -1 | 1;
  speedPxPerSec: number;
  pausedExternally: boolean;
  onSelect: (item: VisualCreation) => void;
};

function MarqueeRow({
  items,
  direction,
  speedPxPerSec,
  pausedExternally,
  onSelect,
}: MarqueeRowProps) {
  const reduce = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const halfWidthRef = useRef(0);
  const hoveredRef = useRef(false);
  const draggingRef = useRef(false);
  const pointerDownRef = useRef(false);
  const startXRef = useRef(0);
  const startOffsetRef = useRef(0);
  const movedDistRef = useRef(0);
  const [dragging, setDragging] = useState(false);

  const normalizeOffset = useCallback((value: number) => {
    const width = halfWidthRef.current;
    if (width <= 0) return value;
    let next = value % width;
    if (next > 0) next -= width;
    return next;
  }, []);

  useEffect(() => {
    const measure = () => {
      if (!firstSetRef.current) return;
      halfWidthRef.current = firstSetRef.current.getBoundingClientRect().width;
      if (offsetRef.current === 0 && direction === 1 && halfWidthRef.current > 0) {
        offsetRef.current = -halfWidthRef.current * 0.5;
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (firstSetRef.current) ro.observe(firstSetRef.current);
    return () => ro.disconnect();
  }, [direction]);

  useEffect(() => {
    if (reduce) return;
    const container = containerRef.current;
    let rafId = 0;
    let running = false;
    let inView = true;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        running = false;
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (
        !hoveredRef.current &&
        !draggingRef.current &&
        !pausedExternally &&
        halfWidthRef.current > 0
      ) {
        offsetRef.current = normalizeOffset(offsetRef.current + direction * speedPxPerSec * dt);
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !inView || document.hidden) return;
      running = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      running = false;
    };

    let observer: IntersectionObserver | null = null;
    if (container && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          if (inView) start();
          else stop();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(container);
    } else {
      start();
    }

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [direction, normalizeOffset, pausedExternally, reduce, speedPxPerSec]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerDownRef.current = true;
    draggingRef.current = false;
    startXRef.current = event.clientX;
    startOffsetRef.current = offsetRef.current;
    movedDistRef.current = 0;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    const dx = event.clientX - startXRef.current;
    movedDistRef.current = Math.max(movedDistRef.current, Math.abs(dx));
    // Only capture the pointer once the user actually drags so normal clicks always fire on buttons.
    if (!draggingRef.current && movedDistRef.current > 6) {
      draggingRef.current = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // ignore if pointer is no longer active
      }
    }
    if (draggingRef.current) {
      offsetRef.current = normalizeOffset(startOffsetRef.current + dx);
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    }
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerDownRef.current) return;
    pointerDownRef.current = false;
    const wasDragging = draggingRef.current;
    draggingRef.current = false;
    if (wasDragging) {
      setDragging(false);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // ignore if capture was already released
      }
    }
  };

  const handleTileClick = (item: VisualCreation) => {
    if (movedDistRef.current > 6) {
      movedDistRef.current = 0;
      return;
    }
    onSelect(item);
  };

  const renderSet = (setKey: string, isDuplicate = false) => (
    <div
      key={setKey}
      ref={isDuplicate ? undefined : firstSetRef}
      aria-hidden={isDuplicate || undefined}
      className="flex shrink-0 items-start gap-6 pr-6 sm:gap-7 sm:pr-7"
    >
      {items.map((item) => (
        <figure
          key={`${setKey}-${item.id}`}
          className="group flex shrink-0 flex-col items-center"
        >
          <button
            type="button"
            tabIndex={isDuplicate ? -1 : 0}
            onClick={() => handleTileClick(item)}
            aria-label={`View artwork: ${item.title}`}
            className={cn(
              "relative block h-48 overflow-hidden border border-border/80 bg-card/90 p-2 shadow-soft transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.035] hover:border-primary/40 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50 sm:h-56",
              maskClasses(item.shape),
            )}
          >
            <img
              src={item.image}
              alt={item.title}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              loading="lazy"
              referrerPolicy="no-referrer"
              className={cn(
                "pointer-events-none block h-full w-auto max-w-none select-none object-contain",
                item.shape === "circle"
                  ? "aspect-square rounded-full"
                  : item.shape === "pill"
                    ? "rounded-[1.75rem]"
                    : "rounded-[1.25rem]",
              )}
            />
          </button>

          <figcaption className="mt-2.5 max-w-[15rem] truncate text-center font-display text-sm font-medium text-ink transition-colors duration-200 group-hover:text-primary sm:text-[0.95rem]">
            {item.title}
          </figcaption>
        </figure>
      ))}
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-full touch-pan-y select-none overflow-hidden py-2",
        dragging ? "cursor-grabbing" : "cursor-grab",
      )}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {renderSet("a", false)}
        {renderSet("b", true)}
      </div>
    </div>
  );
}

export function VisualCreations() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const row1 = useMemo(() => visualCreations.filter((item) => item.row === 1), []);
  const row2 = useMemo(() => visualCreations.filter((item) => item.row === 2), []);

  const activeItem = activeIndex !== null ? (visualCreations[activeIndex] ?? null) : null;

  const openItem = useCallback((item: VisualCreation) => {
    const idx = visualCreations.findIndex((entry) => entry.id === item.id);
    if (idx >= 0) setActiveIndex(idx);
  }, []);

  const stepItem = useCallback((delta: number) => {
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + delta + visualCreations.length) % visualCreations.length;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") stepItem(-1);
      else if (event.key === "ArrowRight") stepItem(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, stepItem]);

  return (
    <Section id="creations" className="overflow-hidden bg-background py-8 sm:py-10">
      <SectionHeading
        index="06"
        eyebrow="Graphic design"
        title={visualCreationsHeading}
        subtitle={visualCreationsSubtitle}
        className="max-w-none"
        subtitleClassName="max-w-none lg:whitespace-nowrap"
      />

      <p className="mt-3 font-mono text-xs text-muted-foreground">
        Hover to pause · drag or swipe to browse · click any piece to zoom
      </p>

      {/* Full-bleed marquee container with soft fade edges */}
      <div className="relative -mx-6 mt-10 space-y-6 lg:-mx-10">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-background to-transparent sm:w-20"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background to-transparent sm:w-20"
        />

        <MarqueeRow
          items={row1}
          direction={-1}
          speedPxPerSec={38}
          pausedExternally={activeItem !== null}
          onSelect={openItem}
        />
        <MarqueeRow
          items={row2}
          direction={1}
          speedPxPerSec={30}
          pausedExternally={activeItem !== null}
          onSelect={openItem}
        />
      </div>

      {/* Lightbox zoom modal with full uncropped image, heading, and description */}
      <Dialog
        open={activeItem !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="flex h-[90vh] w-[94vw] max-w-5xl flex-col gap-3 overflow-hidden rounded-3xl border-border bg-card p-4 shadow-lift sm:max-w-5xl sm:p-6">
          {activeItem ? (
            <>
              <DialogHeader className="shrink-0 pr-8 text-left">
                <p className="font-mono text-xs tabular-nums text-plum">
                  {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(visualCreations.length).padStart(2, "0")}
                </p>
                <DialogTitle className="font-display text-xl font-semibold leading-snug text-ink sm:text-2xl">
                  {activeItem.title}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                  {activeItem.description}
                </DialogDescription>
              </DialogHeader>

              <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border bg-mist/40 p-2 sm:p-4">
                <img
                  key={activeItem.id}
                  src={activeItem.image}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full rounded-xl object-contain shadow-xs animate-[fade-up_0.28s_cubic-bezier(0.2,0.8,0.2,1)_both]"
                />
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => stepItem(-1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/35 hover:bg-lavender-soft"
                >
                  <ChevronLeft className="size-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={() => stepItem(1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/35 hover:bg-lavender-soft"
                >
                  Next <ChevronRight className="size-4" />
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
