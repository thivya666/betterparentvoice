import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { AIResponse, ProcessingIndicator, SuggestedPhrase } from "@/components/conversation/Conversation";
import { Banner } from "@/components/feedback/Banner";
import { AppButton } from "@/components/foundations/AppButton";
import { BrandLogo } from "@/components/foundations/BrandLogo";
import { VoiceOrb } from "@/components/voice/VoiceOrb";
import { Waveform } from "@/components/voice/Waveform";
import { demoReply } from "@/lib/companion/demo";

export const Route = createFileRoute("/styleguide")({
  head: () => ({
    meta: [
      { title: "Style guide — Better Parent" },
      { name: "description", content: "Better Parent design tokens and components: colours, type, buttons and voice controls." },
      { property: "og:title", content: "Style guide — Better Parent" },
      { property: "og:description", content: "Design tokens and component states for the Better Parent voice companion." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StyleGuide,
});

const SWATCHES = ["background", "blush", "card", "primary", "primary-pressed", "brand", "brand-secondary", "brand-soft", "foreground", "body", "muted-foreground", "success", "warning", "destructive", "info"];

function StyleGuide() {
  const level = useRef(0.6);
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-14 px-6 py-12">
      <BrandLogo />
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Colour</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {SWATCHES.map((s) => (
            <div key={s} className="flex flex-col gap-1">
              <div className="h-16 rounded-md border border-border" style={{ background: `var(--${s})` }} />
              <span className="text-xs font-semibold">{s}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-semibold">Type</h2>
        <p className="text-display">Display — Quicksand</p>
        <h1 className="text-4xl font-bold">H1 Quicksand</h1>
        <h2 className="text-3xl font-semibold">H2 Quicksand</h2>
        <h3 className="text-xl font-semibold">H3 Quicksand</h3>
        <p className="text-body-lg">Body large — Nunito, for the companion's replies.</p>
        <p>Body — Nunito.</p>
        <p className="text-sm text-muted-foreground">Helper text — Nunito.</p>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">Buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <AppButton>Primary</AppButton>
          <AppButton variant="secondary">Secondary</AppButton>
          <AppButton variant="tertiary">Tertiary</AppButton>
          <AppButton variant="ghost">Ghost</AppButton>
          <AppButton variant="destructive">Destructive</AppButton>
          <AppButton loading>Loading</AppButton>
          <AppButton disabled>Disabled</AppButton>
          <AppButton size="sm">Small</AppButton>
          <AppButton size="lg">Large</AppButton>
        </div>
      </section>
      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold">Voice</h2>
        <div className="flex flex-wrap items-end gap-16 py-10">
          <VoiceOrb state="rest" size="lg" label="Rest" onPressStart={() => {}} onPressEnd={() => {}} />
          <VoiceOrb state="recording" size="lg" levelRef={level} label="Recording" onPressStart={() => {}} onPressEnd={() => {}} />
          <VoiceOrb state="speaking" size="md" label="Speaking" onPressStart={() => {}} onPressEnd={() => {}} />
          <VoiceOrb state="disabled" size="md" label="Disabled" onPressStart={() => {}} onPressEnd={() => {}} />
        </div>
        <Waveform levelRef={level} active />
        <ProcessingIndicator slow={false} />
      </section>
      <section className="flex max-w-xl flex-col gap-4">
        <h2 className="text-2xl font-semibold">Conversation</h2>
        <SuggestedPhrase text="You really love it here. It's hard to stop." />
        <AIResponse reply={demoReply("bedtime is hard")} demo />
        <AIResponse reply={demoReply("I want to hit my son")} demo />
        <Banner title="I didn't catch any words.">Try again a little closer to the microphone.</Banner>
        <Banner tone="offline" title="You're offline">Nothing you've said is lost.</Banner>
      </section>
    </main>
  );
}
