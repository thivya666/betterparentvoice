# Listening screen polish + faster status changes

## What changes

1. **Help button** — soft blush pill (blush background, no white), deep purple holding-hands icon, deep purple "Help" label. Same place in the header.

2. **Halo rings while listening** — when you hold the mic, 2–3 soft see-through rings gently pulse outward from the mic, in blush/soft pink. They also grow a little with your voice. Calm, not flashy; turned off for people who prefer less motion.

3. **Sound wave under the mic** — centred directly below the mic, bars mirrored left-to-right (tallest in the middle), coloured in a smooth fade from deep purple to soft coral-pink. Only shown while listening.

4. **No in-between messages** — remove "Getting ready to listen…" and "Catching your words…" (and "Taking that in…" / "Finding my words…").
   - The moment you press the mic: **"I'm listening…"**
   - The moment you let go, while I'm thinking and preparing the voice: **"Responding…"**
   - While the voice plays: "Speaking — tap to interrupt" stays.
   - The "Your words" panel during listening also drops "Writing down what you said…".

Nothing else changes: same flow, same features, same colours (no brown), same fonts.

Note: your message also contained "She wants me to book a science teacher." — I've assumed that was pasted by mistake and ignored it.

## Technical details
- `CompanionHeader.tsx`: Help pill → `bg-blush`/`bg-brand-soft`, `text-brand`, no border.
- `VoiceOrb.tsx`: recording state adds 3 `animate-ripple` rings (staggered delays, `bg-primary-glow/25`) plus existing level ring.
- `Waveform.tsx`: per-bar gradient via inline `background: linear-gradient(var(--brand), var(--coral))` or per-index color mix purple→coral across the bar row; symmetric shape kept.
- `VoiceStage.tsx` `stateCopy`: `requesting_permission`/`recording` → "I'm listening…"; `transcribing`/`processing`/speaking-loading → "Responding…". Orb shows recording look during `requesting_permission`.
- `routes/index.tsx`: `LiveTranscriptSlot` single message; header status already "Listening…/Responding…".
- Presentation only; state machine untouched.
