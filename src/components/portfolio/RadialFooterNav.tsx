import {
  Award,
  Briefcase,
  FlaskConical,
  FolderGit2,
  Home,
  Mail,
  Palette,
  Sparkles,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  angleToWedgeIndex,
  computeEyePairOffset,
  describeWedgePath,
  lerpValue,
  polarToCartesian,
} from "@/lib/radial-nav";
import { cn } from "@/lib/utils";
import { useSound } from "./providers";

const RADIAL_ITEMS = [
  { id: "top", label: "Home", Icon: Home },
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "skills", label: "Skills", Icon: Sparkles },
  { id: "achievements", label: "Awards", Icon: Award },
  { id: "projects", label: "Projects", Icon: FolderGit2 },
  { id: "research", label: "Research", Icon: FlaskConical },
  { id: "creations", label: "Visuals", Icon: Palette },
  { id: "contact", label: "Contact", Icon: Mail },
] as const;

const VIEW_SIZE = 200;
const CX = VIEW_SIZE / 2;
const CY = VIEW_SIZE / 2;
const OUTER_R = 92;
const MID_R = 52;
const INNER_PETAL_OUTER = 47;
const INNER_PETAL_INNER = 25;
const STEP_DEG = 360 / RADIAL_ITEMS.length;
const GAP_DEG = 3.0;

/**
 * Compact ~180px frosted glassmorphic 8-wedge circular radial navigation dial
 * tucked beside the closing note. Uses silky cubic-bezier wedge transitions
 * and a damped rAF loop for the two tiny tracking eye dots in the center hub.
 */
