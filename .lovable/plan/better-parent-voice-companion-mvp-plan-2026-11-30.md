# Better Parent — Voice Companion MVP Plan

*Your Calm Companion for Stormy Moments*

This plan replaces the earlier one. It covers only the AI Voice Support experience from the case study (page 10). It does not include the habit tracker, affirmations, reminders or the articles library. Nothing gets built until you approve this plan.

---

## 1. What we're building

A voice-first companion for parents of toddlers. The case study researched ages 2–5, and that stays the audience; the AI's guidance also holds up for 6-year-olds. A parent opens the app, holds one button, and says what's happening. They check the words it heard, then hear a warm reply that comforts them first and then gives one or two things to try, with the exact words to say to their child. They can interrupt, ask a follow-up, or type instead. At the end they can open a short written summary if they want one.

**Core promise:** help parents feel supported in the moment and give them kind, practical words they can use right away.

---

## 2. End-to-end flow

```text
Voice Home ──tap──> Mic permission ──allowed──> Listening / Recording
     ^                    │ denied                    │ release / stop
     │                    v                           v
     │            Permission help            Transcript confirmation
     │            (type instead)              (edit · retry · continue)
     │                                                │
     │                                                v
     │                                           Processing
     │                                                │
     │                                                v
     │                              AI guidance (text + spoken reply)
     │                               │ interrupt / follow-up (voice or text)
     │                               └──────> back to Listening
     │                                                │ End session
     │                                                v
     └──────────── "Talk again" ─────────── Session completion (+ optional summary)
```

Every error screen has a way forward: try again, type instead, or start over.

---

## 3. Visual identity

### 3.1 Direction: "warm editorial, voice at the centre"
- A blush-pink canvas with lots of breathing room and big, friendly Quicksand headlines in deep purple. It should read like a calm magazine page, not a dashboard.
- The coral-pink voice orb is the one loud element on screen. Everything else stays quiet.
- Few cards. Conversation is shown as a soft timeline of text, not chat bubbles stacked in boxes.
- The family illustration style from the case study is used sparingly: one small illustrated mark on Voice Home and one on the completion screen. No cartoon wallpaper, no AI sparkle graphics.
- One purposeful gradient only: a soft blush glow behind the voice orb. No decorative gradients elsewhere.
- No terracotta anywhere.

### 3.2 Colour tokens
These hex values were sampled from the PDF screenshots (pages 1, 12, 13). They are estimates, not verified original design files. They will be converted to oklch in the stylesheet.

**Primitives**

| Token | Est. hex | Seen in |
|---|---|---|
| blush-50 | #FFF6F7 | page background top |
| blush-100 | #FDE9EC | screen backgrounds |
| blush-200 | #F9D5DB | soft surfaces, waveform rest |
| pink-300 | #F4B3BF | borders on pink |
| coral-400 | #F7787A | hover glow |
| coral-500 | #F2615F | mic button, primary CTA |
| coral-600 | #D94A4C | pressed |
| purple-900 | #3E1250 | headings |
| purple-700 | #5B2470 | brand, icons |
| purple-500 | #8A4FA0 | secondary accents |
| purple-100 | #F1E6F4 | selected states |
| neutral-0 | #FFFFFF | surfaces |
| neutral-50 | #FBF8F8 | warm off-white |
| neutral-500 | #7A6B78 | secondary text |
| neutral-700 | #4A3F49 | body text |
| green-600 | #2F8F6B | success |
| amber-600 | #B9770E | warning |
| red-600 | #C2393B | error (deeper than coral, so errors aren't confused with actions) |
| blue-600 | #3C6FB0 | information |

**Semantic tokens**

| Semantic | Maps to |
|---|---|
| background | blush-100 |
| background-subtle | blush-50 |
| surface | neutral-0 |
| surface-muted | neutral-50 |
| brand-primary | purple-700 |
| brand-secondary | purple-500 |
| accent / voice | coral-500 |
| text-primary | purple-900 |
| text-body | neutral-700 |
| text-secondary | neutral-500 |
| text-on-accent | neutral-0 |
| border | pink-300 at 60% |
| border-strong | purple-500 at 30% |
| focus-ring | purple-700, 3px, 2px offset |
| success / warning / error / info | green-600 / amber-600 / red-600 / blue-600, each with a 10% tint background |

