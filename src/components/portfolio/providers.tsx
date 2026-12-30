import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/* ---------- Sound: nothing plays until the visitor clicks something ---------- */

type SoundApi = { muted: boolean; toggleMuted: () => void; meow: () => void; pop: () => void };
const SoundContext = createContext<SoundApi | null>(null);
const STORAGE_KEY = "adrita-sound-muted";

export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) === "1";
    mutedRef.current = stored;
    setMuted(stored);
  }, []);

  // Only ever called from click/keyboard handlers, so audio never autoplays.
  const getContext = useCallback(() => {
    if (mutedRef.current) return null;
    if (!ctxRef.current) {
      const Ctor = window.AudioContext;
      if (!Ctor) return null;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const meow = useCallback(() => {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.42);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.linearRampToValueAtTime(1700, now + 0.14);
    filter.frequency.linearRampToValueAtTime(1000, now + 0.42);
    filter.Q.value = 3;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }, [getContext]);

  const pop = useCallback(() => {
    const ctx = getContext();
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

  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  }, []);

  const value = useMemo(() => ({ muted, toggleMuted, meow, pop }), [muted, toggleMuted, meow, pop]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundApi {
  const value = useContext(SoundContext);
  if (!value) throw new Error("useSound must be used inside SoundProvider");
  return value;
}

/* ---------- Pending: one honest "not supplied yet" dialog for CV, certificates, links ---------- */

type PendingNotice = { title: string; body: string };
const PendingContext = createContext<((notice: PendingNotice) => void) | null>(null);

export function PendingProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<PendingNotice | null>(null);
  const [open, setOpen] = useState(false);
  const show = useCallback((next: PendingNotice) => {
    setNotice(next);
    setOpen(true);
  }, []);

  return (
    <PendingContext.Provider value={show}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl border-lavender bg-card sm:max-w-md">
          <DialogHeader>
            <p className="eyebrow">Coming soon</p>
            <DialogTitle className="font-display text-2xl font-medium">{notice?.title}</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">{notice?.body}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </PendingContext.Provider>
  );
}

export function usePending() {
  const value = useContext(PendingContext);
  if (!value) throw new Error("usePending must be used inside PendingProvider");
  return value;
}
