import { useMemo, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowRight, CalendarCheck, FileUp, ShieldCheck, Stamp, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { FaqList } from "@/components/ui/accordion";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { Seal } from "@/components/art";
import { faqs, hours, hoursLabel, office, posts, priceLabel, services, slotsFor } from "@/lib/data";
import { go } from "@/lib/router";
import { peso } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;
const reveal = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, ease, delay: 0.05 + i * 0.06 } });

function openNow(d = new Date()) {
  const h = hours[(d.getDay() + 6) % 7];
  if (!h.open) return { open: false, label: h.day === "Saturday" ? "Saturdays by appointment" : "Closed today" };
  const toMin = (s: string) => { const [t, ap] = s.split(" "); const [hh, mm] = t.split(":").map(Number); return ((hh % 12) + (ap === "PM" ? 12 : 0)) * 60 + mm; };
  const now = d.getHours() * 60 + d.getMinutes();
  return now >= toMin(h.open) && now < toMin(h.close) ? { open: true, label: `Open now · until ${h.close}` } : { open: false, label: `Today ${h.open} to ${h.close}` };
}

function nextSlots(n = 3) {
  const out: { date: Date; time: string }[] = [];
  const d = new Date(); d.setHours(0, 0, 0, 0);
  for (let i = 1; out.length < n && i < 14; i++) {
    const day = new Date(d); day.setDate(d.getDate() + i);
    for (const t of slotsFor(day).slice(0, 2)) if (out.length < n) out.push({ date: day, time: t });
  }
  return out;
}