**Component tokens (examples):** `voice-orb-bg` = accent, `voice-orb-glow` = coral-400 at 35%, `phrase-bg` = purple-100, `phrase-text` = purple-900, `timeline-rule` = border.

Every text and background pairing will be checked to meet at least 4.5:1 contrast. White on coral-500 is borderline, so white text on coral is limited to big labels and icons; if a pairing fails, the coral is darkened slightly.

The MVP has no dark mode. The tokens are set up so dark mode can be added later.

### 3.3 Typography
Quicksand covers display text and headings H1–H3. Nunito covers H4, body text and the rest of the interface.

| Style | Font | Mobile size / line height | Desktop | Weight | Letter spacing |
|---|---|---|---|---|---|
| Display | Quicksand | 36 / 44 | 56 / 64 | 700 | -0.02em |
| H1 | Quicksand | 30 / 38 | 40 / 48 | 700 | -0.01em |
| H2 | Quicksand | 24 / 32 | 30 / 38 | 600 | -0.01em |
| H3 | Quicksand | 20 / 28 | 22 / 30 | 600 | 0 |
| H4 | Nunito | 18 / 26 | 18 / 26 | 700 | 0 |
| Body large | Nunito | 18 / 28 | 20 / 30 | 400 | 0 |
| Body | Nunito | 16 / 24 | 16 / 26 | 400 | 0 |
| Body small | Nunito | 14 / 20 | 14 / 20 | 400 | 0 |
| Button label | Nunito | 16 / 20 | 16 / 20 | 700 | 0.01em |
| Input label | Nunito | 14 / 20 | 14 / 20 | 600 | 0 |
| Caption | Nunito | 12 / 16 | 13 / 18 | 600 | 0.02em |
| Helper text | Nunito | 13 / 18 | 13 / 18 | 400 | 0 |

Sizes scale smoothly between mobile and desktop. The AI's reply text uses Body large because it's the most important thing to read.

### 3.4 Spacing, radius, borders, elevation
- **Spacing scale (4px base):** 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.
- **Screen padding:** 20 (small mobile), 24 (mobile), 32 (tablet), 48 (desktop).
- **Gaps:** 48–64 between sections, 16–24 between components, 8–12 between items inside a component. Card padding is 20 on mobile and 24 on desktop.
- **Radius:** sm 8 (inputs, chips), md 14 (buttons), lg 20 (sheets, summary), xl 28 (modals), full (orb, icon buttons, pills).
- **Borders:** 1px default, 1.5px on focused inputs, no hard dark borders.
- **Elevation (all shadows tinted purple, never grey):**
  - level 0: flat
  - level 1: sheets and summary, `0 2px 8px purple-900/6%`
  - level 2: modals, `0 12px 32px purple-900/12%`
  - orb glow: coral, soft and wide

### 3.5 Motion
- **Durations:** fast 120ms (presses), base 200ms (state changes), slow 360ms (screen transitions), calm 1200–2400ms (breathing loops). Ease-out for things entering, ease-in-out for loops.
- **Voice orb:**
  - At rest: breathes slowly (scale 1 to 1.04, 2.4s loop).
  - Recording: the ring follows the live microphone level.
  - Speaking: a soft ripple outward.
- **Waveform:** about 24 bars driven by the real audio level at 30–60 frames per second. They fall back to a gentle idle pattern when there's no signal.
- **Processing:** three soft dots plus a calm line of copy ("Taking that in…"). No spinners spinning fast.
- **Reduced-motion setting:** loops are replaced by a static ring that changes opacity, the waveform becomes a simple level bar, and screen transitions become fades.

### 3.6 Interactive states (shared rules)
- **Hover:** surface tint +4% (desktop only).
- **Focus-visible:** the purple ring.
- **Pressed:** scale 0.97 plus the darker shade.
- **Disabled:** 40% opacity, no shadow, a not-allowed cursor.
- **Loading:** the label stays, a small spinner replaces the icon, and the width is locked so the button doesn't jump.
- **Selected:** purple-100 background, purple-900 text.