export function RadialFooterNav() {
  const { pop } = useSound();
  const wrapRef = useRef<HTMLDivElement>(null);
  const eyeGroupRef = useRef<SVGGElement>(null);
  const eyeTargetRef = useRef({ x: 0, y: 0 });
  const eyeCurrentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const startEyeLoop = useCallback(() => {
    if (rafRef.current) return;
    const tick = () => {
      const cur = eyeCurrentRef.current;
      const tgt = eyeTargetRef.current;
      cur.x = lerpValue(cur.x, tgt.x, 0.16);
      cur.y = lerpValue(cur.y, tgt.y, 0.16);
      if (Math.abs(cur.x - tgt.x) < 0.01 && Math.abs(cur.y - tgt.y) < 0.01) {
        cur.x = tgt.x;
        cur.y = tgt.y;
        if (eyeGroupRef.current) {
          eyeGroupRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
        }
        rafRef.current = 0;
        return;
      }
      if (eyeGroupRef.current) {
        eyeGroupRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, []);

  const updateFromPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);

    eyeTargetRef.current = computeEyePairOffset(dx, dy, 5.0);
    startEyeLoop();

    if (dist > rect.width * 0.13 && dist < rect.width * 0.58) {
      setHoveredIdx(angleToWedgeIndex(dx, dy, RADIAL_ITEMS.length));
    } else if (dist <= rect.width * 0.13) {
      setHoveredIdx(null);
    }
  };

  const resetPointer = () => {
    setHoveredIdx(null);
    eyeTargetRef.current = { x: 0, y: 0 };
    startEyeLoop();
  };

  const handleSelect = (id: string) => {
    pop();
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activeItem = hoveredIdx !== null ? RADIAL_ITEMS[hoveredIdx] : null;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <div
        ref={wrapRef}
        onPointerMove={updateFromPointer}
        onPointerLeave={resetPointer}
        aria-label="Circular footer navigation"
        role="navigation"
        className="relative size-[176px] shrink-0 transform-gpu select-none rounded-full border border-white/75 bg-white/50 p-1.5 shadow-[0_18px_38px_-18px_rgba(74,66,122,0.28),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:size-[184px]"
      >
        {/* Ambient soft lavender glow behind the glass dial */}
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-3 -z-10 rounded-full bg-[radial-gradient(circle,rgba(196,184,238,0.34)_0%,rgba(220,234,252,0.2)_48%,transparent_72%)] blur-lg"
        />

        <svg viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`} className="size-full overflow-visible">
          <defs>
            <linearGradient id="radialGlassIdle" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.78)" />
              <stop offset="100%" stopColor="rgba(232,226,247,0.52)" />
            </linearGradient>
            <linearGradient id="radialGlassActive" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(99,83,156,0.96)" />
              <stop offset="100%" stopColor="rgba(128,112,188,0.9)" />
            </linearGradient>
            <linearGradient id="radialPetalIdle" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(238,233,252,0.86)" />
              <stop offset="100%" stopColor="rgba(216,208,242,0.54)" />
            </linearGradient>
          </defs>

          {RADIAL_ITEMS.map((item, idx) => {
            const centerAngle = idx * STEP_DEG;
            const startDeg = centerAngle - STEP_DEG / 2 + GAP_DEG;
            const endDeg = centerAngle + STEP_DEG / 2 - GAP_DEG;
            const active = hoveredIdx === idx;
            const iconPt = polarToCartesian(CX, CY, (OUTER_R + MID_R) / 2, centerAngle);
            const outerPath = describeWedgePath(
              CX,
              CY,
              MID_R,
              active ? OUTER_R + 4.5 : OUTER_R,
              startDeg,
              endDeg,
            );
            const innerPetalPath = describeWedgePath(
              CX,
              CY,
              INNER_PETAL_INNER,
              active ? INNER_PETAL_OUTER + 2 : INNER_PETAL_OUTER,
              startDeg + 1.5,
              endDeg - 1.5,
            );
            const Icon = item.Icon;

            return (
              <g
                key={item.id}
                role="link"
                tabIndex={0}
                aria-label={`Jump to ${item.label}`}
                onPointerEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                onClick={() => handleSelect(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(item.id);
                  }
                }}
                className="cursor-pointer focus:outline-hidden"
              >
                <path
                  d={outerPath}
                  fill={active ? "url(#radialGlassActive)" : "url(#radialGlassIdle)"}
                  stroke={active ? "rgba(255,255,255,0.85)" : "rgba(74,66,122,0.16)"}
                  strokeWidth={active ? 1.2 : 0.85}
                  className="transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <path
                  d={innerPetalPath}
                  fill={active ? "rgba(255,255,255,0.95)" : "url(#radialPetalIdle)"}
                  stroke={active ? "rgba(99,83,156,0.35)" : "rgba(255,255,255,0.78)"}
                  strokeWidth="0.85"
                  className="transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
                <foreignObject
                  x={iconPt.x - 12}
                  y={iconPt.y - 12}
                  width={24}
                  height={24}
                  className="pointer-events-none overflow-visible"
                >
                  <div className="flex size-full items-center justify-center">
                    <Icon
                      className={cn(
                        "size-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                        active ? "scale-115 text-white" : "text-plum",
                      )}
                      aria-hidden
                    />
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* Center frosted circular hub */}
          <circle
            cx={CX}
            cy={CY}
            r={20.5}
            fill="rgba(250,249,253,0.95)"
            stroke="rgba(74,66,122,0.22)"
            strokeWidth="1"
          />

          {/* Two tiny smooth cursor-tracking eye dots inside the center hub */}
          <g ref={eyeGroupRef} aria-hidden>
            <circle cx={CX - 3.8} cy={CY - 0.5} r={2} fill="#161328" />
            <circle cx={CX + 3.8} cy={CY - 0.5} r={2} fill="#161328" />
            <circle cx={CX - 3.2} cy={CY - 1.2} r={0.65} fill="#ffffff" />
            <circle cx={CX + 4.4} cy={CY - 1.2} r={0.65} fill="#ffffff" />
          </g>
        </svg>
      </div>

      {/* Crisp single-line label smoothly showing the hovered section */}
      <span
        aria-live="polite"
        className={cn(
          "h-4 font-mono text-[11px] tracking-wide transition-colors duration-200",
          activeItem ? "font-medium text-primary" : "text-muted-foreground/80",
        )}
      >
        {activeItem ? activeItem.label : "Jump to section"}
      </span>
    </div>
  );
}
