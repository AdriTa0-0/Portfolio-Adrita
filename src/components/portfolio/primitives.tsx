import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Scroll-triggered entrance. With reduced motion it simply fades. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: reduce ? 0.2 : 0.8, delay: reduce ? 0 : delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  subtitle,
  className,
  subtitleClassName,
}: {
  index: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  className?: string;
  subtitleClassName?: string;
}) {
  return (
    <Reveal className={cn("max-w-3xl", className)}>
      <p className="eyebrow flex items-center gap-3">
        <span className="text-foreground/40">{index}</span>
        <span className="h-px w-10 bg-plum/40" aria-hidden />
        {eyebrow}
      </p>
      <h2 className="mt-5 font-display text-4xl font-medium leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl">
        {title}
      </h2>
      {subtitle ? (
        <p className={cn("mt-5 max-w-xl text-lg text-muted-foreground", subtitleClassName)}>
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}

export function Section({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("relative px-6 py-24 sm:py-32 lg:px-10", className)}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}
