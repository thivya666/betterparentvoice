import { useCallback, useEffect, useRef, useState } from "react";

export type RecorderError = "denied" | "blocked" | "no-mic" | "unsupported" | "failed";

export type Recording = { blob: Blob; mimeType: string; durationMs: number };

function pickMime(): string {
  const options = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
  return options.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
}

export function isRecordingSupported(): boolean {
  return typeof window !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
}

/** Microphone capture with live level metering for the waveform. */
export function useRecorder() {
  const [elapsed, setElapsed] = useState(0);
  const levelRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const startRef = useRef(0);
  const timerRef = useRef<number>(0);
  const resolveRef = useRef<((r: Recording | null) => void) | null>(null);
  const discardRef = useRef(false);

  const cleanup = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    window.clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    levelRef.current = 0;
  }, []);

  useEffect(() => cleanup, [cleanup]);

  /** Ask for the mic and begin recording. Resolves with an error code on failure. */
  const start = useCallback(async (): Promise<RecorderError | null> => {
    if (!isRecordingSupported()) return "unsupported";
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      const name = (e as DOMException)?.name;
      if (name === "NotFoundError" || name === "OverconstrainedError") return "no-mic";
      if (name === "NotAllowedError" || name === "SecurityError") {
        try {
          const p = await navigator.permissions?.query({ name: "microphone" as PermissionName });
          if (p?.state === "denied") return "blocked";
        } catch {
          /* permissions API not available */
        }
        return "denied";
      }
      return "failed";
    }
    streamRef.current = stream;
    try {
      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        levelRef.current = Math.min(1, Math.sqrt(sum / data.length) * 4);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      /* metering is optional */
    }
    const mimeType = pickMime();
    const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const durationMs = Date.now() - startRef.current;
      const type = rec.mimeType || mimeType || "audio/webm";
      cleanup();
      const resolve = resolveRef.current;
      resolveRef.current = null;
      resolve?.(discardRef.current ? null : { blob: new Blob(chunks, { type }), mimeType: type, durationMs });
    };
    rec.onerror = () => {
      cleanup();
      resolveRef.current?.(null);
    };
    recRef.current = rec;
    discardRef.current = false;
    startRef.current = Date.now();
    setElapsed(0);
    timerRef.current = window.setInterval(() => setElapsed(Date.now() - startRef.current), 250);
    rec.start(250);
    return null;
  }, [cleanup]);

  const stop = useCallback((): Promise<Recording | null> => {
    const rec = recRef.current;
    if (!rec || rec.state === "inactive") return Promise.resolve(null);
    return new Promise((resolve) => {
      resolveRef.current = resolve;
      rec.stop();
    });
  }, []);

  const cancel = useCallback(() => {
    discardRef.current = true;
    const rec = recRef.current;
    if (rec && rec.state !== "inactive") rec.stop();
    else cleanup();
  }, [cleanup]);

  return { start, stop, cancel, elapsed, levelRef };
}
