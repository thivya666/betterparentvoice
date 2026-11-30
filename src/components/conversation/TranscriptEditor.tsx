import { Mic, Send } from "lucide-react";
import { useEffect, useRef } from "react";
import { AppButton } from "@/components/foundations/AppButton";
import { Switch } from "@/components/ui/switch";
import { MAX_TRANSCRIPT } from "@/lib/companion/types";

export function TranscriptEditor({
  mode,
  value,
  onChange,
  onSend,
  onRecordAgain,
  onCancel,
  isDemo,
  autoSend,
  onAutoSend,
  voiceSupported,
}: {
  mode: "confirm" | "type";
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  onRecordAgain: () => void;
  onCancel: () => void;
  isDemo: boolean;
  autoSend: boolean;
  onAutoSend: (v: boolean) => void;
  voiceSupported: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  useEffect(() => ref.current?.focus(), []);
  const near = value.length > MAX_TRANSCRIPT - 100;
  return (
    <form
      className="animate-rise-in flex flex-col gap-3 rounded-3xl bg-card p-4 shadow-2 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <label htmlFor="transcript" className="font-display text-[15px] font-semibold text-foreground">
        {mode === "confirm" ? "Here's what I heard — fix anything I got wrong" : "What's happening?"}
      </label>
      <textarea
        id="transcript"
        ref={ref}
        rows={2}
        maxLength={MAX_TRANSCRIPT}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSend();
          }
        }}
        placeholder="e.g. My 3-year-old is screaming because we have to leave the park"
        className="min-h-14 w-full resize-none rounded-2xl border border-input bg-background-subtle px-4 py-3 text-[17px] leading-relaxed text-foreground outline-none focus:border-[1.5px] focus:border-brand"
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{isDemo ? "Demo: filled in with a sample situation" : mode === "confirm" ? "You can edit before sending" : "Press Enter to send"}</span>
        <span aria-live={near ? "polite" : "off"}>{near ? `${value.length}/${MAX_TRANSCRIPT}` : ""}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <AppButton type="submit" disabled={!value.trim()}>
          <Send /> Send
        </AppButton>
        {voiceSupported ? (
          <AppButton type="button" variant="secondary" onClick={onRecordAgain}>
            <Mic /> {mode === "confirm" ? "Record again" : "Speak instead"}
          </AppButton>
        ) : null}
        <button type="button" onClick={onCancel} className="ml-auto h-10 px-2 text-sm font-bold text-muted-foreground hover:text-brand">Cancel</button>
      </div>
      {mode === "confirm" ? (
        <label className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
          <Switch checked={autoSend} onCheckedChange={onAutoSend} />
          Skip this step next time (send what I hear straight away)
        </label>
      ) : null}
    </form>
  );
}
