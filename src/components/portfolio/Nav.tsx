import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navItems } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

export function Nav() {
  const { muted, toggleMuted } = useSound();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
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
        "fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200",
        scrolled || open
          ? "border-border bg-background/92 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4 lg:px-10"
      >
        {/* Zone 1: single text wordmark */}
        <a
          href="#top"
          className="shrink-0 whitespace-nowrap font-display text-xl font-medium italic text-ink"
          aria-label="Adrita Guha, back to top"
        >
          adrita<span className="text-plum">.</span>
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <ul className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active === item.id ? "true" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap text-sm transition-colors hover:text-ink",
                  active === item.id
                    ? "font-medium text-ink underline decoration-primary decoration-2 underline-offset-8"
                    : "text-muted-foreground",
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Zone 3: single action (sound toggle + mobile drawer trigger) */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={toggleMuted}
            aria-pressed={muted}
            aria-label={muted ? "Turn sounds on" : "Mute sounds"}
            className="grid size-10 place-items-center rounded-lg text-ink transition-colors hover:bg-lavender-soft"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-lg text-ink transition-colors hover:bg-lavender-soft lg:hidden"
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
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-base font-medium text-ink hover:bg-lavender-soft"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  );
}
