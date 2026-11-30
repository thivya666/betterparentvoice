import { createFileRoute } from "@tanstack/react-router";
import { Keyboard, PhoneOff, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ConversationTimeline } from "@/components/conversation/Conversation";
import { SessionSummary } from "@/components/conversation/SessionSummary";
import { TranscriptEditor } from "@/components/conversation/TranscriptEditor";
import { Banner } from "@/components/feedback/Banner";
import { SafetySheet } from "@/components/feedback/SafetySheet";
import { AppButton } from "@/components/foundations/AppButton";
import { BlobBackdrop } from "@/components/foundations/BlobBackdrop";
import { CompanionHeader } from "@/components/voice/CompanionHeader";
import { VoiceStage } from "@/components/voice/VoiceStage";
import { MicPermission } from "@/components/voice/MicPermission";
import { WelcomeScreen } from "@/components/welcome/WelcomeScreen";
import { useCompanion } from "@/hooks/use-companion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const WELCOMED_KEY = "bp-welcomed";
const MIC_EXPLAINED_KEY = "bp-mic-explained";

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
  const [welcome, setWelcome] = useState<"unknown" | "show" | "leaving" | "done">("unknown");
  const [micAsk, setMicAsk] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const micGranted = useRef(false);

  useEffect(() => {
    setWelcome(localStorage.getItem(WELCOMED_KEY) ? "done" : "show");
    if (localStorage.getItem(MIC_EXPLAINED_KEY)) micGranted.current = true;
    void navigator.permissions?.query({ name: "microphone" as PermissionName }).then((p) => {
      if (p.state === "granted") micGranted.current = true;
    }).catch(() => {});
  }, []);

  const startWithPermission = () => {
    if (micGranted.current || !c.voiceSupported) return void c.startRecording();
    setMicAsk(true);
  };
  const allowMic = () => {
    localStorage.setItem(MIC_EXPLAINED_KEY, "1");
    micGranted.current = true;
    setMicAsk(false);
    void c.startRecording();
  };
  const startConversation = () => {
    localStorage.setItem(WELCOMED_KEY, "1");
    setWelcome("leaving");
    setTimeout(() => setWelcome("done"), 450);
  };
  const inConversation = c.turns.length > 0 || ["transcript_ready", "typing", "processing", "completed"].includes(c.phase);

  useEffect(() => {
    if (c.turns.some((t) => t.role === "companion" && t.reply.safety)) {
      const last = c.turns[c.turns.length - 1];
      if (last?.role === "companion" && last.reply.safety) setSafetyOpen(true);
    }
  }, [c.turns]);

  if (welcome === "unknown") return <div className="h-dvh bg-calm" />;
  if (welcome !== "done") return <WelcomeScreen onStart={startConversation} leaving={welcome === "leaving"} />;

  return (
    <div className={inConversation ? "relative isolate flex min-h-dvh flex-col bg-calm" : "relative isolate flex h-screen h-dvh flex-col overflow-hidden bg-calm"}>
      <BlobBackdrop />
      <CompanionHeader
        status={headerStatus(c.phase, c.turns.length)}
        badge={c.demoMode ? "Demo" : null}
        {...(inConversation ? { onBack: () => (c.turns.length > 0 && c.phase !== "completed" ? setConfirmNew(true) : c.reset()) } : {})}
        onHelp={() => setSafetyOpen(true)}
      />

      {!c.online ? (
        <div className="px-5 sm:px-8 lg:px-12">
          <Banner tone="offline" title="You're offline">I'll be ready again as soon as your connection is back. Nothing you've said is lost.</Banner>
        </div>
      ) : null}

      <main className="relative z-[1] flex min-h-0 flex-1 flex-col">{inConversation ? <ConversationView c={c} onSafety={() => setSafetyOpen(true)} onStart={startWithPermission} /> : <HomeView c={c} onStart={startWithPermission} />}</main>

      <AlertDialog open={confirmNew} onOpenChange={setConfirmNew}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new conversation?</AlertDialogTitle>
            <AlertDialogDescription>This conversation will be cleared from this screen.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11 rounded-full">Keep talking</AlertDialogCancel>
            <AlertDialogAction className="min-h-11 rounded-full" onClick={() => { setConfirmNew(false); c.reset(); }}>Start new</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <MicPermission open={micAsk} onOpenChange={setMicAsk} onAllow={allowMic} onType={() => { setMicAsk(false); c.startTyping(); }} />
      <SafetySheet open={safetyOpen} onOpenChange={setSafetyOpen} settings={{ demoMode: c.demoMode, liveAvailable: c.liveAvailable === true, toggleDemo: c.toggleDemo, autoSend: c.autoSend, setAutoSend: c.setAutoSend }} />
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
          {["failed", "too-short", "empty", "transcription"].includes(k) && c.voiceSupported ? (
            <AppButton size="sm" variant={c.canRetryTranscription ? "secondary" : "primary"} onClick={() => void c.startRecording()}>Record again</AppButton>
          ) : null}
          {["denied", "blocked"].includes(k) ? <AppButton size="sm" variant="secondary" onClick={() => void c.startRecording()}>Try the microphone again</AppButton> : null}
          {k !== "voice" && k !== "timeout" && k !== "summary" ? <AppButton size="sm" variant={["denied", "blocked", "unsupported", "no-mic"].includes(k) ? "primary" : "secondary"} onClick={c.startTyping}><Keyboard /> Type instead</AppButton> : null}
          <button type="button" onClick={c.dismissError} className="min-h-11 px-3 text-sm font-bold text-muted-foreground hover:text-brand">Dismiss</button>
        </>
      }
    >
      {c.error.body}
    </Banner>
  );
}

