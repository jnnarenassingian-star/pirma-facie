import * as React from "react";
import { cn } from "@/lib/utils";
export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("glass rounded-glass p-6", className)} {...p} />
);
export const Badge = ({ className, tone = "default", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "default" | "ok" | "wait" | "info" }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
      tone === "default" && "bg-navy/[0.08] text-cream-muted",
      tone === "ok" && "bg-emerald-600/10 text-emerald-700",
      tone === "wait" && "bg-amber-500/15 text-amber-800",
      tone === "info" && "bg-sky-500/15 text-sky-800",
      className
    )}
    {...p}
  />
);