// The one hero effect: a glass card that tilts and catches light under the pointer.
function TiltCard() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5), my = useMotionValue(0.3);
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 220, damping: 22 });
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 220, damping: 22 });
  const gx = useTransform(mx, (v) => `${v * 100}%`), gy = useTransform(my, (v) => `${v * 100}%`);
  const sheen = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgba(255,255,255,.16), transparent 45%)`;
  const slots = useMemo(() => nextSlots(3), []);
  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = ref.current!.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width); my.set((e.clientY - r.top) / r.height);
  };
  return (
    <div style={{ perspective: 1000 }}>
      <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={() => { mx.set(0.5); my.set(0.3); }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        className="glass relative overflow-hidden rounded-glass p-6 will-change-transform">
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
        <div className="eyebrow">Next open slots</div>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <div className="font-display text-2xl font-bold">Notarization</div>
          <div className="text-sm text-cream-muted tnum">30 min · {peso(300)}</div>
        </div>
        <ul className="mt-4 divide-y divide-navy/10">
          {slots.map((s, i) => (
            <li key={i}>
              <button onClick={() => go("book", "notarize")} className="flex w-full items-center justify-between py-3 text-left text-[15px] transition-colors duration-150 hover:text-navy">
                <span className="text-cream-muted">{s.date.toLocaleDateString("en-PH", { weekday: "short", day: "numeric", month: "short" })}</span>
                <span className="font-semibold tnum">{s.time}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-2 text-xs text-cream-muted"><ShieldCheck className="size-4 text-gold" /> Free to reschedule up to 24 hours before</div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const status = openNow();
  return (
    <>
      {/* Hero */}
      <section className="relative isolate">
        <div aria-hidden className="absolute right-[2%] top-0 -z-10 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(201,154,69,.22),transparent_62%)] blur-md" />
        <div aria-hidden className="absolute -right-24 top-4 -z-10 w-[520px] max-w-[110vw] opacity-[.22] md:-right-6 md:top-0 md:opacity-50">
          <motion.div initial={{ opacity: 0, scale: 0.96, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, ease }}>
            <Seal className="w-full drop-shadow-[0_0_30px_rgba(201,154,69,.2)]" spin />
          </motion.div>
        </div>
        <div className="container-pf grid items-center gap-10 pb-10 pt-14 md:grid-cols-[1.1fr_.9fr] md:pt-24">
          <div>
            <motion.div {...reveal(0)}>
              <Badge tone={status.open ? "ok" : "default"} className="glass"><span className={"size-2 rounded-full " + (status.open ? "bg-emerald-600" : "bg-cream-dim")} />{status.label}</Badge>
            </motion.div>
            <motion.h1 {...reveal(1)} className="mt-5 text-[44px] font-bold leading-[1.0] sm:text-6xl lg:text-7xl">
              Notarized and sorted, <span className="text-burgundy">without the queue.</span>
            </motion.h1>
            <motion.p {...reveal(2)} className="mt-5 max-w-xl text-lg text-cream-muted">
              Affidavits, contracts, SPAs and legal advice from a commissioned notary public and lawyer. Pick a time, upload your papers, and pay with GCash or card.
            </motion.p>
            <motion.div {...reveal(3)} className="mt-8 flex flex-wrap gap-3">
              <Button variant="pop" size="lg" onClick={() => go("book")}>Book an appointment <ArrowRight /></Button>
              <Button variant="outline" size="lg" onClick={() => go("services")}>See services</Button>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.4, ease, delay: 0.2 }}>
            <TiltCard />
          </motion.div>
        </div>
      </section>

      {/* How it works: a real sequence, so numbered */}
      <section className="container-pf mt-16">
        <div className="eyebrow">How it works</div>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Three steps, one visit.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { Icon: CalendarCheck, t: "Book a slot", d: "Choose your service and a time that suits you. You get a confirmation right away." },
            { Icon: FileUp, t: "Send your papers", d: "Upload drafts and IDs in the client portal. We review them before you arrive." },
            { Icon: Stamp, t: "Sign and go", d: "Appear in person with your ID, sign before the notary, and leave with your document." },
          ].map(({ Icon, t, d }, i) => (
            <li key={t}><Card className="h-full">
              <div className="flex items-center justify-between"><Icon className="size-6 text-gold" /><span className="font-mono text-xs text-cream-dim">Step {i + 1}</span></div>
              <h3 className="mt-6 text-xl font-bold">{t}</h3>
              <p className="mt-2 text-cream-muted">{d}</p>
            </Card></li>
          ))}
        </ol>
      </section>

      {/* Services */}
      <section className="container-pf mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><div className="eyebrow">Services</div><h2 className="mt-2 text-3xl font-bold sm:text-4xl">What we can help with</h2></div>
          <Button variant="ghost" onClick={() => go("services")}>All services <ArrowRight /></Button>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.slice(0, 6).map((s) => (
            <button key={s.id} onClick={() => go("book", s.id)} className="glass group flex flex-col rounded-glass p-6 text-left transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-navy/[0.07]">
              <div className="flex items-center justify-between gap-2"><Badge>{s.category}</Badge><span className="text-sm text-cream-muted tnum">{priceLabel(s)}</span></div>
              <h3 className="mt-5 text-xl font-bold">{s.name}</h3>
              <p className="mt-2 flex-1 text-sm text-cream-muted">{s.blurb}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-cream">Book this <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" /></span>
            </button>
          ))}
        </div>
      </section>

      {/* Hours + payment */}
      <section className="container-pf mt-20 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card>
          <div className="eyebrow">Opening hours</div>
          <ul className="mt-4 divide-y divide-navy/10 tnum">
            {hours.map((h, i) => {
              const today = (new Date().getDay() + 6) % 7 === i;
              return (
                <li key={h.day} className="flex justify-between py-2.5 text-[15px]">
                  <span className={today ? "font-semibold" : "text-cream-muted"}>{h.day}{today && <span className="ml-2 text-xs text-gold">Today</span>}</span>
                  <span className={today ? "font-semibold" : "text-cream-muted"}>{hoursLabel(h)}</span>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card className="flex flex-col">
          <div className="eyebrow">Paying</div>
          <h3 className="mt-3 text-2xl font-bold">GCash or card, online or at the desk.</h3>
          <p className="mt-2 text-cream-muted">Pay when you book to skip the cashier, or settle on the day. Every payment comes with an official receipt in your client portal.</p>
          <div className="mt-auto flex flex-wrap gap-2 pt-6">
            {["GCash", "Visa", "Mastercard", "Cash at desk"].map((m) => <Badge key={m} className="px-3 py-1.5 text-sm"><Wallet className="size-3.5" />{m}</Badge>)}
          </div>
        </Card>
      </section>

      {/* FAQ */}
      <section className="container-pf mt-20 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
        <div><div className="eyebrow">FAQ</div><h2 className="mt-2 text-3xl font-bold sm:text-4xl">Before you come in</h2>
          <p className="mt-3 text-cream-muted">The questions we hear most at the desk.</p></div>
        <FaqList items={faqs} />
      </section>

      {/* Blog */}
      <section className="container-pf mt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><div className="eyebrow">Guides and news</div><h2 className="mt-2 text-3xl font-bold sm:text-4xl">From the blog</h2></div>
          <Button variant="ghost" onClick={() => go("blog")}>All posts <ArrowRight /></Button>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {posts.map((p) => (
            <a key={p.id} href={"#blog--" + p.id} className="glass group rounded-glass p-6 transition-colors duration-200 hover:bg-navy/[0.07]">
              <div className="flex items-center gap-2 text-xs text-cream-muted tnum"><Badge>{p.tag}</Badge>{new Date(p.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" })} · {p.read} min</div>
              <h3 className="mt-4 text-lg font-bold leading-snug group-hover:text-navy">{p.title}</h3>
              <p className="mt-2 text-sm text-cream-muted">{p.excerpt}</p>
            </a>
          ))}
        </div>
      </section>

      <ContactSection />
    </>
  );
}

export function ContactSection() {
  return (
    <section id="contact" className="container-pf mt-20">
      <Card className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <div className="eyebrow">Contact</div>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Not sure what you need?</h2>
          <p className="mt-3 text-cream-muted">Tell us what the document is for. We reply within one working day and point you to the right service.</p>
          <dl className="mt-6 space-y-2 text-sm">
            <div><dt className="eyebrow">Email</dt><dd className="select-all">{office.email}</dd></div>
            <div><dt className="eyebrow">Phone and Viber</dt><dd className="select-all tnum">{office.phone}</dd></div>
          </dl>
        </div>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); (e.target as HTMLFormElement).reset(); toast.success("Message sent", { description: "We'll reply within one working day." }); }}>
          <div><Label htmlFor="c-name">Name</Label><Input id="c-name" required autoComplete="name" placeholder="Juan dela Cruz" /></div>
          <div><Label htmlFor="c-email">Email</Label><Input id="c-email" type="email" required autoComplete="email" placeholder="you@email.com" /></div>
          <div className="sm:col-span-2"><Label htmlFor="c-topic">Topic</Label>
            <Select id="c-topic" defaultValue="">{["", ...services.map((s) => s.name), "Something else"].map((s) => <option key={s} value={s}>{s || "Choose a topic"}</option>)}</Select></div>
          <div className="sm:col-span-2"><Label htmlFor="c-msg">Message</Label><Textarea id="c-msg" required placeholder="I need an SPA so my sister can claim a package for me…" /></div>
          <div className="sm:col-span-2"><Button type="submit" variant="outline" size="lg" className="w-full sm:w-auto">Send message</Button></div>
        </form>
      </Card>
    </section>
  );
}
