/**
 * Fast first-layer safety check. The AI also flags safety in its structured reply;
 * either layer switches the turn to a safety response.
 */
const PATTERNS: RegExp[] = [
  /\b(kill|hurt|harm|end)\s+(my|myself|him|her|them|the baby|my (son|daughter|child|kid|baby))\b/i,
  /\b(want|going|about)\s+to\s+(hit|shake|hurt|smack|choke)\b/i,
  /\bshak(e|ing|en)\s+(the|my)\s+(baby|child|kid|son|daughter)\b/i,
  /\b(suicid|self[- ]?harm|end it all|don'?t want to (live|be here)|no reason to live)/i,
  /\b(not breathing|unconscious|choking|bleeding|swallowed|fell from|head injury|seizure)\b/i,
  /\b(he|she|my (partner|husband|wife)) (hits|beats|hurts) (me|us|the kids?)\b/i,
  /\b(abus(e|ed|ing)|molest)/i,
  /\bscared i('| wi)ll hurt\b/i,
];

export function detectSafetyRisk(text: string): boolean {
  return PATTERNS.some((p) => p.test(text));
}

export type CrisisLine = { name: string; number: string; note: string };

/** India first (target languages); always also show local emergency guidance. */
export const CRISIS_LINES: CrisisLine[] = [
  { name: "Emergency (India)", number: "112", note: "Police, fire and ambulance" },
  { name: "Tele-MANAS", number: "14416", note: "Free 24/7 mental health support, India" },
  { name: "Childline", number: "1098", note: "Child protection helpline, India" },
];