---

## 4. Layout and responsive design

### 4.1 Breakpoints
| Name | Width | Screen padding | Content width |
|---|---|---|---|
| Small mobile | < 360 | 20 | full width |
| Mobile | 360–479 | 24 | full width |
| Large mobile | 480–767 | 24 | max 520, centred |
| Tablet | 768–1023 | 32 | max 640, centred |
| Desktop | ≥ 1024 | 48 | two-column grid, max 1200 |

### 4.2 App shell (auto-layout)
- **Shell:** vertical stack that fills the screen height.
  - Header: horizontal, space-between, hugs its height (64). Logo mark plus wordmark on the left, the "Need urgent help?" link and an info button on the right.
  - Main area: fills the remaining height and scrolls on its own.
  - Voice control bar (mobile and tablet): fixed to the bottom inside the main area, with padding for the phone's safe area. Holds the orb, secondary controls and the "Type instead" link.
- **Desktop is designed, not stretched:** a two-column grid (5/7).
  - Left column: the voice stage (orb, waveform, state copy, controls), vertically centred and sticky.
  - Right column: the conversation timeline, scrolling on its own, max 680 wide for comfortable reading.
  - Voice Home on desktop: the headline sits on the left and the illustrated mark plus orb on the right.

### 4.3 Placement of the voice control
- **Mobile:** the orb is 88px, centred in the bottom bar within thumb reach. On Voice Home the orb is hero-sized (160px) in the middle of the screen.
- **Desktop:** the orb is 128px in the left column. Holding the spacebar acts as push-to-talk.

### 4.4 Scrolling
- Only the timeline scrolls.
- New replies scroll into view unless the parent has scrolled up. In that case a "New reply ↓" pill appears.
- Long transcripts wrap. Nothing scrolls sideways.

---

## 5. Screen inventory

Each screen lists its purpose, information hierarchy (primary / secondary / tertiary), components, actions, states, responsive notes and accessibility.

### 5.1 Voice Home
- **Goal:** understand what this is in five seconds, then start talking.
- **Hierarchy:**
  - Primary: the orb plus "Hold to talk".
  - Secondary: headline "Your Calm Companion for Stormy Moments" and a one-line promise.
  - Tertiary: privacy line, "Type instead", demo-mode badge.
- **Components:** App shell, Brand logo, Display headline, Voice launch button, Privacy note, Text link, Mode badge.
- **Layout:** a vertical stack centred on both axes, with gap 32 and the headline max 14ch wide. On desktop, two columns as described in 4.2.
- **States:**
  - Default.
  - Demo mode: a badge reads "Demo — sample replies".
  - Unsupported browser: the orb is disabled, an explanation is shown, and "Type instead" becomes the main action.
- **Accessibility:** the orb is a real button labelled "Hold to talk, or press to start recording". The headline is the page's only H1.

### 5.2 Microphone permission
- **Goal:** know why the microphone is needed before the browser asks.
- **What shows:** a sheet (bottom on mobile, centred on desktop) saying "Better Parent needs your microphone to hear you. Audio is only used to understand you and isn't stored." Buttons: "Allow microphone" and "Type instead".
- **States:**
  - Asking: the browser prompt is open.
  - Denied: steps to re-allow plus "Try again".
  - Blocked: steps for each browser to unblock in settings.
  - No microphone found.
- **Accessibility:** focus moves into the sheet, Esc closes it, and focus returns to the orb.

### 5.3 Listening / Recording
- **Goal:** speak naturally and know they're being heard.
- **Hierarchy:**
  - Primary: the orb (active) and the live waveform.
  - Secondary: "I'm listening…" and a timer (0:12).
  - Tertiary: "Cancel".
- **Controls:**
  - Hold to talk. A quick tap toggles recording on and off for parents who can't hold.
  - Stop (send).
  - Cancel (throws the recording away).
  - Retry (after a failure).
  - Recordings stop on their own at 90s, with a gentle warning at 75s.
