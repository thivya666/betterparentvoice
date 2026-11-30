import { Mic, Square } from "lucide-react";
import { useRef, type RefObject } from "react";
import { cn } from "@/lib/utils";

type OrbState = "rest" | "recording" | "speaking" | "busy" | "disabled";

/**
 * Push-to-talk orb. Hold to talk (release sends), or tap to toggle recording.
 */
export function VoiceOrb({
  state,
  size = "lg",
  onPressStart,
  onPressEnd,
  levelRef,
  label,
  pearl = false,
}: {
  state: OrbState;
  size?: "hero" | "lg" | "md";
  onPressStart: () => void;
  onPressEnd: (wasHold: boolean) => void;
  levelRef?: RefObject<number>;
  label: string;
  pearl?: boolean;
}) {
  const downAt = useRef(0);
  const pressing = useRef(false);
  const dims = { hero: "size-40", lg: "size-32", md: "size-16" }[size];
  const icon = { hero: "size-14", lg: "size-11", md: "size-6" }[size];
  const disabled = state === "disabled" || state === "busy";

  const down = (e: React.PointerEvent) => {
    if (disabled || e.button !== 0) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pressing.current = true;
    downAt.current = Date.now();
    onPressStart();
  };
  const up = () => {
    if (!pressing.current) return;
    pressing.current = false;
    onPressEnd(Date.now() - downAt.current > 450);
  };

  const core = (
    <div className="relative grid place-items-center">
      {pearl ? null : <div className={cn("orb-glow pointer-events-none absolute -inset-8 rounded-full", state === "rest" && "animate-breathe")} />}
      {state === "speaking" ? (
        <>
          <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full bg-primary-glow/40" />
          <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full bg-primary-glow/30 [animation-delay:600ms]" />
        </>
      ) : null}
      {state === "busy" ? <span className="shimmer-ring animate-shimmer pointer-events-none absolute -inset-2 rounded-full" aria-hidden /> : null}
      {state === "recording" ? (
        <>
          <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full bg-primary-glow/25 motion-reduce:hidden" />
          <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full bg-primary-glow/20 [animation-delay:600ms] motion-reduce:hidden" />
          <span className="animate-ripple pointer-events-none absolute inset-0 rounded-full bg-primary-glow/15 [animation-delay:1200ms] motion-reduce:hidden" />
        </>
      ) : null}
      {state === "recording" && levelRef ? <LevelRing levelRef={levelRef} /> : null}
      <button
        type="button"
        aria-label={label}
        aria-pressed={state === "recording"}
        disabled={disabled}
        onPointerDown={down}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={(e) => {
          if ((e.key === " " || e.key === "Enter") && !e.repeat) {
            e.preventDefault();
            onPressStart();
            onPressEnd(false);
          }
        }}
        onContextMenu={(e) => e.preventDefault()}
        className={cn(
          "relative grid touch-none select-none place-items-center rounded-full bg-primary text-primary-foreground shadow-orb transition-[transform,background-color] duration-200",
          "hover:bg-primary-glow active:scale-[0.97] disabled:opacity-50",
          state === "recording" && "scale-[1.06] bg-primary-pressed",
          dims,
        )}
      >
        {state === "recording" ? <Square className={cn(icon, "fill-current")} aria-hidden /> : <Mic className={icon} aria-hidden />}
      </button>
    </div>
  );
  if (!pearl) return core;
  return (
    <div className="relative grid place-items-center">
    <div className="orb-glow pointer-events-none absolute -inset-20 rounded-full" />
    <div className={cn("relative grid size-[clamp(132px,28dvh,200px)] place-items-center rounded-full bg-pearl shadow-pearl transition-opacity duration-300", disabled && "opacity-80")}>
      {state === "rest" ? <span className="animate-breathe pointer-events-none absolute -inset-3 rounded-full border border-card/80" /> : null}
      {core}
    </div>
    </div>
  );
}

function LevelRing({ levelRef }: { levelRef: RefObject<number> }) {
  const ref = useRef<HTMLSpanElement>(null);
  const loop = (el: HTMLSpanElement | null) => {
    if (!el) return;
    let raf = 0;
    const tick = () => {
      if (!el.isConnected) return cancelAnimationFrame(raf);
      el.style.transform = `scale(${1.08 + (levelRef.current ?? 0) * 0.45})`;
      raf = requestAnimationFrame(tick);
    };
    tick();
  };
  return (
    <span
      ref={(el) => {
        ref.current = el;
        loop(el);
      }}
      className="pointer-events-none absolute inset-0 rounded-full border-4 border-primary-glow/60 transition-transform duration-75"
    />
  );
}
