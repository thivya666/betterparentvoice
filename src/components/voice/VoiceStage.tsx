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
      return "Getting ready to listen…";
    case "recording":
      return "I'm listening…";
    case "transcribing":
      return "Catching your words…";
    case "processing":
      return "Taking that in…";
    case "speaking":
      return c.playerState === "loading" ? "Finding my words…" : "Speaking — tap to interrupt";
    case "paused":
      return "Paused";
    default:
      return c.hasReply ? "Hold to reply" : "Hold to talk";
  }
}

/** The orb, waveform, timer and playback controls. */
export function VoiceStage({ c, size, variant }: { c: C; size: "hero" | "lg" | "md"; variant?: "home" }) {
  const home = variant === "home";
  const recording = c.phase === "recording";
  const orbState = !c.voiceSupported
    ? "disabled"
    : recording
      ? "recording"
      : c.phase === "speaking"
        ? "speaking"
        : c.phase === "processing" || c.phase === "transcribing" || c.phase === "requesting_permission"
          ? "busy"
          : "rest";
  const startedThisPress = useRef(false);

  return (
    <div className={home ? "flex flex-col items-center gap-[clamp(0.75rem,3dvh,1.75rem)]" : "flex flex-col items-center gap-6"}>
      <VoiceOrb
        size={home ? "md" : size}
        pearl={home}
        state={orbState}
        levelRef={c.levelRef}
        label={recording ? "Stop recording and send" : c.phase === "speaking" ? "Interrupt and speak" : "Hold to talk, or press to start recording"}
        onPressStart={() => {
          if (recording) return;
          startedThisPress.current = true;
          void c.startRecording();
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
      <div className={home ? "flex flex-col items-center gap-1.5 text-center" : "flex min-h-24 flex-col items-center gap-2 text-center"}>
        <p className={home ? "font-display text-lg font-bold text-foreground sm:text-[22px]" : "font-display text-lg font-semibold text-foreground"} aria-live="polite">{home && c.phase === "idle" ? "Hold to talk" : stateCopy(c)}</p>
        {home && c.phase === "idle" ? (
          <p className="max-w-[32ch] text-sm leading-relaxed text-muted-foreground">Tell me what's happening. I'll help you respond with calm.</p>
        ) : null}
        {recording ? (
          <>
            <Waveform levelRef={c.levelRef} active />
            <p className={c.elapsed >= WARN_RECORDING_MS ? "font-bold text-warning" : "text-sm text-muted-foreground"}>
              {fmt(c.elapsed)} {c.elapsed >= WARN_RECORDING_MS ? `· stopping at ${fmt(MAX_RECORDING_MS)}` : ""}
            </p>
            <div className="flex gap-2">
              <AppButton variant="ghost" size="sm" onClick={c.cancel}>Cancel</AppButton>
              <AppButton variant="secondary" size="sm" onClick={() => void c.stopRecording()}>Done</AppButton>
            </div>
          </>
        ) : null}
        {c.phase === "speaking" || c.phase === "paused" ? (
          <div className="flex items-center gap-1" role="group" aria-label="Voice playback">
            {c.phase === "paused" ? (
              <AppButton variant="icon" size="icon" aria-label="Resume" onClick={c.resume}><Play /></AppButton>
            ) : (
              <AppButton variant="icon" size="icon" aria-label="Pause" onClick={c.pause} disabled={c.playerState === "loading"}><Pause /></AppButton>
            )}
            <AppButton variant="icon" size="icon" aria-label="Stop voice" onClick={c.stopVoice}><Square /></AppButton>
          </div>
        ) : null}
        {c.phase === "ready" && c.hasReply ? (
          <AppButton variant="tertiary" size="sm" onClick={c.replay}><Play /> Play reply again</AppButton>
        ) : null}
      </div>
    </div>
  );
}
