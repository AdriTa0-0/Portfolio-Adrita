import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navItems } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

/** Animated squiggly SVG underline that draws in smoothly on hover and retracts on leave. */
function WavyUnderline() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 80 10"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full overflow-visible"
    >
      <path
        d="M2 6 C 12 1.5, 22 9.5, 32 5 S 52 1, 62 5.5 S 73 8.5, 78 4.5"
        pathLength={1}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="1.75"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="[stroke-dasharray:1] [stroke-dashoffset:1] opacity-0 transition-[stroke-dashoffset,opacity] duration-300 ease-out group-hover/nav:opacity-100 group-hover/nav:[stroke-dashoffset:0] group-focus-visible/nav:opacity-100 group-focus-visible/nav:[stroke-dashoffset:0]"
      />
    </svg>
  );
}

export function Nav() {
  const { muted, toggleMuted } = useSound();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("top");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
      if (window.scrollY < 140) {
        setActive("top");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const item of navItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transform-gpu border-b transition-colors duration-200",
        scrolled || open
          ? "border-border bg-background/95 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-3.5 lg:px-10"
      >
        {/* Zone 1: single text wordmark */}
        <a
          href="#top"
          className="shrink-0 whitespace-nowrap font-display text-xl font-medium italic text-ink"
          aria-label="Adrita Guha, back to top"
        >
          adrita<span className="text-plum">.</span>
        </a>

        {/* Zone 2: 8 compact single-line text links with wavy hover underline + active dot */}
        <ul className="hidden items-center gap-4 lg:flex xl:gap-5">
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "group/nav relative inline-flex shrink-0 flex-col items-center whitespace-nowrap pb-1 text-[13px] transition-colors duration-200 hover:text-ink",
                    isActive ? "font-medium text-ink" : "text-muted-foreground",
                  )}
                >
                  <span>{item.label}</span>
                  <WavyUnderline />
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -bottom-2 size-1 rounded-full bg-primary transition-all duration-200",
                      isActive
                        ? "scale-100 opacity-100 group-hover/nav:opacity-0"
                        : "scale-50 opacity-0",
                    )}
                  />
                </a>
              </li>
            );
          })}
        </ul>

        {/* Zone 3: sound toggle + mobile drawer trigger */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={toggleMuted}
            aria-pressed={muted}
            aria-label={muted ? "Turn sounds on" : "Mute sounds"}
            className="grid size-9 place-items-center rounded-lg text-ink transition-colors hover:bg-lavender-soft"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center rounded-lg text-ink transition-colors hover:bg-lavender-soft lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {open ? (
        <ul
          id="mobile-menu"
          className="border-t border-border bg-background px-6 py-3 lg:hidden"
        >
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-lavender-soft",
                    isActive && "bg-lavender-soft/60",
                  )}
                >
                  <span>{item.label}</span>
                  {isActive ? <span aria-hidden className="size-1.5 rounded-full bg-primary" /> : null}
                </a>
              </li>
            );
          })}
        </ul>
      ) : null}
    </header>
  );
}
