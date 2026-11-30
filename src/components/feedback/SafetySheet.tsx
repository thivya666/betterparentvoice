import { Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CRISIS_LINES } from "@/lib/companion/safety";

export function SafetySheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl border-0 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl text-foreground">You don't have to handle this alone</DialogTitle>
          <DialogDescription className="text-body">
            If anyone is in danger right now, call your local emergency number. If you feel you might hurt your child or yourself, put your child somewhere safe and step away for a few minutes.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2">
          {CRISIS_LINES.map((l) => (
            <li key={l.number}>
              <a href={`tel:${l.number}`} className="flex items-center gap-3 rounded-lg bg-brand-soft px-4 py-3 hover:bg-blush">
                <Phone className="size-5 text-brand" aria-hidden />
                <span className="flex-1">
                  <span className="block font-bold text-foreground">{l.name}</span>
                  <span className="block text-sm text-muted-foreground">{l.note}</span>
                </span>
                <span className="font-display text-xl font-bold text-brand">{l.number}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Outside India? Call your local emergency number (911 in the US, 999 in the UK, 112 in the EU).</p>
      </DialogContent>
    </Dialog>
  );
}
