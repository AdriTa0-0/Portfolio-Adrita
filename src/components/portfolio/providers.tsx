import { ArrowUpRight } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* ---------- Sound: nothing plays until the visitor clicks something ---------- */

type SoundApi = {
  muted: boolean;
  toggleMuted: () => void;
  meow: () => void;
  meowProximity: () => void;
  purr: () => void;
  pop: () => void;
  chessMove: () => void;
  chessCapture: () => void;
  bounce: (strength?: number) => void;
  unlocked: () => boolean;
};
const SoundContext = createContext<SoundApi | null>(null);
const STORAGE_KEY = "adrita-sound-muted";

export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const unlockedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) === "1";
    mutedRef.current = stored;
    setMuted(stored);

    // Unlock audio on the visitor's first real gesture so proximity meows work cleanly.
    const unlock = () => {
      unlockedRef.current = true;
      if (!mutedRef.current) {
        const Ctor = window.AudioContext;
        if (Ctor) {
          if (!ctxRef.current) ctxRef.current = new Ctor();
          if (ctxRef.current.state === "suspended") void ctxRef.current.resume().catch(() => {});
        }
      }
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("keydown", unlock, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const getContext = useCallback((requireUnlocked = false) => {
    if (mutedRef.current) return null;
    if (requireUnlocked && !unlockedRef.current) return null;
    if (!ctxRef.current) {
      const Ctor = window.AudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === "suspended") {
      void ctxRef.current.resume().catch(() => {});
    }
    if (requireUnlocked && ctxRef.current.state !== "running") return null;
    return ctxRef.current;
  }, []);

  const meow = useCallback(
    (fromProximity = false) => {
      const ctx = getContext(fromProximity);
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(fromProximity ? 600 : 560, now);
      osc.frequency.exponentialRampToValueAtTime(fromProximity ? 980 : 940, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(530, now + 0.38);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(920, now);
      filter.frequency.linearRampToValueAtTime(1750, now + 0.13);
      filter.frequency.linearRampToValueAtTime(1020, now + 0.38);
      filter.Q.value = 3;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(fromProximity ? 0.065 : 0.1, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    },
    [getContext],
  );

  const purr = useCallback(() => {
    const ctx = getContext(false);
    if (!ctx) return;
    const now = ctx.currentTime;
    const carrier = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    carrier.type = "triangle";
    carrier.frequency.setValueAtTime(28, now);
    carrier.frequency.linearRampToValueAtTime(32, now + 0.28);
    carrier.frequency.linearRampToValueAtTime(26, now + 0.6);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.032, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(140, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    lfo.connect(lfoGain).connect(gain.gain);
    carrier.connect(filter).connect(gain).connect(ctx.destination);
    carrier.start(now);
    lfo.start(now);
    carrier.stop(now + 0.65);
    lfo.stop(now + 0.65);
  }, [getContext]);

  const pop = useCallback(() => {
    unlockedRef.current = true;
    const ctx = getContext(false);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }, [getContext]);

  const chessMove = useCallback(() => {
    const ctx = getContext(false);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.07);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }, [getContext]);

  const chessCapture = useCallback(() => {
    const ctx = getContext(false);
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }, [getContext]);

  const bounce = useCallback(
    (strength = 0.7) => {
      const ctx = getContext(false);
      if (!ctx) return;
      const level = Math.max(0.015, Math.min(0.08, strength * 0.065));
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(190 + strength * 90, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },
    [getContext],
  );

  const toggleMuted = useCallback(() => {
    unlockedRef.current = true;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  }, []);

  const unlocked = useCallback(() => unlockedRef.current, []);

  const value = useMemo(
    () => ({
      muted,
      toggleMuted,
      meow: () => meow(false),
      meowProximity: () => meow(true),
      purr,
      pop,
      chessMove,
      chessCapture,
      bounce,
      unlocked,
    }),
    [muted, toggleMuted, meow, purr, pop, chessMove, chessCapture, bounce, unlocked],
  );
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
  const value = useContext(SoundContext);
  if (!value) throw new Error("useSound must be used inside SoundProvider");
  return value;
}

/* ---------- Pending, Certificate Preview & Video Preview dialogs ---------- */

export type CertificatePreview = {
  title: string;
  subtitle?: string;
  url: string;
};

export type VideoPreview = {
  title: string;
  subtitle?: string;
  url: string;
};

export function isLocalCertificateUrl(url: string | null | undefined): url is string {
  return Boolean(url && url.startsWith("/"));
}

function isImageCertificate(url: string): boolean {
  return /\.(png|jpe?g|webp|gif)$/i.test(url.split("?")[0] ?? "");
}

function toYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId = "";
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.replace("/", "");
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v") ?? parsed.pathname.split("/embed/")[1] ?? "";
    }
    if (!videoId) return null;
    const rawStart = parsed.searchParams.get("t") ?? parsed.searchParams.get("start");
    const startSec = rawStart ? Number.parseInt(rawStart.replace(/s$/i, ""), 10) : 0;
    const params = new URLSearchParams({ autoplay: "1", rel: "0" });
    if (Number.isFinite(startSec) && startSec > 0) params.set("start", String(startSec));
    return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
  } catch {
    return null;
  }
}

type PendingNotice = { title: string; body: string };
const PendingContext = createContext<((notice: PendingNotice) => void) | null>(null);
const CertificatePreviewContext = createContext<((cert: CertificatePreview) => void) | null>(null);
const VideoPreviewContext = createContext<((video: VideoPreview) => void) | null>(null);

export function PendingProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<PendingNotice | null>(null);
  const [open, setOpen] = useState(false);
  const [certificate, setCertificate] = useState<CertificatePreview | null>(null);
  const [certOpen, setCertOpen] = useState(false);
  const [video, setVideo] = useState<VideoPreview | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);

  const show = useCallback((next: PendingNotice) => {
    setNotice(next);
    setOpen(true);
  }, []);

  const showCertificate = useCallback((next: CertificatePreview) => {
    setCertificate(next);
    setCertOpen(true);
  }, []);

  const showVideo = useCallback((next: VideoPreview) => {
    setVideo(next);
    setVideoOpen(true);
  }, []);

  const isImage = certificate ? isImageCertificate(certificate.url) : false;
  const embedUrl = video && videoOpen ? toYouTubeEmbedUrl(video.url) : null;

  return (
    <PendingContext.Provider value={show}>
      <CertificatePreviewContext.Provider value={showCertificate}>
        <VideoPreviewContext.Provider value={showVideo}>
          {children}

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="rounded-3xl border-lavender bg-card sm:max-w-md">
              <DialogHeader>
                <p className="eyebrow">Coming soon</p>
                <DialogTitle className="font-display text-2xl font-medium">
                  {notice?.title}
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">
                  {notice?.body}
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>

          {/* Full-fit viewport-bounded Certificate Preview Modal */}
          <Dialog open={certOpen} onOpenChange={setCertOpen}>
            <DialogContent className="flex h-[90vh] w-[94vw] max-w-5xl flex-col gap-3 overflow-hidden rounded-3xl border-border bg-card p-4 shadow-lift sm:max-w-5xl sm:p-6">
              <DialogHeader className="shrink-0 pr-8 text-left">
                <p className="font-mono text-xs text-plum">Certificate preview</p>
                <DialogTitle className="font-display text-lg font-semibold leading-snug text-ink sm:text-2xl">
                  {certificate?.title}
                </DialogTitle>
                {certificate?.subtitle ? (
                  <DialogDescription className="text-sm text-muted-foreground">
                    {certificate.subtitle}
                  </DialogDescription>
                ) : null}
              </DialogHeader>

              {certificate ? (
                <div
                  className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-border bg-mist/45 p-2 select-none sm:p-4"
                  onContextMenu={(event) => event.preventDefault()}
                >
                  {isImage ? (
                    <img
                      src={certificate.url}
                      alt={certificate.title}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full rounded-lg object-contain shadow-xs select-none"
                    />
                  ) : (
                    <iframe
                      src={`${certificate.url}#view=FitH`}
                      title={`Certificate preview: ${certificate.title}`}
                      className="h-full w-full bg-background"
                    />
                  )}
                </div>
              ) : null}

              {certificate ? (
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-muted-foreground">
                    View-only preview. Right-click saving is disabled.
                  </p>
                  <a
                    href={certificate.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/35 hover:bg-lavender-soft"
                  >
                    Open in new tab <ArrowUpRight className="size-4" />
                  </a>
                </div>
              ) : null}
            </DialogContent>
          </Dialog>

          {/* In-page YouTube Video Preview Modal (unmounts iframe on close) */}
          <Dialog
            open={videoOpen}
            onOpenChange={(nextOpen) => {
              setVideoOpen(nextOpen);
              if (!nextOpen) setVideo(null);
            }}
          >
            <DialogContent className="flex w-[94vw] max-w-4xl flex-col gap-3 overflow-hidden rounded-3xl border-border bg-card p-4 shadow-lift sm:max-w-4xl sm:p-6">
              <DialogHeader className="shrink-0 pr-8 text-left">
                <p className="font-mono text-xs text-plum">Project demo video</p>
                <DialogTitle className="font-display text-lg font-semibold leading-snug text-ink sm:text-2xl">
                  {video?.title}
                </DialogTitle>
                {video?.subtitle ? (
                  <DialogDescription className="text-sm text-muted-foreground">
                    {video.subtitle}
                  </DialogDescription>
                ) : null}
              </DialogHeader>

              {embedUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border bg-ink">
                  <iframe
                    src={embedUrl}
                    title={`Video demo: ${video?.title ?? "Project demo"}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : null}

              {video ? (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 pt-1">
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-primary/35 hover:bg-lavender-soft"
                  >
                    Watch on YouTube <ArrowUpRight className="size-4" />
                  </a>
                </div>
              ) : null}
            </DialogContent>
          </Dialog>
        </VideoPreviewContext.Provider>
      </CertificatePreviewContext.Provider>
    </PendingContext.Provider>
  );
}

export function usePending() {
  const value = useContext(PendingContext);
  if (!value) throw new Error("usePending must be used inside PendingProvider");
  return value;
}

export function useCertificatePreview() {
  const value = useContext(CertificatePreviewContext);
  if (!value) throw new Error("useCertificatePreview must be used inside PendingProvider");
  return value;
}

export function useVideoPreview() {
  const value = useContext(VideoPreviewContext);
  if (!value) throw new Error("useVideoPreview must be used inside PendingProvider");
  return value;
}
