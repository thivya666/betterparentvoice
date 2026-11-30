# Voice Home refinements

## What changes
1. **Remove the example suggestions** under "Type instead" on the Voice Home screen. "Type instead" stays.
2. **Smaller "Calm Companion" title:** drop it by 2px (16px to 14px). Apply the same 2px reduction to every heading across the flow: "Hold to talk", conversation status lines, the summary heading, dialog titles and phone numbers.
3. **One Help button only:** remove the info (i) icon from the header.
4. **Everything inside Help:** the Help panel gets three tidy sections:
   - **Need support now:** the current safety message and helpline numbers (always first).
   - **About Better Parent:** the privacy and "not medical care" notes.
   - **Settings:** "Demo replies" and "Send my words without checking" switches.
5. **A nicer Help button:** a soft pill in blush pink with deep-purple text and a small heart icon (not a lifebuoy), a gentle border and soft shadow. It stays clearly tappable, around 32px tall, and stays readable on 360px-wide phones.

## What stays the same
Voice flow, safety behaviour, AI instructions, palette (blush pink, deep purple, coral-pink; no brown), fonts, and the no-scroll Voice Home layout.

## Technical details
- `src/routes/index.tsx`: remove the DEMO_SCENARIOS chips, the info dialog and the `onInfo` prop; pass the demo/auto-send props to SafetySheet.
- `CompanionHeader.tsx`: remove the Info button; restyle Help (`bg-brand-soft text-foreground border-border`, Heart icon); title `text-sm`.
- `SafetySheet.tsx`: becomes a Help sheet with three sections; titles step down from `text-2xl` to `text-xl`, numbers from `text-xl` to `text-lg`.
- Reduce every `font-display text-*` heading in the conversation, summary and voice components by 2px using arbitrary sizes where a Tailwind step doesn't equal 2px.
- Check screenshots at 360x600 and 394x639 to confirm there's still no scrolling.
