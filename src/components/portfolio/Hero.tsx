import { ClientOnly } from "@tanstack/react-router";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, FileDown } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import avatarUrl from "@/assets/avatar.webp";
import { identity } from "@/content/portfolio";
import { usePending } from "./providers";

const HeroScene = lazy(() => import("./HeroScene"));

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Shown before the 3D scene loads and on devices without WebGL. */
function FloatingShapes() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="drift absolute left-[6%] top-[22%] size-16 rounded-full bg-lavender" style={{ ["--tilt" as string]: "-8deg" }} />
      <div className="drift absolute right-[8%] top-[16%] size-24 rounded-full bg-sky [animation-delay:-2s]" />
      <div className="drift absolute bottom-[18%] right-[12%] size-14 rounded-2xl bg-sky [animation-delay:-4s]" style={{ ["--tilt" as string]: "18deg" }} />
      <div className="drift absolute bottom-[26%] left-[10%] size-10 rounded-xl bg-mist [animation-delay:-1s]" style={{ ["--tilt" as string]: "30deg" }} />
    </div>
  );
}

function Backdrop() {
  const reduce = useReducedMotion() ?? false;
  const holder = useRef<HTMLDivElement>(null);
  const [webgl, setWebgl] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setWebgl(supportsWebGL());
    const el = holder.current;
    if (!el) return;
    // Stop rendering the 3D scene once the opening screen is scrolled away.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={holder} className="absolute inset-0 -z-10">
      {webgl ? (
        <Suspense fallback={<FloatingShapes />}>
          <HeroScene active={visible} reduce={reduce} />
        </Suspense>
      ) : (
        <FloatingShapes />
      )}
    </div>
  );
}

/**
 * The avatar is a 2D illustration made from Adrita's photograph, placed inside
 * the 3D scene. To swap in an animated GLB/GLTF model later, replace the <img>
 * here with a model component; nothing else in the hero depends on it.
 */
function AvatarSlot() {
  return (
    <img
      src={avatarUrl}
      alt="Illustrated portrait of Adrita Guha smiling and making a peace sign, wearing a lavender shirt"
      width={820}
      height={1025}
      fetchPriority="high"
      className="absolute inset-x-0 bottom-0 mx-auto w-[108%] max-w-none -translate-x-[4%] select-none"
      draggable={false}
    />
  );
}

function Letters({ text, startDelay }: { text: string; startDelay: number }) {
  return (
    <span aria-hidden>
      {text.split("").map((char, index) => (
        <span key={index} className="letter-rise" style={{ animationDelay: `${startDelay + index * 0.045}s` }}>
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const showPending = usePending();
  const root = useRef<HTMLElement>(null);

  // Scroll parallax: the portrait arch and the orbit rings drift at different speeds.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const trigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 };
      gsap.to("[data-parallax='arch']", { yPercent: -10, scrollTrigger: trigger });
      gsap.to("[data-parallax='rings']", { yPercent: 14, rotate: 12, scrollTrigger: trigger });
      gsap.to("[data-parallax='title']", { yPercent: 18, scrollTrigger: trigger });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="top" className="grain relative isolate overflow-hidden px-6 pb-28 pt-32 lg:min-h-svh lg:px-10 lg:pb-36 lg:pt-40">
      <ClientOnly fallback={null}>
        <Backdrop />
      </ClientOnly>

      <div className="relative mx-auto max-w-6xl">
        <p className="fade-up font-mono text-sm text-plum sm:text-base">
          <span className="text-foreground/40">&gt;</span> {identity.greeting}
          <span className="ml-1 inline-block h-4 w-2 translate-y-0.5 bg-plum motion-safe:animate-[blink_1.1s_steps(1)_infinite]" aria-hidden />
        </p>

        <h1
          data-parallax="title"
          aria-label={identity.heading}
          className="mt-4 font-display text-[clamp(4rem,14vw,12.5rem)] font-medium leading-[0.92] tracking-[-0.04em] text-ink"
        >
          <span className="block">
            <Letters text="Hi, I'm" startDelay={0.15} />
          </span>
          <span className="block pl-[0.35em] italic text-primary">
            <Letters text="Adrita." startDelay={0.5} />
          </span>
        </h1>

        {/* Portrait arch: overlaps the heading on large screens, stacks below it on small ones. */}
        <div
          data-parallax="arch"
          className="fade-up relative mx-auto mt-12 w-64 [animation-delay:0.7s] sm:w-80 lg:absolute lg:right-0 lg:top-4 lg:mt-0 lg:w-[min(34vw,26rem)]"
        >
          <div data-parallax="rings" className="pointer-events-none absolute -inset-10 sm:-inset-14" aria-hidden>
            <svg viewBox="0 0 400 480" className="size-full overflow-visible" fill="none">
              <ellipse cx="200" cy="250" rx="235" ry="92" className="stroke-plum/35" strokeWidth="1" strokeDasharray="2 9" transform="rotate(-18 200 250)" />
              <ellipse cx="200" cy="250" rx="205" ry="60" className="stroke-sky" strokeWidth="1.5" transform="rotate(14 200 250)" />
              <circle cx="14" cy="318" r="7" className="fill-plum" />
              <circle cx="396" cy="170" r="5" className="fill-sky" />
            </svg>
          </div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2.5rem] bg-lavender shadow-lift">
            <div className="dot-grid absolute inset-0 opacity-50" aria-hidden />
            <div className="absolute inset-x-6 bottom-0 top-[38%] rounded-t-full bg-sky/70" aria-hidden />
            <AvatarSlot />
          </div>
          <p className="mt-4 text-center font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted-foreground">
            {identity.university}
          </p>
        </div>

        <div className="fade-up mt-12 max-w-md [animation-delay:0.9s] lg:mt-14">
          <p className="font-display text-2xl italic text-plum sm:text-3xl">{identity.title}</p>
          <p className="mt-4 text-lg leading-relaxed text-foreground/80">{identity.intro}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground shadow-soft transition-transform hover:-translate-y-0.5"
            >
              Explore My Work
              <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" />
            </a>
            {identity.cvUrl ? (
              <a
                href={identity.cvUrl}
                download
                className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/70 px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
              >
                <FileDown className="size-4" /> Download CV
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  showPending({
                    title: "CV on its way",
                    body: "Adrita's CV hasn't been uploaded yet. This button will download it as soon as it's added.",
                  })
                }
                className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-background/70 px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-lavender-soft"
              >
                <FileDown className="size-4" /> Download CV
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
