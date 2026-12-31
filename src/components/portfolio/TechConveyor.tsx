import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  TECH_CONVEYOR_TRACK_1,
  TECH_CONVEYOR_TRACK_2,
  TechLogo,
  type TechMeta,
} from "./TechLogo";

type ConveyorTrackProps = {
  items: TechMeta[];
  direction: "ltr" | "rtl";
  durationSec: number;
  tiltClass: string;
};

/**
 * Single seamless GSAP-driven marquee belt with subtle 3D depth.
 * Hovering any logo smoothly eases its belt to a pause and elevates that unit
 * forward in perspective so visitors can inspect the authentic brand mark.
 */
function ConveyorTrack({ items, direction, durationSec, tiltClass }: ConveyorTrackProps) {
  const reduce = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const inViewRef = useRef(true);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const el = trackRef.current;
    const container = containerRef.current;
    if (!el || reduce) return;

    const ctx = gsap.context(() => {
      // Seamless dual-copy loop: start at -50% for left→right, 0% for right→left.
      const fromX = direction === "ltr" ? -50 : 0;
      const toX = direction === "ltr" ? 0 : -50;
      gsap.set(el, { xPercent: fromX });
      tweenRef.current = gsap.to(el, {
        xPercent: toX,
        duration: durationSec,
        ease: "none",
        repeat: -1,
        force3D: true,
      });
    }, el);

    const syncPlayback = () => {
      const tween = tweenRef.current;
      if (!tween) return;
      if (inViewRef.current && !document.hidden) {
        tween.play();
        if (!hoveredRef.current) {
          gsap.to(tween, { timeScale: 1, duration: 0.25, ease: "power2.out", overwrite: true });
        }
      } else {
        tween.pause();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (container && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries.some((entry) => entry.isIntersecting);
          syncPlayback();
        },
        { rootMargin: "120px 0px" },
      );
      observer.observe(container);
    }

    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      tweenRef.current = null;
      ctx.revert();
    };
  }, [direction, durationSec, reduce]);

  const pauseSmooth = () => {
    hoveredRef.current = true;
    if (!tweenRef.current) return;
    gsap.to(tweenRef.current, { timeScale: 0, duration: 0.35, ease: "power2.out", overwrite: true });
  };

  const resumeSmooth = () => {
    hoveredRef.current = false;
    if (!tweenRef.current || !inViewRef.current) return;
    gsap.to(tweenRef.current, { timeScale: 1, duration: 0.45, ease: "power2.out", overwrite: true });
  };

  const renderGroup = (groupKey: string, duplicate = false) => (
    <div
      key={groupKey}
      aria-hidden={duplicate || undefined}
      className="flex shrink-0 items-center gap-8 pr-8 sm:gap-12 sm:pr-12"
    >
      {items.map((tech) => (
        <div
          key={`${groupKey}-${tech.id}`}
          onMouseEnter={pauseSmooth}
          onMouseLeave={resumeSmooth}
          onTouchStart={pauseSmooth}
          onTouchEnd={resumeSmooth}
          className="group/tech relative flex shrink-0 cursor-default items-center gap-3.5 px-3 py-2.5 transition-all duration-300 ease-out [transform-style:preserve-3d] hover:z-20 hover:scale-[1.14] hover:-translate-y-1.5"
        >
          {/* Subtle ambient brand glow visible on hover */}
          <span
            aria-hidden
            style={{ backgroundColor: tech.accent }}
            className="pointer-events-none absolute -inset-2 -z-10 rounded-full opacity-0 blur-xl transition-opacity duration-300 group-hover/tech:opacity-18"
          />

          <span className="grid size-10 shrink-0 place-items-center transition-transform duration-300 ease-out group-hover/tech:drop-shadow-md sm:size-12">
            <TechLogo id={tech.id} className="size-9 sm:size-10" />
          </span>

          <span className="whitespace-nowrap font-display text-lg font-medium tracking-tight text-ink/90 transition-colors duration-300 group-hover/tech:text-ink sm:text-xl">
            {tech.name}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden py-5 [perspective:1100px]">
      <div
        className={cn(
          "transition-transform duration-500 ease-out [transform-style:preserve-3d]",
          tiltClass,
          reduce && "overflow-x-auto",
        )}
      >
        <div ref={trackRef} className="flex w-max items-center will-change-transform">
          {renderGroup("a", false)}
          {renderGroup("b", true)}
        </div>
      </div>
    </div>
  );
}

/**
 * Infinite Tech Conveyor — replaces static skill buttons with two continuous
 * GSAP-powered opposite-scrolling logo belts with subtle 3D depth, authentic
 * full-color brand logos, and smooth pause-on-hover inspection.
 */
export function TechConveyor() {
  return (
    <div className="relative -mx-6 mt-6 overflow-hidden lg:-mx-10 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="space-y-3 sm:space-y-4">
        <ConveyorTrack
          items={TECH_CONVEYOR_TRACK_1}
          direction="ltr"
          durationSec={28}
          tiltClass="[transform:rotateX(7deg)] hover:[transform:rotateX(0deg)]"
        />
        <ConveyorTrack
          items={TECH_CONVEYOR_TRACK_2}
          direction="rtl"
          durationSec={32}
          tiltClass="[transform:rotateX(-5deg)] hover:[transform:rotateX(0deg)]"
        />
      </div>
    </div>
  );
}
