import { useCallback, useEffect, useRef, useState } from "react";

export type PlayerState = "idle" | "loading" | "playing" | "paused";

/**
 * Plays the companion's voice. Live mode plays generated audio; demo mode
 * (or when generated audio fails) uses the browser's built-in voice.
 */
export function usePlayer(onEnded: () => void) {
  const [state, setState] = useState<PlayerState>("idle");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef<string | null>(null);
  const tokenRef = useRef(0);
  const endedRef = useRef(onEnded);
  endedRef.current = onEnded;

  const releaseAudio = () => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };

  const stop = useCallback(() => {
    tokenRef.current++;
    releaseAudio();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("idle");
  }, []);

  useEffect(() => stop, [stop]);

  const finish = (token: number) => {
    if (token !== tokenRef.current) return;
    setState("idle");
    endedRef.current();
  };

  /** Load audio from the given loader; returns false if the voice could not play. */
  const playAudio = useCallback(
    async (load: () => Promise<{ audio: string; mimeType: string }>): Promise<boolean> => {
      stop();
      const token = tokenRef.current;
      setState("loading");
      try {
        const { audio, mimeType } = await load();
        if (token !== tokenRef.current) return true;
        const bytes = Uint8Array.from(atob(audio), (c) => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
        urlRef.current = url;
        const el = new Audio(url);
        audioRef.current = el;
        el.onended = () => finish(token);
        await el.play();
        setState("playing");
        return true;
      } catch {
        if (token === tokenRef.current) setState("idle");
        return false;
      }
    },
    [stop],
  );

  const playBrowserVoice = useCallback(
    (text: string): boolean => {
      stop();
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
      const token = tokenRef.current;
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.95;
      u.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const v = voices.find((x) => /en-(IN|GB)/.test(x.lang) && /female|samantha|veena|serena|google/i.test(x.name)) ?? voices.find((x) => x.lang.startsWith("en"));
      if (v) u.voice = v;
      u.onend = () => finish(token);
      u.onerror = () => finish(token);
      window.speechSynthesis.speak(u);
      setState("playing");
      return true;
    },
    [stop],
  );

  const pause = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    else window.speechSynthesis?.pause();
    setState("paused");
  }, []);

  const resume = useCallback(() => {
    if (audioRef.current) void audioRef.current.play();
    else window.speechSynthesis?.resume();
    setState("playing");
  }, []);

  return { state, playAudio, playBrowserVoice, pause, resume, stop };
}