function headerStatus(phase: string, turns: number) {
  if (phase === "recording" || phase === "requesting_permission") return "Listening…";
  if (phase === "transcribing" || phase === "processing") return "Responding…";
  if (phase === "speaking") return "Speaking…";
  return turns ? "Here with you" : "Hi there";
}

function HomeView({ c, onStart }: { c: C; onStart: () => void }) {
  const active = c.phase === "recording" || c.phase === "transcribing" || c.phase === "requesting_permission";
  return (
    <div className="mx-auto flex w-full max-w-[480px] min-h-0 flex-1 flex-col items-center px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[clamp(0.5rem,3dvh,2rem)] text-center">
      <section className={`animate-rise-in flex min-h-0 w-full flex-1 flex-col items-center gap-[clamp(0.75rem,2.5dvh,1.5rem)] ${active ? "justify-start pt-[clamp(0.5rem,4dvh,2.5rem)]" : "justify-center"}`}>
        <VoiceStage c={c} size="md" variant="home" onStart={onStart} />
        <div className="w-full"><ErrorArea c={c} /></div>
        {c.phase === "idle" ? (
          <div className="flex flex-col items-center gap-3">
            <button type="button" onClick={c.startTyping} className="inline-flex items-center gap-2 text-sm font-bold text-brand underline-offset-4 hover:underline">
              <Keyboard className="size-4" /> Type instead
            </button>
          </div>
        ) : null}
      </section>
      <p className="mt-3 max-w-[40ch] shrink-0 text-[11px] leading-relaxed text-muted-foreground">
        Your voice is only used to understand you and isn't stored. Supportive guidance — not medical or psychological care.
      </p>
    </div>
  );
}


function ConversationView({ c, onSafety, onStart }: { c: C; onSafety: () => void; onStart: () => void }) {
  const endRef = useRef<HTMLDivElement>(null);
  const lastTurn = c.turns[c.turns.length - 1];
  useEffect(() => {
    if (lastTurn?.role === "companion" && c.phase !== "transcript_ready" && c.phase !== "typing" && c.phase !== "completed") {
      document.querySelector(`[data-turn="${lastTurn.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [c.turns.length, c.phase, lastTurn]);
  const completed = c.phase === "completed";
  const editing = c.phase === "typing" || (c.phase === "transcript_ready" && !c.autoSend);

  if (editing && c.turns.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center gap-4 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[clamp(0.5rem,3dvh,2rem)]">
        <VoiceStage c={c} size="md" onStart={onStart} />
        <div className="w-full"><ErrorArea c={c} /></div>
        <div className="w-full">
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
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto grid w-full max-w-[1200px] flex-1 lg:grid-cols-[5fr_7fr] lg:gap-12 lg:px-12">
      {/* Voice stage: sticky left column on desktop, bottom bar on mobile */}
      <aside className="sticky top-14 z-10 order-1 self-start sm:top-16 lg:top-16">
        <div className="flex flex-col items-center gap-1.5 rounded-b-3xl bg-card/90 px-5 pb-2 pt-3 sm:gap-2 sm:pb-3 sm:pt-4 shadow-2 backdrop-blur-md lg:rounded-none lg:shadow-none lg:h-[calc(100dvh-4rem)] lg:justify-center lg:border-0 lg:bg-transparent lg:pt-0">
          {completed ? (
            <AppButton size="lg" className="w-full max-w-[320px]" onClick={c.reset}><RotateCcw /> Talk again</AppButton>
          ) : (
            <>
              <div className="lg:hidden"><VoiceStage c={c} size="md" onStart={onStart} /></div>
              <div className="hidden lg:block"><VoiceStage c={c} size="lg" onStart={onStart} /></div>
              <div className="flex gap-2">
                {!editing ? <AppButton variant="ghost" size="sm" onClick={c.startTyping}><Keyboard /> Type</AppButton> : null}
                {c.turns.some((t) => t.role === "companion") ? <AppButton variant="ghost" size="sm" onClick={c.end}><PhoneOff /> End session</AppButton> : null}
              </div>
            </>
          )}
        </div>
      </aside>

      <section className="order-2 flex flex-col gap-6 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 lg:pb-10 sm:px-8 lg:order-2 lg:max-w-[680px] lg:px-0 lg:py-10" aria-label="Conversation">
        <ConversationTimeline
          turns={c.turns}
          pending={c.phase === "processing"}
          slow={c.slow}
          onPlayPhrase={c.playPhrase}
          onChip={(t) => void c.send(t)}
          onOpenSafety={onSafety}
          revealId={c.revealId}
          revealProgress={c.revealProgress}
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
          <div className="animate-rise-in flex flex-col gap-4 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">You paused and reached out. That matters.</h2>
            <p className="text-[15px] leading-relaxed text-body">Whatever happens next, you're showing your child what it looks like to care, even when it's hard.</p>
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
