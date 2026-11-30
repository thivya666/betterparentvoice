# BetterParent Voice — Voice Companion MVP

A fresh, voice-first companion for parents of children aged 2–6. You open the app, tap, and talk. The companion listens, comforts you first, then offers one or two practical ideas, out loud. You can cut in at any time. When the call ends, you can open a short written takeaway if you want it.

## Scope

In scope:
- Welcome screen with one clear "Talk to your Calm Companion" action (no sign-up, no onboarding)
- Live voice conversation: push-to-talk, spoken replies, interrupting, follow-up questions
- Optional written takeaway after the call
- Safety handling for possible harm to parent or child
- Short gentle disclaimer ("not a replacement for professional care")

Out of scope: habit tracker, articles library, affirmations tab, accounts, call history across devices.

## Experience flow

```text
Welcome  ->  Call screen (tap / hold to speak)  ->  End call  ->  Takeaway (optional)
   ^                                                                  |
   +-------------------------- "Talk again" --------------------------+
```

1. **Welcome**: warm headline ("Your calm companion for stormy moments"), soft illustration-style avatar, one big terracotta button, a one-line note on privacy and that this isn't medical advice. Asks for microphone access only when the button is tapped.
2. **Call screen**: the large round mic button from the case study, centred. States are shown with gentle words and motion, not jargon:
   - Listening: "I'm listening…" (soft pulsing ring) while the parent holds or taps the button
   - Thinking: "Taking that in…"
   - Speaking: animated voice waves; tapping the mic **stops the companion mid-sentence** and starts listening
   - A small, live caption line (last thing said), which can be hidden
   - "End call" always visible; also a mute and a speaker/volume hint
3. **Companion opens first**: a short greeting such as "Hi, I'm here. What's happening right now?" so the parent doesn't face silence.
4. **End call**: calm transition: "You did something good for your family by pausing." Two choices: "See my takeaway" or "Done".
5. **Takeaway card** (secondary, minimal):
   - Key guidance (2–3 short points)
   - Phrases to try (1–3 exact sentences to say to the child)
   - A gentle closing reflection (one sentence)
   - Actions: Copy, Talk again. Kept on this device only for the latest call.

## Voice persona and conversation rules

- Warm, natural, friend-like and emotionally intelligent; short spoken sentences; no lists read aloud, no clinical or meditation-script tone.
- **Feelings first**: acknowledge the parent's state before any advice ("That sounds really draining").
- Advice is short: one to two ideas at a time, with an exact phrase to say, developmentally right for ages 2–6.
- Asks naturally for the child's age or situation only when it changes the advice, and remembers it for the rest of the call.
- Never shames or blames; reframes guilt ("Losing your temper doesn't make you a bad parent").
- No diagnoses; for ongoing worries, gently suggests a paediatrician or family professional.
- Matches the parent's language if they speak another language.
- In an urgent moment ("he's screaming right now"), it gives a grounding breath and one immediate action first, talk later.

## Safety

- The companion's instructions include clear rules for: a child in danger or injured, the parent feeling they may hurt the child, the parent at risk of self-harm, or abuse/domestic violence.
- In those moments it stays calm and kind, prioritises immediate safety (put the child somewhere safe, step away, call emergency services), and points to help lines.
- The call screen shows a quiet "Need urgent help?" link that opens a sheet with emergency numbers and crisis lines. Region defaults are listed below as an open question.
- The takeaway never repeats sensitive details; it shows support resources if safety came up.

## Visual identity (from the case study)

- Peach backgrounds with soft gradients, terracotta/coral primary (mic button, main actions), deep plum for headings, off-white cards with soft shadows and large rounded corners.
- Quicksand for headings, Nunito for body and UI.
- Mobile-first, one-handed use, big touch targets, calm motion (respects reduced-motion settings).

## Technical details

- **Stack**: TanStack Start, fresh codebase. Routes: `/` (welcome + call in one screen state machine, so audio isn't torn down by navigation) and a takeaway view shown in the same page after the call.
- **Voice engine**: GPT Live real-time voice through Lovable AI (default `openai/gpt-live-1.1`), using WebRTC media from the browser and a server relay that holds the AI credentials. No database or login needed.
- **Push-to-talk on a real-time engine**: automatic turn detection is turned off; the mic track is enabled only while the parent is speaking, and releasing commits the turn. Tapping during a reply sends a cancel and clears playback (interruption). Switching to hands-free later is a single setting change (turn detection on) with no new architecture.
- **Persona and safety** live in one server-side instructions module; the opening greeting is sent as an explicit first command once audio connects.
- **Takeaway**: the server keeps the call's transcript in memory; on "See my takeaway" a server function asks a text model (default `openai/gpt-6-astra`) for structured JSON (guidance, phrases, reflection, safetyFlag). The transcript is then discarded; only the latest takeaway is kept in the browser's local storage.
- **Session hygiene**: one session per call, heartbeat while connected, clean stop on End call / tab close, no automatic reconnect (avoids extra paid sessions); friendly retry message on failure.
- **Tests**: small tests for the takeaway shape (max 3 points, max 3 phrases) and the safety resources sheet showing for flagged takeaways.
- **Verification**: a real spoken back-and-forth in preview, an interruption mid-reply, End call during a reply, and the takeaway generated from that call.

## Open choices (defaults used unless you say otherwise)

- Crisis numbers: default to a short list (UK, US, India) plus "your local emergency number".
- Voice: a warm feminine voice by default.
