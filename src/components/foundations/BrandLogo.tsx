import { cn } from "@/lib/utils";

/** Mark: an adult and child embracing inside a heart. Wordmark in Quicksand. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden>
      <path d="M24 42s-15-8.6-15-20.2C9 15.3 13.5 11 18.7 11c2.4 0 4.2 1 5.3 2.6C25.1 12 26.9 11 29.3 11 34.5 11 39 15.3 39 21.8 39 33.4 24 42 24 42Z" fill="var(--color-blush)" />
      <circle cx="19.5" cy="20" r="3.6" fill="var(--color-brand)" />
      <path d="M13.5 33c.8-5 3.2-7.6 6-7.6s5.2 2.6 6 7.6" fill="var(--color-brand)" />
      <circle cx="29.5" cy="24.5" r="2.7" fill="var(--color-primary)" />
      <path d="M25.2 34c.6-3.6 2.3-5.4 4.3-5.4s3.7 1.8 4.3 5.4" fill="var(--color-primary)" />
    </svg>
  );
}

export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <BrandMark />
      <span className="font-display text-lg font-bold text-foreground">Better Parent</span>
    </span>
  );
}
