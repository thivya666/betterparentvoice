import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const appButton = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-bold tracking-[0.01em] transition-[transform,background-color,color,box-shadow] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-[1.15em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground shadow-1 hover:bg-primary-glow active:bg-primary-pressed",
        secondary: "border border-border-strong bg-card text-brand hover:bg-brand-soft",
        tertiary: "text-brand underline-offset-4 hover:underline",
        ghost: "text-brand hover:bg-brand-soft",
        destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
        icon: "text-brand hover:bg-brand-soft rounded-full",
      },
      size: {
        sm: "h-9 rounded-md px-3 text-sm",
        md: "h-11 rounded-md px-5 text-base",
        lg: "h-14 rounded-md px-7 text-base",
        icon: "size-11 rounded-full",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof appButton> & { loading?: boolean };

export const AppButton = forwardRef<HTMLButtonElement, Props>(function AppButton(
  { className, variant, size, loading, children, disabled, ...props },
  ref,
) {
  return (
    <button ref={ref} className={cn(appButton({ variant, size }), className)} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
});
