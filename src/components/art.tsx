import { useMemo } from "react";
import { cn } from "@/lib/utils";

// Original botanical drawings, generated as SVG so they stay crisp and tiny.
export function Fern({ className, stroke = "#9fb89a", fill = "#6f8a6a", opacity = 0.45, seed = 0 }: { className?: string; stroke?: string; fill?: string; opacity?: number; seed?: number }) {
  const { spine, leaves, veins } = useMemo(() => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 44; i++) { const t = i / 44; pts.push([200 + Math.sin(t * 2.3 + seed) * 55 - 25, 455 - t * 430]); }
    const leaves: string[] = []; const veins: string[] = [];
    for (let i = 2; i < 42; i++) {
      const t = i / 44; const [x, y] = pts[i]; const len = (1 - t) * 125 + 14;
      for (const s of [-1, 1]) {
        const lx = x + s * len * Math.cos(t * 0.5), ly = y - len * 0.38;
        leaves.push(`M${x},${y} Q${(x + lx) / 2 + s * 4},${y - len * 0.5} ${lx},${ly} Q${(x + lx) / 2},${y - len * 0.04} ${x},${y}Z`);
        if (i % 2 === 0) veins.push(`M${x},${y} L${x + (lx - x) * 0.8},${y + (ly - y) * 0.8}`);
      }
    }
    return { spine: "M" + pts.map((p) => p.join(",")).join(" L"), leaves, veins };
  }, [seed]);
  return (
    <svg viewBox="0 0 400 460" className={className} aria-hidden="true">
      <path d={spine} stroke={stroke} strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaves.map((d, i) => <path key={i} d={d} fill={fill} fillOpacity={opacity} stroke={stroke} strokeWidth="0.9" strokeOpacity="0.7" />)}
      {veins.map((d, i) => <path key={"v" + i} d={d} stroke={stroke} strokeWidth="0.6" strokeOpacity="0.5" />)}
    </svg>
  );
}

export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 200" className={className} aria-hidden="true">
      <path d="M60,200 C55,140 70,80 62,10" stroke="#9fb89a" strokeWidth="2" fill="none" />
      {Array.from({ length: 7 }).map((_, i) => {
        const y = 180 - i * 24, s = i % 2 ? 1 : -1;
        return <ellipse key={i} cx={60 + s * 18} cy={y} rx={18 - i} ry={7} fill="#6f8a6a" fillOpacity=".55" stroke="#9fb89a" strokeWidth=".8" transform={`rotate(${s * -30} ${60 + s * 18} ${y})`} />;
      })}
    </svg>
  );
}

// Study-sheet style empty state: a plant plate with a specimen label.
export function EmptyPlate({ title, text, label, children, className }: { title: string; text: string; label: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative flex flex-col items-center overflow-hidden rounded-glass border border-dashed border-white/15 px-6 py-10 text-center", className)}>
      <Sprig className="h-28 w-20" />
      <span className="eyebrow mt-3 rounded-md border border-white/15 px-2 py-1">{label}</span>
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-cream-muted">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <clipPath id="pfclip"><rect width="100" height="100" rx="23" /></clipPath>
      <g clipPath="url(#pfclip)">
        <rect width="100" height="100" fill="#1c2b4a" />
        <circle cx="80" cy="80" r="26" fill="#ff6b57" />
        <text x="44" y="45" stroke="#1c2b4a" strokeWidth="3" paintOrder="stroke" fontFamily="'Cabinet Grotesk','Bricolage Grotesque',sans-serif" fontWeight="800" fontSize="46" fill="#fff" textAnchor="middle" dominantBaseline="central" letterSpacing="-1">PF</text>
      </g>
      <rect x=".75" y=".75" width="98.5" height="98.5" rx="22.5" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1.5" />
    </svg>
  );
}
