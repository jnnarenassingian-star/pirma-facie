import { useMemo } from "react";
import { cn } from "@/lib/utils";
import sealUrl from "@/assets/seal-128.png";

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
    <div className={cn("relative flex flex-col items-center overflow-hidden rounded-glass border border-dashed border-navy/15 px-6 py-10 text-center", className)}>
      <Seal className="size-24 opacity-90" />
      <span className="eyebrow mt-3 rounded-md border border-navy/15 px-2 py-1">{label}</span>
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-cream-muted">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return <img src={sealUrl} alt="" width={128} height={128} className={cn("rounded-full", className)} />;
}

// Golden notarial seal, drawn from the Pirma Facie logo: rivet ring, laurels, pen nib and signature flourish.
const leaf = (x: number, y: number, rot: number, s = 1) =>
  <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={9 * s} ry={4.6 * s} transform={`rotate(${rot} ${x} ${y})`} />;
function Laurel({ flip = false }: { flip?: boolean }) {
  // Points along an arc on the left side; mirrored for the right branch.
  const pts = Array.from({ length: 7 }, (_, i) => {
    const a = (200 - i * 17) * (Math.PI / 180);
    return { x: 100 + Math.cos(a) * 52, y: 108 - Math.sin(a) * 52 * -1, a };
  });
  return (
    <g transform={flip ? "translate(200 0) scale(-1 1)" : undefined}>
      <path d={`M${pts[0].x},${pts[0].y} ` + pts.slice(1).map((p) => `L${p.x},${p.y}`).join(" ")} fill="none" stroke="url(#pf-gold)" strokeWidth="2" strokeLinecap="round" />
      <g fill="url(#pf-gold)">
        {pts.slice(0, 6).map((p, i) => {
          const deg = (p.a * 180) / Math.PI;
          return [leaf(p.x + Math.cos(p.a + 1.2) * 8, p.y + Math.sin(p.a + 1.2) * 8, deg + 60, 1 - i * 0.05), leaf(p.x + Math.cos(p.a - 0.4) * 9, p.y + Math.sin(p.a - 0.4) * 9, deg - 20, 1 - i * 0.05)];
        })}
      </g>
    </g>
  );
}

export function Seal({ className, spin = false }: { className?: string; spin?: boolean }) {
  const text = "VENI · VIDI · NOTARI · PIRMA FACIE · ";
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pf-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e2bb6a" />
          <stop offset=".45" stopColor="#b8893a" />
          <stop offset=".7" stopColor="#d4a85a" />
          <stop offset="1" stopColor="#8c6522" />
        </linearGradient>
        <radialGradient id="pf-face" cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#24375e" />
          <stop offset="1" stopColor="#141f38" />
        </radialGradient>
        <path id="pf-ring" d="M100,100 m-79,0 a79,79 0 1,1 158,0 a79,79 0 1,1 -158,0" />
      </defs>
      {/* outer gold rim */}
      <circle cx="100" cy="100" r="97" fill="none" stroke="url(#pf-gold)" strokeWidth="3" />
      <circle cx="100" cy="100" r="91" fill="none" stroke="url(#pf-gold)" strokeWidth=".8" opacity=".6" />
      {/* circular legend, slowly turning */}
      <g className={spin ? "origin-center animate-[spin_140s_linear_infinite]" : undefined} style={{ transformBox: "fill-box" }}>
        <text fill="url(#pf-gold)" fontFamily="'JetBrains Mono',ui-monospace,monospace" fontSize="9.6" letterSpacing="3.1" fontWeight="500">
          <textPath href="#pf-ring">{text + text.slice(0, 2)}</textPath>
        </text>
      </g>
      <circle cx="100" cy="100" r="70" fill="none" stroke="url(#pf-gold)" strokeWidth="1.2" />
      {/* rivets */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return <circle key={i} cx={100 + Math.cos(a) * 66} cy={100 + Math.sin(a) * 66} r="1.3" fill="none" stroke="url(#pf-gold)" strokeWidth=".7" opacity=".75" />;
      })}
      {/* navy face */}
      <circle cx="100" cy="100" r="61" fill="rgba(255,255,255,.35)" stroke="url(#pf-gold)" strokeWidth="1.6" />
      <g transform="translate(0 -8)">
        <Laurel />
        <Laurel flip />
      </g>
      {/* pen nib, in the logo's blush pink */}
      <path d="M91,62 L109,62 L110.5,74 C110.5,90 103,101 100,112 C97,101 89.5,90 89.5,74 Z" fill="#e8b8bd" />
      <rect x="91" y="62" width="18" height="3.5" fill="#f7dadd" />
      <circle cx="100" cy="82" r="3.6" fill="#1c2b4a" />
      <path d="M100,85 V108" stroke="#1c2b4a" strokeWidth="1.4" />
      {/* signature flourish */}
      <path d="M80,124 C86,116 92,124 99,123 C105,122 106,112 113,113 C118,114 120,119 122,122" fill="none" stroke="url(#pf-gold)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
