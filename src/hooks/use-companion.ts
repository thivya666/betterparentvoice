import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { DEMO_SCENARIOS, demoReply } from "@/lib/companion/demo";
import { getCompanionConfig, respondToParent, speakText, summarizeSession, transcribeSpeech } from "@/lib/companion/companion.functions";
import { transition, type Event, type Phase } from "@/lib/companion/machine";
import { MAX_RECORDING_MS, MAX_TURNS, type HistoryItem, type Reply, type Summary, type Turn, replyToText } from "@/lib/companion/types";
import { isRecordingSupported, useRecorder, type RecorderError } from "./use-recorder";
import { usePlayer } from "./use-player";

export type CompanionError = {
  kind: RecorderError | "too-short" | "empty" | "transcription" | "ai" | "timeout" | "voice" | "summary";
  title: string;
  body: string;
};

const ERRORS: Record<CompanionError["kind"], Omit<CompanionError, "kind">> = {
  denied: { title: "No problem — I can't hear you without the microphone.", body: "You can allow it and try again, or type what's happening." },
  blocked: { title: "The microphone is blocked for this site.", body: "Click the lock or settings icon next to the web address, allow the microphone, then try again. Or type instead." },
  "no-mic": { title: "I can't find a microphone.", body: "Check that one is connected, or type instead." },
  unsupported: { title: "Voice isn't available in this browser.", body: "You can still type, and I'll reply in the same way." },
  failed: { title: "Something interrupted the recording.", body: "Let's try that again." },
  "too-short": { title: "I didn't catch that.", body: "Hold the button a little longer while you speak, or tap once to start and again to stop." },
  empty: { title: "I didn't catch any words.", body: "Try again a little closer to the microphone, or type instead." },
  transcription: { title: "I couldn't turn that into words.", body: "Your recording is kept — try once more, record again, or type." },
  ai: { title: "I can't reach my thinking right now.", body: "Your words are safe. Try again in a moment, or switch to demo replies." },
  timeout: { title: "This is taking longer than usual.", body: "I'm still working on it. You can keep waiting or edit your message." },
  voice: { title: "I couldn't play my voice this time.", body: "My reply is written below. Tap play to try the voice again." },
  summary: { title: "Couldn't create a summary.", body: "Your conversation is still here above." },
};

