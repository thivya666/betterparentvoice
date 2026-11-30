import { Mic } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppButton } from "@/components/foundations/AppButton";

/** Explains why the microphone is needed, before the browser asks. */
export function MicPermission({ open, onOpenChange, onAllow, onType }: { open: boolean; onOpenChange: (o: boolean) => void; onAllow: () => void; onType: () => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl border-0 bg-card text-center sm:max-w-sm">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-pearl shadow-pearl">
          <Mic className="size-7 text-primary" aria-hidden />
        </div>
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle className="font-display text-xl text-foreground">Can I use your microphone?</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-body">
            So I can hear what's happening. Your voice is only used to understand you and isn't stored. Your browser will ask next.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <AppButton onClick={onAllow}><Mic /> Allow microphone</AppButton>
          <AppButton variant="ghost" onClick={onType}>Type instead</AppButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
