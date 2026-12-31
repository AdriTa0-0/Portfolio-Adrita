import { Check } from "lucide-react";
import { useState } from "react";
import { stickyNotes, type StickyNoteTodoItem } from "@/content/portfolio";
import { cn } from "@/lib/utils";
import { Reveal } from "./primitives";

function TapeStrip({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 rounded-[2px] border border-white/60 bg-white/55 shadow-xs backdrop-blur-[2px]",
        className,
      )}
    />
  );
}

function StickyChecklist({
  items,
  checked,
  onToggle,
  accentClass,
}: {
  items: StickyNoteTodoItem[];
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  accentClass: string;
}) {
  return (
    <ul className="mt-3 space-y-2">
      {items.map((item) => {
        const done = Boolean(checked[item.id]);
        return (
          <li key={item.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => onToggle(item.id)}
              className="group flex w-full items-start gap-2.5 rounded-md px-0.5 py-0.5 text-left text-[0.83rem] leading-snug text-ink/90 transition-colors hover:text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <span
                aria-hidden
                className={cn(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-[4px] border transition-colors",
                  done
                    ? accentClass
                    : "border-ink/30 bg-white/60 group-hover:border-ink/55",
                )}
              >
                {done ? <Check className="size-3 stroke-[2.75]" /> : null}
              </span>
              <span
                className={cn(
                  "transition-opacity duration-200",
                  done && "line-through opacity-55",
                )}
              >
                {item.label}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Casual pastel sticky note wall sitting in the open right side of the
 * Experience section. Checkboxes are interactive so visitors can tick them off.
 */
export function StickyNoteWall() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside aria-label="Pinned sticky notes" className="relative flex flex-col gap-5 lg:pt-8">
      {/* Row 1: Buttercream motivational quote + offset */}
      <Reveal delay={0.08} className="lg:self-start lg:pl-2">
        <div className="relative max-w-[15.5rem] -rotate-2 rounded-xl border border-[#EFE1A8] bg-[#FFF5CC] px-5 py-5 shadow-[0_10px_24px_-12px_rgba(92,77,42,0.28)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
          <TapeStrip className="-rotate-3" />
          <p className="font-display text-[1.08rem] italic leading-relaxed text-[#3B3018]">
            “{stickyNotes.quoteTop}”
          </p>
        </div>
      </Reveal>

      {/* Row 2: Soft lavender January 2027 To-Do List */}
      <Reveal delay={0.14} className="lg:self-end lg:pr-1">
        <div className="relative w-full max-w-[18.5rem] rotate-[1.8deg] rounded-xl border border-[#D9CFFF] bg-[#ECE6FF] px-5 py-5 shadow-[0_12px_28px_-14px_rgba(74,58,132,0.26)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
          <TapeStrip className="rotate-2" />
          <h3 className="font-display text-base font-semibold leading-tight text-[#2A2248]">
            {stickyNotes.todoHeading}
          </h3>
          <StickyChecklist
            items={stickyNotes.todos}
            checked={checked}
            onToggle={toggle}
            accentClass="border-[#6B54C7] bg-[#6B54C7] text-white"
          />
        </div>
      </Reveal>

      {/* Row 3: Sky pastel Assignments deadline + Pale rose motivational quote */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Reveal delay={0.2} className="lg:self-start">
          <div className="relative w-full max-w-[15rem] -rotate-[2.4deg] rounded-xl border border-[#C3E0F6] bg-[#DFF1FF] px-5 py-4 shadow-[0_10px_24px_-12px_rgba(40,86,120,0.25)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
            <TapeStrip className="-rotate-2" />
            <h3 className="font-display text-base font-semibold leading-tight text-[#1E3A52]">
              {stickyNotes.assignmentsHeading}
            </h3>
            <StickyChecklist
              items={stickyNotes.assignments}
              checked={checked}
              onToggle={toggle}
              accentClass="border-[#2E74A8] bg-[#2E74A8] text-white"
            />
          </div>
        </Reveal>

        <Reveal delay={0.26} className="flex items-start lg:justify-end xl:pt-8">
          <div className="relative w-full max-w-[14.5rem] rotate-[2.6deg] rounded-xl border border-[#F2CAD8] bg-[#FDE6EE] px-5 py-5 shadow-[0_10px_24px_-12px_rgba(122,56,82,0.25)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
            <TapeStrip className="rotate-3" />
            <p className="font-display text-[1.06rem] italic leading-relaxed text-[#4A2031]">
              “{stickyNotes.quoteBottom}”
            </p>
          </div>
        </Reveal>
      </div>

      {/* Row 4: Mint green Books to Read checklist + warm cream life-as-art quote */}
      <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <Reveal delay={0.3} className="lg:self-start lg:pl-3">
          <div className="relative w-full max-w-[16rem] rotate-[2.1deg] rounded-xl border border-[#BDE4CE] bg-[#E2F7EB] px-5 py-4 shadow-[0_10px_24px_-12px_rgba(32,96,64,0.25)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
            <TapeStrip className="rotate-2" />
            <h3 className="font-display text-base font-semibold leading-tight text-[#1E4733]">
              {stickyNotes.booksHeading}
            </h3>
            <StickyChecklist
              items={stickyNotes.books}
              checked={checked}
              onToggle={toggle}
              accentClass="border-[#2E7D57] bg-[#2E7D57] text-white"
            />
          </div>
        </Reveal>

        <Reveal delay={0.34} className="flex items-start lg:justify-end lg:pr-2 xl:pt-10">
          <div className="relative w-full max-w-[15rem] -rotate-[2.8deg] rounded-xl border border-[#F3D8BF] bg-[#FFF0E2] px-5 py-5 shadow-[0_10px_24px_-12px_rgba(126,78,38,0.24)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
            <TapeStrip className="-rotate-2" />
            <p className="font-display text-[0.98rem] italic leading-relaxed text-[#4E2F18]">
              “{stickyNotes.quoteArt}”
            </p>
          </div>
        </Reveal>
      </div>

      {/* Row 5: Soft periwinkle Stand Tall quote */}
      <Reveal delay={0.38} className="lg:self-center lg:-translate-x-2">
        <div className="relative w-full max-w-[18rem] -rotate-[1.6deg] rounded-xl border border-[#CBD4F5] bg-[#E8ECFF] px-5 py-5 shadow-[0_12px_26px_-14px_rgba(52,66,128,0.26)] transition-transform duration-300 ease-out hover:-translate-y-1 hover:rotate-0">
          <TapeStrip className="rotate-1" />
          <p className="font-display text-[1rem] italic leading-relaxed text-[#242F5C]">
            “{stickyNotes.quoteStandTall}”
          </p>
          <p className="mt-2 font-mono text-[0.72rem] tracking-wide text-[#46538A]">
            — {stickyNotes.quoteStandTallAttribution}
          </p>
        </div>
      </Reveal>
    </aside>
  );
}