const err = (kind: CompanionError["kind"]): CompanionError => ({ kind, ...ERRORS[kind] });
let idSeq = 0;
const nid = () => `t${++idSeq}`;

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export function useCompanion() {
  const [phase, dispatch] = useReducer((p: Phase, e: Event) => transition(p, e), "idle");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [draftIsDemo, setDraftIsDemo] = useState(false);
  const [error, setError] = useState<CompanionError | null>(null);
  const [liveAvailable, setLiveAvailable] = useState<boolean | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [autoSend, setAutoSendState] = useState(true);
  const [slow, setSlow] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [online, setOnline] = useState(true);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [lastReply, setLastReply] = useState<Reply | null>(null);
  const lastAudio = useRef<{ blob: Blob; mimeType: string } | null>(null);
  const demoIndex = useRef(0);
  const pendingSend = useRef<string | null>(null);
  const sendToken = useRef(0);
  /** The newest reply, revealed in step with its voice; null once fully shown. */
  const [revealId, setRevealId] = useState<string | null>(null);
  const revealStarted = useRef(false);

  const recorder = useRecorder();
  const player = usePlayer(() => dispatch({ type: "PLAYBACK_DONE" }));

  // Finished, stopped or interrupted speech always leaves the whole reply visible.
  useEffect(() => {
    if (!revealId) return;
    if (player.state !== "idle") revealStarted.current = true;
    else if (revealStarted.current) setRevealId(null);
  }, [player.state, revealId]);

  useEffect(() => {
    setVoiceSupported(isRecordingSupported());
    setOnline(navigator.onLine);
    setAutoSendState(localStorage.getItem("bp:autoSend") !== "0");
    try {
      const s = localStorage.getItem("bp:lastSummary");
      if (s) setSummary(null);
    } catch {
      /* ignore */
    }
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    getCompanionConfig()
      .then((c) => {
        setLiveAvailable(c.live);
        if (!c.live) setDemoMode(true);
      })
      .catch(() => {
        setLiveAvailable(false);
        setDemoMode(true);
      });
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const setAutoSend = (v: boolean) => {
    setAutoSendState(v);
    localStorage.setItem("bp:autoSend", v ? "1" : "0");
  };

  const history = useCallback(
    (): HistoryItem[] => turns.map((t) => (t.role === "parent" ? { role: "parent", text: t.text } : { role: "companion", text: replyToText(t.reply) })),
    [turns],
  );

  const speak = useCallback(
    async (text: string, demo: boolean) => {
      if (demo) {
        if (!player.playBrowserVoice(text)) {
          setRevealId(null);
          dispatch({ type: "FAIL" });
        }
        return;
      }
      const ok = await player.playAudio(() => speakText({ data: { text: text.slice(0, 2000) } }));
      if (!ok) {
        setRevealId(null);
        setError(err("voice"));
        dispatch({ type: "FAIL" });
      }
    },
    [player],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      setError(null);
      const prior = history();
      setTurns((t) => [...t, { id: nid(), role: "parent", text }]);
      setDraft("");
      setDraftIsDemo(false);
      dispatch({ type: "SEND" });
      setSlow(false);
      const slowTimer = window.setTimeout(() => setSlow(true), 8000);
      const timeoutTimer = window.setTimeout(() => setError(err("timeout")), 25000);
      const demo = demoMode;
      const token = ++sendToken.current;
      try {
        const reply = demo ? demoReply(text) : await respondToParent({ data: { history: prior, message: text } });
        if (demo) await new Promise((r) => setTimeout(r, 900));
        if (token !== sendToken.current) return;
        const id = nid();
        revealStarted.current = false;
        setRevealId(id);
        setTurns((t) => [...t, { id, role: "companion", reply, demo }]);
        setLastReply(reply);
        setError(null);
        dispatch({ type: "REPLIED", speak: true });
        void speak(reply.spoken, demo);
      } catch {
        if (token !== sendToken.current) return;
        setDraft(text);
        setTurns((t) => t.slice(0, -1));
        setError(err("ai"));
        dispatch({ type: "FAIL" });
      } finally {
        window.clearTimeout(slowTimer);
        window.clearTimeout(timeoutTimer);
        setSlow(false);
      }
    },
    [demoMode, history, speak],
  );

  const transcribe = useCallback(
    async (rec: { blob: Blob; mimeType: string }) => {
      if (demoMode) {
        const s = DEMO_SCENARIOS[demoIndex.current++ % DEMO_SCENARIOS.length];
        await new Promise((r) => setTimeout(r, 600));
        setDraft(s?.prompt ?? "");
        setDraftIsDemo(true);
        dispatch({ type: "TRANSCRIBED" });
        return;
      }
      try {
        const audio = await blobToBase64(rec.blob);
        const { text } = await transcribeSpeech({ data: { audio, mimeType: rec.mimeType } });
        if (!text) {
          setError(err("empty"));
          dispatch({ type: "FAIL" });
          return;
        }
        lastAudio.current = null;
        setDraft(text);
        setDraftIsDemo(false);
        dispatch({ type: "TRANSCRIBED" });
        if (autoSend) pendingSend.current = text;
      } catch {
        setError(err("transcription"));
        dispatch({ type: "FAIL" });
      }
    },
    [autoSend, demoMode],
  );

  useEffect(() => {
    if (phase === "transcript_ready" && pendingSend.current) {
      const t = pendingSend.current;
      pendingSend.current = null;
      void send(t);
    }
  }, [phase, send]);

  const startRecording = useCallback(async () => {
    player.stop();
    setError(null);
    if (!isRecordingSupported()) {
      dispatch({ type: "UNSUPPORTED" });
      setError(err("unsupported"));
      return;
    }
    dispatch(phase === "speaking" || phase === "paused" ? { type: "INTERRUPT" } : { type: "START" });
    const e = await recorder.start();
    if (!e) return dispatch({ type: "PERMISSION_GRANTED" });
    setError(err(e));
    dispatch(e === "denied" || e === "blocked" ? { type: "PERMISSION_DENIED" } : e === "unsupported" ? { type: "UNSUPPORTED" } : { type: "FAIL" });
  }, [phase, player, recorder]);

  const stopRecording = useCallback(async () => {
    const rec = await recorder.stop();
    if (!rec) return;
    dispatch({ type: "STOP_RECORDING" });
    if (rec.durationMs < 900 || rec.blob.size < 1500) {
      setError(err("too-short"));
      dispatch({ type: "FAIL" });
      return;
    }
    lastAudio.current = rec;
    await transcribe(rec);
  }, [recorder, transcribe]);

  // Auto-stop at the recording limit.
  useEffect(() => {
    if (phase === "recording" && recorder.elapsed >= MAX_RECORDING_MS) void stopRecording();
  }, [phase, recorder.elapsed, stopRecording]);

  const retryTranscription = useCallback(async () => {
    const rec = lastAudio.current;
    if (!rec) return;
    setError(null);
    dispatch({ type: "RETRY", to: "transcribing" });
    await transcribe(rec);
  }, [transcribe]);

  const cancel = useCallback(() => {
    recorder.cancel();
    setError(null);
    if (phase === "processing") {
      sendToken.current++;
      setTurns((t) => {
        const last = t[t.length - 1];
        if (last?.role === "parent") setDraft(last.text);
        return last?.role === "parent" ? t.slice(0, -1) : t;
      });
      dispatch({ type: "TYPE" });
      return;
    }
    dispatch({ type: "CANCEL" });
  }, [recorder, phase]);

  const startTyping = useCallback(() => {
    player.stop();
    setError(null);
    dispatch({ type: "TYPE" });
  }, [player]);

  const replay = useCallback(() => {
    if (!lastReply) return;
    setError(null);
    dispatch({ type: "RESUME" });
    void speak(lastReply.spoken, demoMode);
  }, [demoMode, lastReply, speak]);

  const playPhrase = useCallback(
    (text: string) => {
      if (phase === "speaking" || phase === "processing" || phase === "recording") return;
      dispatch({ type: "RESUME" });
      void speak(text, demoMode);
    },
    [demoMode, phase, speak],
  );

  const end = useCallback(() => {
    player.stop();
    recorder.cancel();
    setError(null);
    setSummary(null);
    dispatch({ type: "END" });
  }, [player, recorder]);

  const requestSummary = useCallback(async () => {
    const companionTurns = turns.filter((t): t is Extract<Turn, { role: "companion" }> => t.role === "companion");
    if (!companionTurns.length) return;
    const safety = companionTurns.some((t) => t.reply.safety);
    setSummaryLoading(true);
    setError(null);
    try {
      let s: Summary;
      if (demoMode || companionTurns.every((t) => t.demo)) {
        const last = companionTurns[companionTurns.length - 1]!.reply;
        s = {
          keySuggestion: safety ? "Reach out to a real person for support — you don't have to carry this alone." : (last.suggestions[0] ?? last.acknowledgement),
          phrases: safety ? [] : companionTurns.flatMap((t) => t.reply.phrases).slice(0, 3),
          reflection: "You paused and reached out in a hard moment. That's what caring looks like.",
          safety,
        };
      } else {
        s = await summarizeSession({ data: { history: history(), safety } });
      }
      setSummary(s);
      localStorage.setItem("bp:lastSummary", JSON.stringify(s));
    } catch {
      setError(err("summary"));
    } finally {
      setSummaryLoading(false);
    }
  }, [demoMode, history, turns]);

  const reset = useCallback(() => {
    player.stop();
    setTurns([]);
    setSummary(null);
    setLastReply(null);
    setDraft("");
    setError(null);
    dispatch({ type: "RESET" });
  }, [player]);

  const toggleDemo = useCallback(
    (v: boolean) => {
      if (!v && !liveAvailable) return;
      setDemoMode(v);
    },
    [liveAvailable],
  );

  const parentTurns = turns.filter((t) => t.role === "parent").length;

  return {
    revealId,
    revealProgress: player.progress,
    phase,
    turns,
    draft,
    setDraft,
    draftIsDemo,
    error,
    dismissError: () => setError(null),
    liveAvailable,
    demoMode,
    toggleDemo,
    autoSend,
    setAutoSend,
    slow,
    summary,
    summaryLoading,
    online,
    voiceSupported,
    canRetryTranscription: !!lastAudio.current && error?.kind === "transcription",
    atTurnLimit: parentTurns >= MAX_TURNS,
    elapsed: recorder.elapsed,
    levelRef: recorder.levelRef,
    playerState: player.state,
    hasReply: !!lastReply,
    startRecording,
    stopRecording,
    retryTranscription,
    cancel,
    startTyping,
    send,
    pause: () => {
      player.pause();
      dispatch({ type: "PAUSE" });
    },
    resume: () => {
      player.resume();
      dispatch({ type: "RESUME" });
    },
    stopVoice: () => {
      player.stop();
      dispatch({ type: "PLAYBACK_DONE" });
    },
    replay,
    playPhrase,
    end,
    requestSummary,
    reset,
  };
}
