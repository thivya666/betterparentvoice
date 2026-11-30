import { createFileRoute } from "@tanstack/react-router";
import { Keyboard, PhoneOff, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ConversationTimeline } from "@/components/conversation/Conversation";
import { SessionSummary } from "@/components/conversation/SessionSummary";
import { TranscriptEditor } from "@/components/conversation/TranscriptEditor";
import { Banner } from "@/components/feedback/Banner";
import { SafetySheet } from "@/components/feedback/SafetySheet";
import { AppButton } from "@/components/foundations/AppButton";
import { BrandMark } from "@/components/foundations/BrandLogo";
import { CompanionHeader } from "@/components/voice/CompanionHeader";
import { VoiceStage } from "@/components/voice/VoiceStage";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useCompanion } from "@/hooks/use-companion";
import { DEMO_SCENARIOS } from "@/lib/companion/demo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Better Parent — Your Calm Companion for Stormy Moments" },
      { name: "description", content: "Talk through a hard parenting moment out loud. Better Parent listens, comforts you first, and gives kind words you can say to your toddler." },
      { property: "og:title", content: "Better Parent — Your Calm Companion for Stormy Moments" },
      { property: "og:description", content: "A voice-first companion that helps parents of toddlers through tantrums with empathy and practical words to say." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const c = useCompanion();
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const inConversation = c.turns.length > 0 || ["transcript_ready", "typing", "processing", "completed"].includes(c.phase);

  useEffect(() => {
    if (c.turns.some((t) => t.role === "companion" && t.reply.safety)) {
      const last = c.turns[c.turns.length - 1];
      if (last?.role === "companion" && last.reply.safety) setSafetyOpen(true);
    }
  }, [c.turns]);

  return (
    <div className={inConversation ? "flex min-h-dvh flex-col bg-calm" : "flex h-screen h-dvh flex-col overflow-hidden bg-calm"}>
      <CompanionHeader
        status={headerStatus(c.phase, c.turns.length)}
        badge={c.demoMode ? "Demo" : null}
        {...(inConversation ? { onBack: c.reset } : {})}
        onHelp={() => setSafetyOpen(true)}
        onInfo={() => setInfoOpen(true)}
      />

      {!c.online ? (
        <div className="px-5 sm:px-8 lg:px-12">
          <Banner tone="offline" title="You're offline">I'll be ready again as soon as your connection is back. Nothing you've said is lost.</Banner>
        </div>
      ) : null}

      <main className="flex min-h-0 flex-1 flex-col">{inConversation ? <ConversationView c={c} onSafety={() => setSafetyOpen(true)} /> : <HomeView c={c} />}</main>

      <SafetySheet open={safetyOpen} onOpenChange={setSafetyOpen} />
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="rounded-xl border-0 bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl text-foreground">About Better Parent</DialogTitle>
            <DialogDescription className="text-body">
              Better Parent offers supportive guidance, not medical or psychological care. It doesn't diagnose, and it's not a substitute for a paediatrician or therapist.
            </DialogDescription>
          </DialogHeader>
          <ul className="flex flex-col gap-2 text-sm">
            <li>• Your voice is only used to understand you and isn't stored.</li>
            <li>• Your conversation stays in this browser tab and disappears when you close it.</li>
          </ul>
          <label className="flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-4 py-3">
            <span>
              <span className="block font-bold text-foreground">Demo replies</span>
              <span className="block text-sm text-muted-foreground">{c.liveAvailable ? "Use sample replies instead of live AI" : "Live AI isn't set up, so sample replies are used"}</span>
            </span>
            <Switch checked={c.demoMode} onCheckedChange={c.toggleDemo} disabled={!c.liveAvailable} />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-4 py-3">
            <span className="font-bold text-foreground">Send my words without checking</span>
            <Switch checked={c.autoSend} onCheckedChange={c.setAutoSend} />
          </label>
        </DialogContent>
      </Dialog>
    </div>
  );
}

type C = ReturnType<typeof useCompanion>;

function ErrorArea({ c }: { c: C }) {
  if (!c.error) return null;
  const k = c.error.kind;
  return (
    <Banner
      title={c.error.title}
      actions={
        <>
          {c.canRetryTranscription ? <AppButton size="sm" onClick={() => void c.retryTranscription()}>Try again</AppButton> : null}
          {k === "ai" ? <AppButton size="sm" onClick={() => void c.send(c.draft)}>Try again</AppButton> : null}
          {k === "ai" && c.liveAvailable ? <AppButton size="sm" variant="secondary" onClick={() => { c.toggleDemo(true); c.dismissError(); }}>Use demo replies</AppButton> : null}
          {k === "voice" ? <AppButton size="sm" onClick={c.replay}>Play again</AppButton> : null}
          {["denied", "blocked", "no-mic", "failed", "too-short", "empty", "transcription"].includes(k) && c.voiceSupported ? (
            <AppButton size="sm" variant={c.canRetryTranscription ? "secondary" : "primary"} onClick={() => void c.startRecording()}>Record again</AppButton>
          ) : null}
          {k !== "voice" && k !== "timeout" && k !== "summary" ? <AppButton size="sm" variant="secondary" onClick={c.startTyping}><Keyboard /> Type instead</AppButton> : null}
          <AppButton size="sm" variant="ghost" onClick={c.dismissError}>Dismiss</AppButton>
        </>
      }
    >
      {c.error.body}
    </Banner>
  );
}