- **States:** recording, near limit, too short (under 1s, "I didn't catch that — try again"), failed.
- **Accessibility:** a hidden announcement says "Recording started" / "Recording stopped". The timer is not read out every second.

### 5.4 Transcript confirmation
- **Goal:** make sure the companion heard them right.
- **What shows:** "Here's what I heard" with the editable transcript (auto-growing text box, max 1,000 characters). Buttons: "Send" (primary), "Record again", "Cancel".
- **Auto-send toggle:** "Skip this step next time" (off by default). Turning it on makes conversations faster, closer to a natural call.
- **States:** ready, empty ("I didn't hear any words — try again or type"), low-confidence hint, editing.
- **Accessibility:** a labelled text box with a character count announced near the limit.

### 5.5 Processing
- **What shows:** the parent's message appears in the timeline, followed by the calm dots and "Taking that in…".
- **Slow states:** after 8s, "Still thinking — thanks for your patience". After 25s, a timeout error with "Try again" and the parent's words kept.
- **Cancel** is always available.

### 5.6 AI guidance
- **Goal:** feel supported, then know exactly what to do or say.
- **Reply structure** (in the timeline):
  1. Acknowledgement and reassurance (Body large).
  2. "Try this": one or two short suggestions.
  3. "You could say": suggested-phrase blocks (purple-100 background, quote style, with "Copy" and "Play this phrase").
  4. A gentle follow-up question, shown as a follow-up prompt.
- The reply is spoken aloud automatically. The playback bar has play/pause, resume, stop and a speaking indicator.
- **Interrupting:** pressing the orb while the reply is playing stops the voice straight away and starts recording.
- **Clarifying question variant:** when the companion needs one detail, such as the child's age, it shows a short question with optional quick-answer chips ("2", "3", "4", "5", "6+", "Skip").
- **States:** speaking, paused, voice failed (text still shown, "Play" retries), safety response (see section 8).

### 5.7 Follow-up conversation
- The same screen as 5.6. The timeline grows, and the orb and "Type" stay available.
- The companion remembers what was said in this session, such as the child's age, what happened and how the parent feels, so the parent never has to repeat themselves.
- The conversation is capped at about 20 turns. After that, a gentle "Let's wrap up" summary is suggested.

