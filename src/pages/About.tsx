import { MapPin, Scale, ShieldCheck, Stamp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHead } from "@/components/layout";
import { Fern } from "@/components/art";
import { hours } from "@/lib/data";
import { ContactSection } from "./Home";

// Weekly timetable: what the office is doing when.
const timetable = [
  { block: "9:00 AM to 12:00 PM", wk: "Notarization and walk-ins", sat: "Notarization only" },
  { block: "12:00 PM to 1:00 PM", wk: "Lunch break, portal messages answered", sat: "Notarization only" },
  { block: "1:00 PM to 4:00 PM", wk: "Consultations and contract reviews", sat: "Closed" },
  { block: "4:00 PM to 6:00 PM", wk: "Notarization and document pickup", sat: "Closed" },
];

export default function About() {
  return (
    <>
      <PageHead eyebrow="About" title="A small practice that keeps paperwork human." text="Pirma Facie means signature on its face. We help people and small businesses get documents right the first time, with a lawyer who explains each one in plain words." />
      <section className="container-pf mt-12 grid gap-4 md:grid-cols-[1.1fr_.9fr]">
        <Card className="relative overflow-hidden p-8">
          <Fern className="pointer-events-none absolute -right-20 -top-10 w-72 opacity-60" opacity={0.25} seed={1} />
          <div className="eyebrow">Your notary</div>
          <h2 className="mt-3 text-3xl font-bold">Atty. [Full name]</h2>
          <p className="mt-1 text-cream-muted">Notary public for [City] · Commission No. [—] · Roll of Attorneys No. [—]</p>
          <p className="mt-5 max-w-prose text-cream-muted">Add a short story here: where you studied, how long you have practised, and the kind of clients you love helping. Clients book faster when they know who they will meet.</p>
          <p className="mt-6 text-xs text-cream-dim">Placeholder details. Replace with the attorney's real commission and roll numbers.</p>
        </Card>
        <div className="grid gap-4">
          {[
            { Icon: Stamp, t: "Commissioned notary", d: "Every act is entered in the notarial register and sealed in person." },
            { Icon: Scale, t: "Lawyer on site", d: "Ask questions before you sign. Advice is part of the visit." },
            { Icon: ShieldCheck, t: "Private by design", d: "Your files are kept in your portal, and only you and our staff can see them." },
          ].map(({ Icon, t, d }) => (
            <Card key={t} className="flex gap-4 p-5"><Icon className="mt-1 size-6 shrink-0 text-sage-light" /><div><h3 className="font-bold">{t}</h3><p className="text-sm text-cream-muted">{d}</p></div></Card>
          ))}
        </div>
      </section>

      <section className="container-pf mt-16 grid gap-4 lg:grid-cols-[.8fr_1.2fr]">
        <Card>
          <div className="eyebrow">Opening hours</div>
          <ul className="mt-4 divide-y divide-white/10 tnum">
            {hours.map((h) => <li key={h.day} className="flex justify-between py-2.5 text-[15px]"><span className="text-cream-muted">{h.day}</span><span>{h.open ? `${h.open} to ${h.close}` : "Closed"}</span></li>)}
          </ul>
          <div className="mt-6 flex gap-2 text-sm text-cream-muted"><MapPin className="size-4 shrink-0" />Office address goes here, City, Metro Manila</div>
        </Card>
        <div className="min-w-0">
          <div className="eyebrow">Weekly schedule</div>
          <h2 className="mt-2 text-3xl font-bold">When we do what</h2>
          <div className="glass mt-5 overflow-x-auto rounded-glass">
            <table className="w-full min-w-[520px] text-left text-[15px]">
              <thead className="text-cream-muted"><tr className="border-b border-white/10"><th className="px-5 py-4 font-medium">Time</th><th className="px-5 py-4 font-medium">Mon to Fri</th><th className="px-5 py-4 font-medium">Saturday</th></tr></thead>
              <tbody>{timetable.map((r) => (
                <tr key={r.block} className="border-b border-white/[0.06] last:border-0"><td className="px-5 py-4 tnum text-cream-muted">{r.block}</td><td className="px-5 py-4">{r.wk}</td><td className="px-5 py-4 text-cream-muted">{r.sat}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </section>
      <ContactSection />
    </>
  );
}