function headerStatus(phase: string, turns: number) {
  if (phase === "recording") return "Listening…";
  if (phase === "transcribing" || phase === "processing") return "Responding…";
  if (phase === "speaking") return "Speaking…";
  return turns ? "Here with you" : "Hi there";
}

function HomeView({ c }: { c: C }) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] min-h-0 flex-1 flex-col items-center px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[clamp(0.5rem,3dvh,2rem)] text-center">
      <section className="flex min-h-0 flex-1 flex-col items-center justify-center gap-[clamp(0.75rem,2.5dvh,1.5rem)]">
        <VoiceStage c={c} size="md" variant="home" />
        <div className="w-full"><ErrorArea c={c} /></div>
        {c.phase === "idle" ? (
          <div className="flex flex-col items-center gap-3">
            <button type="button" onClick={c.startTyping} className="inline-flex items-center gap-2 text-sm font-bold text-brand underline-offset-4 hover:underline">
              <Keyboard className="size-4" /> Type instead
            </button>
            <div className="flex flex-wrap justify-center gap-2" aria-label="Example moments">
              {DEMO_SCENARIOS.slice(0, 2).map((s) => (
                <button key={s.id} type="button" onClick={() => void c.send(s.prompt)} className="max-w-full truncate rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-body hover:bg-card">
                  {s.prompt}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </section>
      <p className="mt-3 max-w-[40ch] shrink-0 text-[11px] leading-relaxed text-muted-foreground">
        Your voice is only used to understand you and isn't stored. Supportive guidance — not medical or psychological care.
      </p>
    </div>
  );
}

function ConversationView({ c, onSafety }: { c: C; onSafety: () => void }) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [c.turns.length, c.phase]);
  const completed = c.phase === "completed";
  const editing = c.phase === "transcript_ready" || c.phase === "typing";

  return (
    <div className="mx-auto grid w-full max-w-[1200px] flex-1 lg:grid-cols-[5fr_7fr] lg:gap-12 lg:px-12">
      {/* Voice stage: sticky left column on desktop, bottom bar on mobile */}
      <aside className="order-2 lg:order-1">
        <div className="sticky bottom-0 z-10 flex flex-col items-center gap-3 border-t border-border bg-background/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6 backdrop-blur lg:top-16 lg:h-[calc(100dvh-4rem)] lg:justify-center lg:border-0 lg:bg-transparent lg:pt-0">
          {completed ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <BrandMark className="size-16" />
              <AppButton size="lg" onClick={c.reset}><RotateCcw /> Talk again</AppButton>
            </div>
          ) : (
            <>
              <div className="lg:hidden"><VoiceStage c={c} size="md" /></div>
              <div className="hidden lg:block"><VoiceStage c={c} size="lg" /></div>
              <div className="flex gap-2">
                {!editing ? <AppButton variant="ghost" size="sm" onClick={c.startTyping}><Keyboard /> Type</AppButton> : null}
                {c.turns.length > 0 ? <AppButton variant="ghost" size="sm" onClick={c.end}><PhoneOff /> End session</AppButton> : null}
              </div>
            </>
          )}
        </div>
      </aside>

      <section className="order-1 flex flex-col gap-6 px-5 pb-8 pt-4 sm:px-8 lg:order-2 lg:max-w-[680px] lg:px-0 lg:py-10" aria-label="Conversation">
        <ConversationTimeline
          turns={c.turns}
          pending={c.phase === "processing"}
          slow={c.slow}
          onPlayPhrase={c.playPhrase}
          onChip={(t) => void c.send(t)}
          onOpenSafety={onSafety}
        />
        {c.atTurnLimit && !completed ? (
          <Banner tone="info" title="We've covered a lot together.">Would you like to wrap up and see a short summary?
            <div className="pt-2"><AppButton size="sm" onClick={c.end}>Wrap up</AppButton></div>
          </Banner>
        ) : null}
        <ErrorArea c={c} />
        {editing ? (
          <TranscriptEditor
            mode={c.phase === "transcript_ready" ? "confirm" : "type"}
            value={c.draft}
            onChange={c.setDraft}
            onSend={() => void c.send(c.draft)}
            onRecordAgain={() => void c.startRecording()}
            onCancel={c.cancel}
            isDemo={c.draftIsDemo}
            autoSend={c.autoSend}
            onAutoSend={c.setAutoSend}
            voiceSupported={c.voiceSupported}
          />
        ) : null}
        {completed ? (
          <div className="flex flex-col gap-5 border-t border-border pt-8">
            <h2 className="text-2xl font-semibold sm:text-3xl">You paused and reached out. That matters.</h2>
            <p className="text-body-lg">Whatever happens next, you're showing your child what it looks like to care, even when it's hard.</p>
            {c.summary ? (
              <SessionSummary summary={c.summary} onOpenSafety={onSafety} />
            ) : c.turns.some((t) => t.role === "companion") ? (
              <AppButton variant="secondary" className="self-start" loading={c.summaryLoading} onClick={() => void c.requestSummary()}>
                <Sparkles /> See your summary
              </AppButton>
            ) : null}
          </div>
        ) : null}
        <div ref={endRef} />
      </section>
    </div>
  );
}
