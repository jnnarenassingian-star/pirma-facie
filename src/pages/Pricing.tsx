import { useState } from "react";
import NumberFlow from "@number-flow/react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { FaqList } from "@/components/ui/accordion";
import { PageHead } from "@/components/layout";
import { faqs, lengthLabel, priceLabel, services } from "@/lib/data";
import { go } from "@/lib/router";
import { cn } from "@/lib/utils";

const plans = [
  { id: "walkin", name: "Pay per visit", monthly: 0, yearly: 0, note: "No plan needed", features: ["Book any service online", "Pay with GCash, card or cash", "Documents kept in your portal", "Free rescheduling"] },
  { id: "retainer", name: "Business retainer", monthly: 8000, yearly: 6800, note: "For SMEs and HR teams", popular: true, features: ["20 notarizations each month", "2 hours of contract review", "Priority slots, same-day drafting", "Shared portal for your team", "Monthly statement for accounting"] },
  { id: "plus", name: "Retainer Plus", monthly: 18000, yearly: 15300, note: "For growing companies", features: ["60 notarizations each month", "6 hours of legal work", "Board resolutions and secretary's certificates", "Dedicated lawyer and chat line"] },
];

export default function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <>
      <PageHead eyebrow="Pricing" title="Clear prices, before you book." text="Individual services are paid per visit. Businesses that sign often can save with a monthly retainer." />
      <section className="container-pf mt-10">
        <div className="flex flex-wrap items-center gap-3">
          <div className="glass inline-flex rounded-full p-1" role="group" aria-label="Billing period">
            {[false, true].map((y) => (
              <button key={String(y)} aria-pressed={yearly === y} onClick={() => setYearly(y)}
                className={cn("h-9 rounded-full px-4 text-sm font-medium transition-colors duration-150", yearly === y ? "bg-navy/[0.12] text-cream" : "text-cream-muted hover:text-cream")}>
                {y ? "Billed yearly" : "Billed monthly"}
              </button>
            ))}
          </div>
          <Badge tone="ok">Save 15% yearly</Badge>
        </div>
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {plans.map((p) => {
            const price = yearly ? p.yearly : p.monthly;
            return (
              <Card key={p.id} className={cn("flex flex-col", p.popular && "border-navy/25 bg-navy/[0.08]")}>
                <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{p.name}</h2>{p.popular && <Badge tone="info">Most chosen</Badge>}</div>
                <p className="mt-1 text-sm text-cream-muted">{p.note}</p>
                <div className="mt-6 flex items-baseline gap-1.5 font-display">
                  {price === 0 ? <span className="text-5xl font-bold">₱0</span> :
                    <NumberFlow value={price} prefix="₱" format={{ maximumFractionDigits: 0 }} locales="en-PH" className="text-5xl font-bold tnum" />}
                  <span className="text-sm text-cream-muted">{price === 0 ? "no monthly fee" : "per month"}</span>
                </div>
                <ul className="mt-6 flex-1 space-y-2 text-[15px]">
                  {p.features.map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-gold" />{f}</li>)}
                </ul>
                <Button variant={p.popular ? "pop" : "outline"} className="mt-8" onClick={() => go("book", p.id === "walkin" ? undefined : "retainer")}>
                  {p.id === "walkin" ? "Book a service" : "Start with a call"}
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="container-pf mt-16">
        <div className="eyebrow">Price list</div>
        <h2 className="mt-2 text-3xl font-bold">Per-visit services</h2>
        <div className="glass mt-6 overflow-x-auto rounded-glass">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="text-cream-muted"><tr className="border-b border-navy/10"><th className="px-6 py-4 font-medium">Service</th><th className="px-6 py-4 font-medium">Time</th><th className="px-6 py-4 text-right font-medium">Price</th></tr></thead>
            <tbody className="tnum">
              {services.filter((s) => s.id !== "retainer").map((s) => (
                <tr key={s.id} className="border-b border-navy/[0.06] last:border-0">
                  <td className="px-6 py-4"><div className="font-medium">{s.name}</div><div className="text-sm text-cream-muted">{s.category}</div></td>
                  <td className="px-6 py-4 text-cream-muted">{lengthLabel(s)}</td>
                  <td className="px-6 py-4 text-right font-semibold">{priceLabel(s)}{s.unit && <div className="text-xs font-normal text-cream-muted">{s.unit}</div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-cream-dim">The price of a deed of absolute sale depends on the property and its value. Book a slot or message us and we will send you a quote before you pay.</p>
      </section>

      <section className="container-pf mt-16 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div><div className="eyebrow">FAQ</div><h2 className="mt-2 text-3xl font-bold">Paying and booking</h2></div>
        <FaqList items={faqs.filter((_, i) => [2, 4, 5].includes(i))} />
      </section>
    </>
  );
}
