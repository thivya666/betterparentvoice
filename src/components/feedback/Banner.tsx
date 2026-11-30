import { AlertCircle, Info, WifiOff } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Banner({ tone = "error", title, children, actions }: { tone?: "error" | "info" | "offline"; title: string; children?: ReactNode; actions?: ReactNode }) {
  const Icon = tone === "offline" ? WifiOff : tone === "info" ? Info : AlertCircle;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex flex-col gap-3 rounded-2xl px-4 py-3 text-left", tone === "error" ? "bg-card/80 shadow-1" : "bg-brand-soft")}>
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 size-5 shrink-0", tone === "error" ? "text-primary" : "text-brand")} aria-hidden />
        <div className="flex-1">
          <p className="text-[15px] font-bold text-foreground">{title}</p>
          {children ? <div className="text-sm text-body">{children}</div> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2 pl-8">{actions}</div> : null}
    </div>
  );
}
