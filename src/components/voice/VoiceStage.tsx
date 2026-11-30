import { Pause, Play, Square } from "lucide-react";
import { useRef } from "react";
import { AppButton } from "@/components/foundations/AppButton";
import type { useCompanion } from "@/hooks/use-companion";
import { MAX_RECORDING_MS, WARN_RECORDING_MS } from "@/lib/companion/types";
import { VoiceOrb } from "./VoiceOrb";
import { Waveform } from "./Waveform";

type C = ReturnType<typeof useCompanion>;

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export function stateCopy(c: C): string {
  switch (c.phase) {
    case "requesting_permission":
    case "recording":
      return "I'm listening…";
    case "transcribing":
    case "processing":
      return "Responding…";
    case "speaking":
      return c.playerState === "loading" ? "Responding…" : "Speaking — tap to interrupt";
    case "paused":
      return "Paused";
    default:
      return c.hasReply ? "Hold to reply" : "Hold to talk";
  }
}

/** The orb, waveform, timer and playback controls. */
export function VoiceStage({ c, size, variant, onStart }: { c: C; size: "hero" | "lg" | "md"; variant?: "home"; onStart?: () => void }) {
  const home = variant === "home";
  const recording = c.phase === "recording" || c.phase === "requesting_permission";
  const orbState = !c.voiceSupported
    ? "disabled"
    : recording
      ? "recording"
      : c.phase === "speaking"
        ? "speaking"
        : c.phase === "processing" || c.phase === "transcribing"
          ? "busy"
          : "rest";
  const startedThisPress = useRef(false);

  return (
    <div className={home ? "flex flex-col items-center gap-[clamp(0.75rem,3dvh,1.75rem)]" : "flex flex-col items-center gap-3"}>
      <VoiceOrb
        size={home ? "md" : size}
        pearl={home}
        state={orbState}
        levelRef={c.levelRef}
        label={recording ? "Stop recording and send" : c.phase === "speaking" ? "Interrupt and speak" : "Hold to talk, or press to start recording"}
        onPressStart={() => {
          if (recording) return;
          startedThisPress.current = true;
          if (onStart) onStart();
          else void c.startRecording();
        }}
        onPressEnd={(wasHold) => {
          if (startedThisPress.current) {
            startedThisPress.current = false;
            if (wasHold) void c.stopRecording();
            return;
          }
          if (recording) void c.stopRecording();
        }}
      />
      <div className={home ? "flex flex-col items-center gap-1.5 text-center" : "flex flex-col items-center gap-2 text-center"}>
        {recording ? (
          <div className="flex items-center gap-3">
            <Waveform levelRef={c.levelRef} active />
            <p className={c.elapsed >= WARN_RECORDING_MS ? "text-sm font-bold text-warning tabular-nums" : "text-sm text-muted-foreground tabular-nums"}>
              {fmt(c.elapsed)} {c.elapsed >= WARN_RECORDING_MS ? `· stops at ${fmt(MAX_RECORDING_MS)}` : ""}
            </p>
          </div>
        ) : null}
        <p className={home ? "font-display text-lg font-bold text-foreground sm:text-[22px]" : "font-display text-base font-semibold text-foreground"} aria-live="polite">{home && c.phase === "idle" ? "Hold to talk" : stateCopy(c)}</p>
        {home && c.phase === "idle" ? (
          <p className="max-w-[32ch] text-sm leading-relaxed text-muted-foreground">Tell me what's happening. I'll help you respond with calm.</p>
        ) : null}
        {recording ? (
          <>
            <div className="flex gap-2">
              <AppButton variant="ghost" size="sm" onClick={c.cancel}>Cancel</AppButton>
              <AppButton size="sm" onClick={() => void c.stopRecording()}>Done</AppButton>
            </div>
          </>
        ) : null}
        {c.phase === "processing" ? (
          <button type="button" onClick={c.cancel} className="min-h-11 px-3 text-sm font-bold text-muted-foreground hover:text-brand">Cancel</button>
        ) : null}
        {c.phase === "speaking" || c.phase === "paused" ? (
          <div className="flex items-center gap-2" role="group" aria-label="Voice playback">
            {c.phase === "paused" ? (
              <AppButton variant="secondary" size="icon" aria-label="Resume" onClick={c.resume}><Play /></AppButton>
            ) : (
              <AppButton variant="secondary" size="icon" aria-label="Pause" onClick={c.pause} disabled={c.playerState === "loading"}><Pause /></AppButton>
            )}
            <AppButton variant="secondary" size="icon" aria-label="Stop voice" onClick={c.stopVoice}><Square /></AppButton>
          </div>
        ) : null}
        {c.phase === "ready" && c.hasReply ? (
          <AppButton variant="secondary" size="sm" onClick={c.replay}><Play /> Play reply again</AppButton>
        ) : null}
      </div>
    </div>
  );
}
