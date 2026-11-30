import { Phone } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { CRISIS_LINES } from "@/lib/companion/safety";

export type HelpSettings = {
  demoMode: boolean;
  liveAvailable: boolean;
  toggleDemo: (v: boolean) => void;
  autoSend: boolean;
  setAutoSend: (v: boolean) => void;
};

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{children}</h3>;
}

/** The single Help panel: support first, then about and settings. */
export function SafetySheet({ open, onOpenChange, settings }: { open: boolean; onOpenChange: (o: boolean) => void; settings?: HelpSettings }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-xl border-0 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground">You don't have to handle this alone</DialogTitle>
          <DialogDescription className="text-sm text-body">
            If anyone is in danger right now, call your local emergency number. If you feel you might hurt your child or yourself, put your child somewhere safe and step away for a few minutes.
          </DialogDescription>
        </DialogHeader>

        <section className="flex flex-col gap-2">
          <SectionLabel>Need support now</SectionLabel>
          <ul className="flex flex-col gap-2">
            {CRISIS_LINES.map((l) => (
              <li key={l.number}>
                <a href={`tel:${l.number}`} className="flex items-center gap-3 rounded-lg bg-brand-soft px-4 py-3 hover:bg-blush">
                  <Phone className="size-4 shrink-0 text-brand" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-foreground">{l.name}</span>
                    <span className="block text-xs text-muted-foreground">{l.note}</span>
                  </span>
                  <span className="font-display text-lg font-bold text-brand">{l.number}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">Outside India? Call your local emergency number (911 in the US, 999 in the UK, 112 in the EU).</p>
        </section>

        <section className="flex flex-col gap-2 border-t border-border pt-4">
          <SectionLabel>About Better Parent</SectionLabel>
          <ul className="flex flex-col gap-1.5 text-sm text-body">
            <li>Supportive guidance, not medical or psychological care. It doesn't diagnose and isn't a substitute for a paediatrician or therapist.</li>
            <li>Your voice is only used to understand you and isn't stored.</li>
            <li>Your conversation stays in this browser tab and disappears when you close it.</li>
          </ul>
        </section>

        {settings ? (
          <section className="flex flex-col gap-2 border-t border-border pt-4">
            <SectionLabel>Settings</SectionLabel>
            <label className="flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-4 py-3">
              <span>
                <span className="block text-sm font-bold text-foreground">Demo replies</span>
                <span className="block text-xs text-muted-foreground">{settings.liveAvailable ? "Use sample replies instead of live AI" : "Live AI isn't set up, so sample replies are used"}</span>
              </span>
              <Switch checked={settings.demoMode} onCheckedChange={settings.toggleDemo} disabled={!settings.liveAvailable} />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-lg bg-brand-soft px-4 py-3">
              <span className="text-sm font-bold text-foreground">Send my words without checking</span>
              <Switch checked={settings.autoSend} onCheckedChange={settings.setAutoSend} />
            </label>
          </section>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
