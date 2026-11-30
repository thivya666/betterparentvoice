# Redesign: Voice Home screen (step 1 of 2)

Fresh visual direction taken only from the case study's AI Voice Support screens (pages 10–13: "Calm Companion" header with avatar, centred "Tap and Speak" pearl button, soft blush gradient, floating reply card). Nothing from the current layout is kept as a visual base. Functionality, AI rules and the voice flow stay exactly as they are.

This step redesigns **only the Voice Home screen**. You review it, then step 2 applies the direction to the conversation, transcript check, reply, summary, safety and settings screens.

## Visual direction: "Calm Companion"

- **Canvas:** full-height soft vertical wash, blush-50 at the top fading into blush pink, with a faint warm glow behind the voice button. No hard sections or boxed cards.
- **Header (like the prototype):** round illustrated-family avatar, "Calm Companion" in deep purple Quicksand, and a small status line under it ("Hi there" / "Listening…" / "Responding…"). Right side: a quiet "Help" pill (urgent help) and the info button. A thin hairline separates it from the canvas.
- **Voice centrepiece:** a large pearl disc (white with a soft lifted shadow, like the reference) holding a smaller coral mic button. States:
  - Resting: slow breathing halo.
  - Listening: coral ring pulses with your voice level, live vertical-bar waveform appears beneath in soft pink, timer below.
  - Thinking / speaking: disc dims; speaking shows gentle ripples.
- **Text under the button:** "Tap and Speak" (Quicksand, deep purple) and one calm line: "I'm here for you. Tell me what's happening, and I'll help you respond with calm and compassion."
- **Secondary actions:** a single "Type instead" text link, and two or three example moments as slim, low-contrast pills (e.g. "He's refusing to leave the playground") — no grid of cards.
- **Footer whisper:** privacy and "not medical care" note in small muted text pinned to the bottom.
- **Desktop:** same composition centred in a calm column (max ~520px) with wide blush space around it — no two-column marketing layout, no big headline block.
- **Removed from home:** the large "Your Calm Companion for Stormy Moments" headline block, eyebrow label and duplicate chip rows.

## Mobile first

Designed for your current phone size (394px wide): avatar header ~64px, pearl disc ~200px, everything visible without scrolling.

## Technical details

- New tokens in `src/styles.css`: page gradient, pearl surface, pearl shadow, soft waveform pink. Brand palette and fonts unchanged.
- New `CompanionHeader` component (avatar generated as a soft illustrated parent-and-child image, stored as an asset) with a status line driven by the existing phase.
- New `PearlMic` voice button replacing `VoiceOrb` styling on Home only; same press/hold/tap behaviour and accessibility labels. `VoiceStage` gains a `variant="home"` so the conversation screen is untouched until step 2.
- `HomeView` and the header in `src/routes/index.tsx` rewritten; `useCompanion`, prompts, knowledge and safety modules untouched.
- Verify with a Playwright screenshot at 394x639 and desktop, then share the screenshot for your review.
