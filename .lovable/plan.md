# Better Parent — Mobile Design Review and Proposed Changes

Primary source: the latest case study (AI Voice Support, pages 10–13). Reference apps are used only for patterns, not visuals. Brand stays: blush pink, soft pink, deep purple, coral-pink, white, soft neutrals; Quicksand headings, Nunito body. No brown or terracotta. No new features.

## Part 1 — Design review (what is weak today)

### 1. Mobile screen use and scrolling
- Home fits one screen (good). But once a conversation starts the page switches to a long scrolling page with a sticky bottom bar holding the orb, its label, waveform, timer, playback buttons and "Type / End session". On a 639px-tall phone this bar can take close to half the screen, leaving little room for the reply.
- The home and conversation screens use two different layouts, so the jump feels abrupt (Calm and ChatGPT Voice keep the voice control in one fixed place).
- Auto-scroll jumps to the very bottom on every state change, which can hide the start of a new reply.

### 2. Typography scale and hierarchy
- The big page heading style still scales up to 56px; the end screen heading ("You paused and reached out…") is 24–30px and feels shouty on a phone.
- Reply text uses a large body size, and section labels ("Try this", "You could say") are tiny uppercase — the jump between them is too big. Headspace-style hierarchy uses fewer, closer steps.
- The suggested phrase (the most useful part) is styled about the same weight as normal text.

### 3. Spacing and proportions
- Mixed gaps (12, 20, 24, 32px) with no clear rhythm. Replies have 32px between turns but cramped space inside phrase boxes.
- The left purple line on replies plus white parent bubbles plus white editor box plus white summary box give a "stack of cards" look the brief asked to avoid.

### 4. Voice interaction and recording states
- Small orb (88px) in conversation vs large pearl on home — two different voice objects.
- Recording shows label + waveform + timer + Cancel + Done all at once; busy states ("Catching your words…", "Taking that in…") show only text, with no visual change in the orb strong enough to read at a glance (ChatGPT Voice/Pi make state obvious from the orb alone).
- Speaking state: pause/stop are small icons under the label; no sense of progress like Calm's player.
- The transcript check box appears far from the orb, inside the scroll area, so the parent's eyes have to travel (Soch keeps the transcript next to the mic).

### 5. AI response presentation
- Each reply shows acknowledgement, safety link, "Try this" list, "You could say" boxes, follow-up question and age chips all at the same visual level — dense on a phone.
- Older replies stay fully expanded, so the screen gets long quickly.
- The "Demo" label sits at the bottom where it is easy to miss after a long reply.

### 6. Visual consistency
- Home uses the new pearl/blush look; conversation, transcript, end screen and summary still use the older flat card styling.
- Buttons come in many styles (pill, ghost, tertiary, icon, underlined link) on the same screen.
- The end screen uses the brand mark plus a large heading plus a summary card — three focal points.

## Part 2 — Proposed changes per screen

### A. Voice Home (keep as approved)
- No layout change. Only align spacing tokens and the button style with the rest of the flow.

### B. Recording state
- Same pearl orb stays in the same position as home; it gently swells with the voice level and gains a soft coral ring.
- Under it: one line "I'm listening…" and the timer in one row; the waveform sits inside/around the orb instead of a separate bar.
- Two clear actions only: a quiet "Cancel" and a filled "Done" pill.

### C. Transcript check ("Here's what I heard")
- Opens as a soft bottom panel directly above the orb, not inside the scrolling list.
- Parent's words in a calm, editable text area; one main "Send" button, a secondary "Record again"; auto-send switch moves to a small line under it.

### D. Thinking / transcribing
- Orb shifts to a slow breathing shimmer (deep purple to coral) with a one-line status. No extra dots row.

### E. Conversation and reply (main change)
- One unified screen: compact header, scrolling reply area, and a fixed bottom voice dock (small pearl orb ~64px, status line, Type and End). Dock height capped so the reply gets at least about 60% of a 639px screen.
- Reply layout, in order of importance:
  1. Acknowledgement — readable body size (17px), normal weight.
  2. "You could say" phrases — the hero: soft pink panel, Quicksand semibold, with play and copy.
  3. "Try this" — up to 3 short points, smaller text.
  4. Follow-up question — deep purple, with age chips under it when asked.
- Parent's words shown as a light, soft-pink quote line rather than a white chat bubble.
- Earlier replies shrink to the acknowledgement plus phrases, with "Show more" (presentation only, no new data).
- Demo label moves to a small pill at the top of each demo reply.
- Auto-scroll brings the top of the new reply into view instead of the bottom.

### F. Speaking / playback
- Orb glows while speaking; under it a slim progress line plus Pause/Resume and Stop as clear round buttons (Calm-style minimal player). "Play reply again" becomes the same round button after playback.

### G. Safety reply
- Keep the help panel; style the in-reply safety link as a clear coral-pink button (no red), placed directly under the acknowledgement.

### H. End of session and summary
- Smaller, softer closing line (20px Quicksand) with one sentence of reassurance; remove the extra brand mark.
- Summary uses the same reply styling (key suggestion, phrase panels, reflection in italic purple) without an outer card. One main "Talk again" button, "Copy summary" as a quiet text action.

### I. Error and offline banners
- Softer blush banners with one main action and a "Dismiss" text link; never more than two buttons visible at once on mobile.

## Part 3 — Shared system updates
- Type scale (mobile): 22 / 18 / 17 / 15 / 13 / 12px. Headings Quicksand, everything else Nunito (header title stays Nunito as requested).
- Spacing rhythm: 4 / 8 / 12 / 16 / 24 only.
- Buttons reduced to three styles: filled pill (main), soft pill (secondary), text (quiet). Round icon buttons for playback only.
- One surface style: blush background, white only for the bottom dock and transcript panel.

## Technical notes
- Presentation-only changes in `src/routes/index.tsx`, `src/components/voice/*`, `src/components/conversation/*`, `src/components/feedback/Banner.tsx`, `src/styles.css`.
- No changes to the conversation state machine, AI prompts, knowledge foundation, safety rules or server code.
- Verify on 394x639 and 360x600 phones and desktop with screenshots of each state (home, recording, transcript, thinking, reply, speaking, safety, summary); existing tests must still pass.

## Order of work
1. Shared type, spacing and button system.
2. Voice dock and recording/thinking/speaking states.
3. Transcript panel.
4. Reply layout.
5. End screen, summary, banners.
