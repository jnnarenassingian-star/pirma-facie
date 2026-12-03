import { useState } from "react";
import { motion, LayoutGroup } from "motion/react";
import { ArrowRight, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { PageHead } from "@/components/layout";
import { lengthLabel, priceLabel, services, type Service } from "@/lib/data";
import { go } from "@/lib/router";
import { cn } from "@/lib/utils";

const cats = ["All", "Notarial", "Drafting", "Advice", "Business"] as const;

export default function Services() {
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const list = services.filter((s) => cat === "All" || s.category === cat);
  return (
    <>
      <PageHead eyebrow="Services" title="Everything you need signed, sealed or explained." text="Each service shows what it costs, how long it takes and what to bring, so there are no surprises at the desk." />
      <div className="container-pf mt-8">
        <LayoutGroup>
          <div role="tablist" aria-label="Filter services" className="glass inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1">
            {cats.map((c) => (
              <button key={c} role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
                className={cn("relative h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-150", cat === c ? "text-cream" : "text-cream-muted hover:text-cream")}>
                {cat === c && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full bg-navy/[0.12]" transition={{ duration: 0.22, ease: "easeOut" }} />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {list.map((s) => <ServiceCard key={s.id} s={s} />)}
        </div>
      </div>
    </>
  );
}

function ServiceCard({ s }: { s: Service }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: "easeOut" }}>
      <Card className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-2"><Badge>{s.category}</Badge><Badge><Clock className="size-3" />{lengthLabel(s)}</Badge>{s.modes && <Badge tone="info">{s.modes.join(" or ")}</Badge>}</div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold">{s.name}</h2>
          <div className="shrink-0 text-right tnum"><span className="font-display text-xl font-bold">{priceLabel(s)}</span>{s.unit && <div className="text-xs text-cream-muted">{s.unit}</div>}</div>
        </div>
        <p className="mt-2 text-cream-muted">{s.blurb}</p>
        <div className="mt-5 eyebrow">Bring</div>
        <ul className="mt-2 flex-1 space-y-1.5 text-sm">
          {s.bring.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-gold" />{b}</li>)}
        </ul>
        <Button variant="outline" className="mt-6 self-start" onClick={() => go("book", s.id)}>Book {s.name.toLowerCase().replace("legal ", "")} <ArrowRight /></Button>
      </Card>
    </motion.div>
  );
}
