# Better Parent voice support: full journey review and gaps

## 1. How the journey works now

```text
Welcome (first visit only) -> Voice home -> [first time: microphone explainer]
  -> Listening (mic on top, sound wave, timer, Cancel / Done)
  -> Responding (shimmer ring around the mic)
  -> Reply screen (mic stays on top; You said -> Try this -> You could say -> follow-up question)
     + spoken reply (Pause / Resume / Stop, tap the mic to interrupt)
  -> talk again or type a follow-up (same conversation)
  -> End session -> closing message -> optional summary -> Talk again (fresh start)
Get Help panel and error messages are available at every step.
```

| Step | Moves forward by | Cancel | Retry / recovery |
|---|---|---|---|
| Welcome | "Start your conversation" | - | "How it works" explains the steps |
| Voice home | Hold or tap the mic, or "Type instead" | - | - |
| Microphone explainer | "Allow microphone" | "Type instead" | - |
| Microphone denied/blocked | - | Dismiss | "Type instead", with steps to unblock. **Gap: no "Try the mic again" button** |
| Listening | Release, tap again, or "Done" | "Cancel" goes back to home | Stops on its own at the time limit |
| Too short / no words heard | - | Dismiss | "Record again", "Type instead" |
| Writing down your words fails | - | Dismiss | "Try again" (uses the same recording), "Record again", "Type instead" |
| Responding | Reply arrives | **Gap: no way to cancel** | Slow note, then "Try again" / "Use demo replies" / "Type instead" if it fails |
| Reply + spoken voice | Plays on its own | Stop | Pause/Resume, tap the mic to interrupt, "Play reply again" |
| Follow-up | Mic or "Type" | - | Age buttons when I ask for your child's age |
| Turn limit | "Wrap up" | Keep talking | - |
| End session | Closing message | - | "See your summary" (Try again if it fails), "Talk again" |
| Offline | Comes back on its own | - | Banner says nothing is lost |

## 2. Gaps found and the fix for each

1. **Back arrow wipes the conversation at once.** Add a short "Start a new conversation?" confirmation with "Keep talking" and "Start new".
2. **No cancel while I'm responding.** Add a quiet "Cancel" under "Responding…". It returns you to where you were, and your words are kept.
3. **Microphone denied is a dead end for voice.** Add "Try the microphone again" next to "Type instead".
4. **The Help setting "Send my words without checking" forgets your choice.** Make it remember the choice again. Sending straight away stays the default.
5. **Touch targets are too small.** The "Get Help" button is 32px tall and the age buttons are 40px. Raise both to 44px. Raise the Dismiss link to 44px as well.
6. **The mic bar on a small phone (360×600) takes about 40% of the screen.** Tighten its spacing so the reply gets more room, without hiding any control.
7. **Leftover text from removed steps.** Remove the leftover "Taking that in" and "Catching your words" style messages from the code.
8. **"End session" is shown before any reply.** Show it only after at least one reply. This is already the rule; I will confirm it on a small screen.

## 3. Points where the brief differs from your latest instructions

- **Transcript check (brief step 6):** you asked me to remove the check-before-sending step, so speech sends straight away. Editing stays available as the Help setting. Retry is "Record again".
- **Help button icon:** the brief says to use the holding-hands icon, but your latest message asked for text only ("Get Help"). I will keep the text-only button.
- **"Live transcript":** your words are written down after you finish speaking, not while you speak. Your words then show as "You said".

## 4. Final checks after the fixes

- Walk the whole journey at 360×600, 394×639 and on desktop: welcome, home, explainer, listening, responding, reply, follow-up, end, summary, talk again.
- Force each error (microphone denied, no words heard, reply fails, offline) and confirm every one offers a way forward.
- Confirm the voice home and listening screens fit with no scrolling.
- Confirm fonts and colours: Quicksand headings, Nunito text, no brown.

No new features. The look, the AI guidance and the safety rules stay the same.

## Technical details
- `src/routes/index.tsx`: confirm dialog on `onBack` when turns exist; processing Cancel calls `c.cancel` (machine already allows `processing -> CANCEL`; ensure the in-flight request is ignored and the draft is kept); denied/blocked errors get a "Try the microphone again" action calling `startRecording`; tighter dock padding/gaps under `sm`.
- `use-companion.ts`: restore reading `bp:autoSend` with a default of true (`!== "0"`).
- `CompanionHeader.tsx`: Help `h-11`; age chips `h-11`; Dismiss `min-h-11`.
- Verify with Playwright (fake media) at the three sizes; run vitest.
