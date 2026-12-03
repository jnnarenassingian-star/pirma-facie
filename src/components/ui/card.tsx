import * as React from "react";
import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("glass rounded-glass p-6", className)} {...p} />
);
export const Badge = ({ className, tone = "default", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "default" | "ok" | "wait" | "info" }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
      tone === "default" && "bg-white/[0.08] text-cream-muted",
      tone === "ok" && "bg-emerald-400/15 text-emerald-300",
      tone === "wait" && "bg-amber-300/15 text-amber-200",
      tone === "info" && "bg-sky-300/15 text-sky-200",
      className
    )}
    {...p}
  />
);
