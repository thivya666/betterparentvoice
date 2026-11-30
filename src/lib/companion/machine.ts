/** One state machine drives every screen of the voice companion. */
export type Phase =
  | "idle"
  | "requesting_permission"
  | "permission_denied"
  | "unsupported"
  | "recording"
  | "transcribing"
  | "transcript_ready"
  | "typing"
  | "processing"
  | "speaking"
  | "paused"
  | "ready" // reply shown, waiting for a follow-up
  | "error"
  | "completed";

export type Event =
  | { type: "START" }
  | { type: "PERMISSION_GRANTED" }
  | { type: "PERMISSION_DENIED" }
  | { type: "UNSUPPORTED" }
  | { type: "STOP_RECORDING" }
  | { type: "CANCEL" }
  | { type: "TRANSCRIBED" }
  | { type: "TYPE" }
  | { type: "SEND" }
  | { type: "REPLIED"; speak: boolean }
  | { type: "PAUSE" }
  | { type: "RESUME" }
  | { type: "PLAYBACK_DONE" }
  | { type: "INTERRUPT" }
  | { type: "FAIL" }
  | { type: "RETRY"; to: Phase }
  | { type: "END" }
  | { type: "RESET" };

const T: Partial<Record<Phase, Partial<Record<Event["type"], Phase>>>> = {
  idle: { START: "requesting_permission", TYPE: "typing", UNSUPPORTED: "unsupported" },
  ready: { START: "requesting_permission", TYPE: "typing", END: "completed", RESUME: "speaking" },
  requesting_permission: { PERMISSION_GRANTED: "recording", PERMISSION_DENIED: "permission_denied", UNSUPPORTED: "unsupported", CANCEL: "idle", FAIL: "error" },
  permission_denied: { START: "requesting_permission", TYPE: "typing", CANCEL: "idle" },
  unsupported: { TYPE: "typing" },
  recording: { STOP_RECORDING: "transcribing", CANCEL: "idle", FAIL: "error" },
  transcribing: { TRANSCRIBED: "transcript_ready", FAIL: "error", CANCEL: "idle" },
  transcript_ready: { SEND: "processing", START: "requesting_permission", CANCEL: "idle", TYPE: "typing" },
  typing: { SEND: "processing", CANCEL: "idle", START: "requesting_permission" },
  processing: { FAIL: "error", CANCEL: "idle", TYPE: "typing" },
  speaking: { PAUSE: "paused", PLAYBACK_DONE: "ready", INTERRUPT: "requesting_permission", FAIL: "ready", TYPE: "typing", END: "completed" },
  paused: { RESUME: "speaking", PLAYBACK_DONE: "ready", INTERRUPT: "requesting_permission", TYPE: "typing", END: "completed" },
  error: { TYPE: "typing", CANCEL: "idle", START: "requesting_permission", SEND: "processing" },
  completed: { RESET: "idle" },
};

export function transition(phase: Phase, event: Event): Phase {
  if (event.type === "RESET") return "idle";
  if (event.type === "REPLIED" && phase === "processing") return event.speak ? "speaking" : "ready";
  if (event.type === "RETRY" && phase === "error") return event.to;
  if (event.type === "END" && phase !== "completed") return "completed";
  return T[phase]?.[event.type] ?? phase;
}

/** Idle with no conversation yet vs idle mid-conversation is decided by the caller. */
export function canStartRecording(phase: Phase): boolean {
  return transition(phase, { type: "START" }) === "requesting_permission";
}
