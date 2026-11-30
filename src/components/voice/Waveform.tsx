import { useEffect, useRef, type RefObject } from "react";
import { cn } from "@/lib/utils";

const BARS = 24;

/** Bars driven by the live mic level; gentle idle motion when silent. */
export function Waveform({ levelRef, active, className }: { levelRef: RefObject<number>; active: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const bars = Array.from(el.children) as HTMLElement[];
    const tick = (t: number) => {
      const level = active ? (levelRef.current ?? 0) : 0;
      bars.forEach((b, i) => {
        const shape = Math.sin((i / (BARS - 1)) * Math.PI);
        const wobble = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(t / 180 + i * 0.9);
        const h = 0.12 + shape * (0.1 + level * 0.9 * (0.55 + 0.45 * wobble));
        b.style.transform = `scaleY(${Math.min(1, h)})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, levelRef]);
  return (
    <div ref={ref} aria-hidden className={cn("flex h-14 items-center justify-center gap-[5px]", className)}>
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} className={cn("h-full w-[4px] origin-center rounded-full", !active && "bg-blush")} style={{ transform: "scaleY(0.12)", ...(active ? { background: `color-mix(in oklch, var(--brand) ${Math.round(100 - (Math.abs(i - (BARS - 1) / 2) / ((BARS - 1) / 2)) * 100)}%, var(--primary-glow))` } : {}) }} />
      ))}
    </div>
  );
}
