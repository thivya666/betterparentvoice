/** Line icon: two hands clasped — an adult hand holding a small hand. */
export function HoldingHandsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {/* left arm & hand */}
      <path d="M2 15.5 L6.5 12.5 C7.6 11.8 8.8 11.6 10 11.9 L11.6 12.3" />
      {/* right arm & hand */}
      <path d="M22 15.5 L17.5 12.5 C16.4 11.8 15.2 11.6 14 11.9 L12.4 12.3" />
      {/* clasped fingers */}
      <path d="M9.4 12 C9.6 13.8 10.7 14.9 12 14.9 C13.3 14.9 14.4 13.8 14.6 12" />
      <path d="M10.6 14.4 L10.6 15.8 M12 14.9 L12 16.4 M13.4 14.4 L13.4 15.8" />
      {/* two little heads above for 'parent & child' warmth */}
      <circle cx="7" cy="6.5" r="2" />
      <circle cx="17" cy="7.5" r="1.5" />
    </svg>
  );
}