### 5.8 Session completion
- **Goal:** leave feeling calmer and capable.
- **Hierarchy:**
  - Primary: closing message ("You paused and reached out. That matters.").
  - Secondary: "See your summary" (it opens in place, it isn't forced).
  - Tertiary: "Talk again", "Copy summary".
- **Summary contents:**
  - One key suggestion.
  - Up to three useful phrases.
  - A supportive closing reflection.
  - Support links if safety came up.
- **States:** summary loading, failed ("Couldn't create a summary — your conversation is still above"), empty session (no summary offered).

---

## 6. Component library

Naming: PascalCase components, with variants given as `variant`, `size` and `state` options. No duplicate components. For example, every button is one `Button` with variants.

**Foundations**
- AppShell
- ScreenContainer
- BrandLogo (mark / wordmark / full)
- PageHeader
- Section
- Surface (flat / raised / tinted)
- Divider
- Modal / Sheet (one component; it appears as a bottom sheet on mobile and a centred dialog on desktop)
- Tooltip
- Toast
- LoadingIndicator (dots / spinner)

**Buttons**
- `Button` variants: primary (coral), secondary (purple outline), tertiary (purple text), ghost, destructive (red), icon-only.
- Sizes: sm 36, md 44, lg 56. The touch target is always at least 44.
- States: default, hover, focus, pressed, disabled, loading.

**Voice**
- VoiceOrb: launch / recording / speaking / disabled, with hero, lg and md sizes.
- MicControl: hold-to-talk plus tap-to-toggle logic.
- Waveform: live / idle / reduced-motion.
- RecordingTimer.
- VoiceControlBar.
- PlaybackControls: play, pause, resume, stop, interrupt.

**Conversation**
- UserMessage.
- TranscriptEditor.
- AIResponse: guidance / clarifying / safety.
- SuggestedPhrase.
- FollowUpPrompt.
- ConversationTimeline.
- SessionSummary.
- ClosingReflection.

**Inputs**
- TextInput.
- Textarea.
- TranscriptEditor (built on Textarea).
- LanguageSelector (optional, see section 9).
- FieldHelper / FieldError.

**Feedback**
- Banner (error / warning / success / info).
- InlineError.
- EmptyState.
- Skeleton.
- ProcessingIndicator.
- PermissionExplainer.
- UnsupportedBrowser.
- OfflineIndicator.
- ModeBadge (Demo / Live).

### 6.1 State matrix (relevant states only)

| Component | Default | Hover | Focus | Pressed | Selected | Disabled | Loading | Success | Warning | Error | Empty | Unavailable |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Button | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | – | – | – | – | – |
| VoiceOrb | ✓ | ✓ | ✓ | ✓ (recording) | – | ✓ | ✓ | – | ✓ (near limit) | ✓ | – | ✓ |
| Waveform | ✓ | – | – | – | – | – | – | – | – | – | ✓ (silence) | ✓ |
| TranscriptEditor | ✓ | ✓ | ✓ | – | – | ✓ | – | – | ✓ (low confidence) | ✓ | ✓ | – |
| PlaybackControls | ✓ | ✓ | ✓ | ✓ | ✓ (playing) | ✓ | ✓ | – | – | ✓ | – | ✓ |
| SuggestedPhrase | ✓ | ✓ | ✓ | – | – | – | – | ✓ (copied) | – | – | – | – |
| AIResponse | ✓ | – | – | – | – | – | ✓ | – | – | ✓ | – | – |
| SessionSummary | ✓ | – | – | – | – | – | ✓ | – | – | ✓ | ✓ | – |
| Chip | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | – | – | – | – |

Each component will get a short spec in the code: anatomy, tokens used, variants, accessibility notes and responsive behaviour.

---

## 7. Errors and recovery

The parent's words are never lost on an error. Audio is discarded after transcription; text stays in the current tab only.

| Situation | What the parent sees | Actions |
|---|---|---|
| Mic permission denied | "No problem — I can't hear you without the microphone." | Try again · Type instead |
| Permanently blocked | Steps to unblock for their browser | Type instead · Retry after fixing |
| Unsupported browser | "Voice isn't available in this browser." | Type instead (becomes primary) |
| No microphone | "I can't find a microphone." | Retry · Type instead |
| Recording failed | "Something interrupted the recording." | Record again · Type |
| Recording cancelled | Back to the previous state silently | – |
| Transcription failed | "I couldn't turn that into words." (audio kept for one retry) | Retry · Record again · Type |
| Empty / unclear speech | "I didn't catch any words." | Record again · Type |
| Network lost | Offline banner, sending paused | Waits; automatic "Try again" when back online |
| AI timeout (25s) | "This is taking longer than usual." | Try again · Edit message |
| AI unavailable | "I can't reach my thinking right now." | Try again · Switch to demo |
| Invalid AI configuration | The app switches to demo mode automatically and shows a badge | Continue in demo |
| Voice playback failed | The reply text stays and the voice is marked unavailable | Play again |
| Audio interrupted (call, tab hidden) | Playback pauses | Resume |
| Unexpected session end | "We got disconnected." The timeline is kept | Continue · Start fresh |
| Empty conversation at End | No summary offered | Talk again |
| Slow loading | Skeleton shown, then a reassuring line after 8s | Cancel |

---

## 8. AI behaviour and safety

### 8.1 Reply recipe (every reply)
1. Acknowledge the parent's feeling in one sentence.
2. Reassure them without judgement.
3. Suggest one or two practical, age-appropriate steps.
4. Give the exact words to say to the child, as one to three short phrases.
5. Invite a natural follow-up.

Spoken replies aim for 20–40 seconds. When the parent signals urgency ("right now"), the reply is cut to one grounding step and one action.

### 8.2 Persona rules
- Warm, natural and friend-like. No clinical therapist voice, no meditation-script tone, no robotic phrasing.
- Never shames or blames the parent.
- Never recommends spanking, threats, shaming or withholding food or love as discipline.
- No diagnoses (for example "sounds like ADHD"), no unsupported psychological claims, no claims about body effects (for example "this lowers cortisol").
- Doesn't present itself as a therapist or doctor. For ongoing worries it gently suggests a paediatrician or family professional.
- Asks for the child's age or other context only when it would change the advice.

### 8.3 Safety layer
- **Triggers:** a child injured or in danger, the parent fearing they'll hurt the child, the parent at risk of self-harm, abuse or domestic violence.
- **How it's detected:** two layers.
  1. A fast keyword check on the server.
  2. The AI marks safety moments in its structured output.
- **What happens:**
  - The reply switches to a calm safety response: immediate safety steps (put the child somewhere safe, step away for a moment, call emergency services if anyone is in danger) and encouragement to reach a real person.
  - A safety card shows emergency numbers and crisis lines.
  - Normal parenting tips are paused for that turn.
- **Crisis lines:** India is listed first, since Tamil, Hindi and Malayalam are target languages: emergency 112, Tele-MANAS 14416, Childline 1098. "Your local emergency number" is always shown. Every number will be checked before launch.
- The summary never repeats sensitive details. It only shows support resources.

### 8.4 Disclaimer
A permanent short line on Voice Home and in the info panel: "Better Parent offers supportive guidance, not medical or psychological care."

---

## 9. Languages: what's realistic

- **English:** fully supported for speech-to-text, AI replies and the reply voice. This is the MVP's main language.
- **Tamil, Hindi, Malayalam:** the AI writes well in all three. Speech-to-text and voice quality for these languages, and for Indian English accents, **are not yet verified** for the chosen services. Milestone 4 includes a test with real recorded samples in each language.
  - If quality is acceptable, an optional language selector is turned on for that language.
  - If not, typing in that language still works, with replies spoken where the voice supports it.
- **Browser built-in speech recognition** is not used as the main path. It's inconsistent across browsers and unreliable for Indian languages and accents.
- **Code-switching** (for example Tanglish, Hinglish) is a later capability. It won't be claimed until tested.

---

## 10. Demo mode

- Turns on automatically when no AI key is configured, and can also be switched on with a toggle for pitches.
- Uses about 8 scripted scenarios (playground refusal, bedtime battle, public meltdown, sibling hitting, "I yelled and feel guilty", picky eating, morning rush, and a safety example). Each has a fixed reply that follows the reply recipe.
- **Voice in demo:** the parent can type, or pick a scenario chip ("Try: He won't leave the playground"). Recording works and shows the waveform, but the transcript is filled with the matched scenario text, clearly labelled.
- **Reply voice in demo:** the browser's built-in voice is used (no key needed). A clear "Demo voice" label is shown.
- **Always clearly marked:** a "Demo — sample replies" badge sits in the header and under every demo reply. Live replies never carry it.

---

## 11. Technical architecture (plain language)

```text
Browser (React app)                      Server (same app)                 AI services
─────────────────────                    ─────────────────                 ───────────
Mic → recorder → audio clip ──upload──>  /transcribe ───────────────────> Speech-to-text
Transcript editor → text ─────────────>  /respond (session history) ────> Text AI
                                         ↳ safety check, reply recipe
Reply text → play ────────────────────>  /speak ────────────────────────> Text-to-speech
                                         (all keys live only here)
Demo mode: scripted replies + browser voice, no server AI calls
```

- **App:** React with TypeScript (TanStack Start) and Tailwind CSS. All design tokens live in one stylesheet. Components sit in `components/foundations`, `components/voice`, `components/conversation` and `components/feedback`.
- **Recording:** the browser's built-in recorder (MediaRecorder) plus live level metering (Web Audio) for the waveform.
- **AI services (through Lovable AI, no separate accounts):**
  - Speech-to-text: `openai/gpt-transcribe`.
  - Replies: `openai/gpt-6-astra`, returning structured output (acknowledgement, suggestions, phrases, follow-up question, safety flag, child-age-if-mentioned), streamed so the text appears quickly.
  - Reply voice: `google/gemini-3.1-flash-tts-preview`, using a warm voice.
- **Why not the live-call engine from the previous plan:** the new brief asks you to confirm and edit your words before the companion answers, which a live call can't do. A "skip confirmation" setting keeps it feeling conversational, and a live call mode can be added later behind the same screens.
- **Conversation memory:** kept in the browser tab and sent with each request. There's no database and no accounts, and nothing is saved after the tab closes. The latest summary is stored on the device only.
- **Security:** AI keys exist only on the server. The browser never sees them. Requests are limited in size and rate.
- **One shared state machine** drives every screen:
  - Idle → requesting_permission → (permission_denied | listening)
  - listening → recording → transcribing → transcript_ready → processing → speaking ⇄ paused
  - speaking → recording (interrupt)
  - Any step → error, which leads to (retry back to the previous step | text input | idle)
  - unsupported → text-only path
  - End → completed → idle
- **Tests:** small automated tests for the state machine transitions, the safety keyword check, demo-mode routing and the summary format (at most three phrases).

---

## 12. Hackathon readiness

- **Public GitHub:** the project syncs from Lovable to GitHub (you connect it once in Lovable settings). It includes a beginner README with screenshots, architecture and how to run it.
- **Starts without secrets:** with no key, the app runs fully in demo mode.
- **`.env.example`:** contains the AI gateway key name with an empty placeholder. **`.gitignore`** excludes `.env*` files except the example.
- **Docker:** the Lovable app is built to run on Cloudflare-style hosting. For Docker, a second build target that runs on Node will be added, along with a `Dockerfile` and `docker-compose.yml` (port 3000).
  - Honest caveat: Docker isn't available inside this workspace. The Docker build will be tested here only as far as the Node build itself (built and started locally with a quick check that it responds).
  - The full `docker compose up` must be run once on a computer with Docker. The README gives exact steps.
- **Live hosting:** publishing from Lovable gives a public link for judges.
- **60-second pitch diagram:** the architecture sketch above, added to the README.

---

## 13. Milestones and acceptance criteria

| # | Milestone | Done when | How you can test it (no coding) | Risk |
|---|---|---|---|---|
| 1 | Design foundations | Colours, fonts, spacing and motion tokens in place; a hidden "style guide" page shows them | Open /styleguide, compare with the PDF | Low |
| 2 | Shell + component library | All components render in every state on the style guide | Tab through with the keyboard; resize the window | Medium |
| 3 | Voice Home | Home looks right on phone and desktop; demo badge shows | View on your phone | Low |
| 4 | Mic + recording | Permission flow, waveform, timer, cancel, 90s limit; language samples tested | Deny then allow the mic; record 5s | Medium |
| 5 | Transcript | Speech turns into editable text; retry works | Say a sentence, fix a word, send | Medium |
| 6 | AI reply | Replies follow the 5-step recipe; safety works | Try 5 scripted test situations | Medium |
| 7 | Reply voice | Voice plays; pause, resume, stop and interrupt work | Interrupt mid-sentence | Medium |
| 8 | Follow-ups | Remembers the child's age within a session | Say the age once, ask again later | Low |
| 9 | Completion + summary | Optional summary with ≤3 phrases | End a session, open the summary | Low |
| 10 | Errors + accessibility | Every row in section 7 is reachable and recoverable; screen-reader check | Turn off Wi-Fi mid-reply | Medium |
| 11 | Demo mode | Works with no key; always labelled | Remove the key, reload | Low |
| 12 | GitHub, Docker, deploy | README, env example, Node build starts, published link | Follow the README on a Docker machine | Medium–High |

**Checks across the whole build:**
- Design consistency (tokens only, no stray colours).
- Responsive checks at 320, 375, 430, 768, 1024 and 1440 wide.
- Keyboard-only use and screen-reader labels.
- Reduced-motion behaviour.
- Demo vs live labelling.

---

## 14. Open items to confirm

- Crisis numbers: India first, as proposed. Should other countries be added?
- Reply voice: warm and feminine-sounding by default. You'll pick from 2–3 samples in milestone 7.
- Indian-language support depends on the milestone 4 test results.
