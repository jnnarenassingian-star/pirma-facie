import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { CalendarDays, FileText, LogOut, Mail, MessageCircle, Receipt, Search, Send, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyPlate, Seal } from "@/components/art";
import { sampleAppts, sampleDocs, sampleMsgs, type Appt, type Doc, type Msg } from "@/lib/data";
import { go } from "@/lib/router";
import { cn, load, peso, save } from "@/lib/utils";

type User = { name: string; email: string; via: "email" | "google" };

import PortalLive from "./PortalLive";
import { live } from "@/lib/supabase";

export default function Portal() {
  if (live) return <PortalLive />;
  return <PortalDemo />;
}

function PortalDemo() {
  const [user, setUser] = useState<User | null>(() => load<User | null>("user", null));
  const signIn = (u: User) => { save("user", u); setUser(u); toast.success("Signed in", { description: u.email }); };
  const signOut = () => { save("user", null); setUser(null); };
  return user ? <Dashboard user={user} onSignOut={signOut} /> : <SignIn onSignIn={signIn} />;
}

function GoogleMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" /></svg>;
}

function SignIn({ onSignIn }: { onSignIn: (u: User) => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <section className="relative isolate">
      <div aria-hidden className="absolute left-1/2 top-10 -z-10 size-[480px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(201,154,69,.2),transparent_65%)] blur-md" />
      <Seal className="pointer-events-none absolute -left-24 top-20 -z-10 w-80 opacity-40" spin />
      <div className="container-pf grid min-h-[70vh] place-items-center py-14">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: "easeOut" }} className="w-full max-w-md">
          <Card className="p-8">
            <div className="eyebrow">Client portal</div>
            <h1 className="mt-2 text-3xl font-bold">Your appointments, papers and messages in one place.</h1>
            <AnimatePresence mode="wait" initial={false}>
              {!sent ? (
                <motion.form key="f" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-6 space-y-4"
                  onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
                  <Button type="button" variant="glass" size="lg" className="w-full bg-white" onClick={() => onSignIn({ name: "Juan dela Cruz", email: "juan@gmail.com", via: "google" })}><GoogleMark />Continue with Google</Button>
                  <div className="flex items-center gap-3 text-xs text-cream-dim"><span className="h-px flex-1 bg-navy/10" />or<span className="h-px flex-1 bg-navy/10" /></div>
                  <div><Label htmlFor="l-email">Email</Label><Input id="l-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></div>
                  <Button type="submit" variant="pop" size="lg" className="w-full"><Mail />Email me a sign-in link</Button>
                  <p className="text-center text-xs text-cream-dim">No password needed. New here? Your account is created with your first booking.</p>
                </motion.form>
              ) : (
                <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-6 space-y-4">
                  <p className="text-cream-muted">We sent a sign-in link to <span className="text-cream">{email}</span>. It works for 15 minutes.</p>
                  <Button variant="pop" size="lg" className="w-full" onClick={() => onSignIn({ name: email.split("@")[0], email, via: "email" })}>Open the link (preview)</Button>
                  <Button variant="ghost" className="w-full" onClick={() => setSent(false)}>Use a different email</Button>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

const docTone = { Received: "default", "In review": "wait", "Ready for signing": "info", Notarized: "ok" } as const;
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

function Dashboard({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  const [appts] = useState<Appt[]>(() => [...load<Appt[]>("appts", []), ...sampleAppts]);
  const [docs, setDocs] = useState<Doc[]>(() => load<Doc[]>("docs", sampleDocs));
  const upcoming = appts.filter((a) => a.status !== "Completed" && new Date(a.date) >= new Date(new Date().toDateString())).sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  const first = user.name.split(" ")[0];
  return (
    <div className="container-pf pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="eyebrow">Client portal</div><h1 className="mt-2 text-4xl font-bold capitalize sm:text-5xl">Hi, {first}.</h1></div>
        <Button variant="ghost" onClick={onSignOut}><LogOut />Sign out</Button>
      </div>

      {next ? (
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy/[0.08] text-center leading-none">
              <span className="text-[11px] uppercase text-cream-muted">{new Date(next.date).toLocaleDateString("en-PH", { month: "short" })}</span>
              <span className="font-display text-2xl font-bold">{new Date(next.date).getDate()}</span>
            </div>
            <div><div className="eyebrow">Next appointment</div><div className="text-lg font-semibold">{next.service}</div><div className="text-sm text-cream-muted tnum">{new Date(next.date).toLocaleDateString("en-PH", { weekday: "long" })}, {next.time} · Ref {next.id}</div></div>
          </div>
          <div className="flex gap-2"><Button variant="outline" onClick={() => toast("Reschedule", { description: "You can move your booking up to 24 hours before it starts. Your payment carries over." })}>Reschedule</Button></div>
        </Card>
      ) : null}

      <Tabs defaultValue="appointments" className="mt-8">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <TabsList>
            <TabsTrigger value="appointments"><CalendarDays />Appointments</TabsTrigger>
            <TabsTrigger value="messages"><MessageCircle />Messages</TabsTrigger>
            <TabsTrigger value="documents"><FileText />Documents</TabsTrigger>
            <TabsTrigger value="payments"><Receipt />Payments</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="appointments" className="mt-6">
          {appts.length === 0 ? (
            <EmptyPlate label="fig. 0 · no bookings yet" title="Nothing booked yet" text="When you book a notarization or consultation, it shows up here with everything you need to bring.">
              <Button variant="pop" onClick={() => go("book")}>Book an appointment</Button>
            </EmptyPlate>
          ) : (
            <div className="grid gap-3">
              {appts.map((a) => (
                <Card key={a.id + a.date} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div><div className="font-semibold">{a.service}</div><div className="text-sm text-cream-muted tnum">{fmtDate(a.date)}, {a.time} · {a.id}</div></div>
                  <Badge tone={a.status === "Confirmed" ? "ok" : a.status === "Pending" ? "wait" : "default"}>{a.status}</Badge>
                </Card>
              ))}
              <Button variant="outline" className="justify-self-start" onClick={() => go("book")}>Book another</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="messages" className="mt-6"><Chat /></TabsContent>
        <TabsContent value="documents" className="mt-6"><Documents docs={docs} setDocs={(d) => { setDocs(d); save("docs", d); }} /></TabsContent>
        <TabsContent value="payments" className="mt-6">
          <div className="glass overflow-x-auto rounded-glass">
            <table className="w-full min-w-[520px] text-left text-[15px]">
              <thead className="text-cream-muted"><tr className="border-b border-navy/10"><th className="px-5 py-4 font-medium">Date</th><th className="px-5 py-4 font-medium">For</th><th className="px-5 py-4 font-medium">Method</th><th className="px-5 py-4 text-right font-medium">Amount</th></tr></thead>
              <tbody className="tnum">{appts.map((a) => (
                <tr key={a.id + "p"} className="border-b border-navy/[0.06] last:border-0">
                  <td className="px-5 py-4 text-cream-muted">{fmtDate(a.date)}</td><td className="px-5 py-4">{a.service}<div className="font-mono text-xs text-cream-dim">{a.id}</div></td>
                  <td className="px-5 py-4">{a.paid ? <Badge tone="ok">{a.method}</Badge> : <Badge tone="wait">{a.amount ? "Due at office" : "Awaiting quote"}</Badge>}</td>
                  <td className="px-5 py-4 text-right font-semibold">{a.amount ? peso(a.amount) : "Quote"}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
      <p className="mt-6 text-xs text-cream-dim">Preview data. In the live site this comes from your account.</p>
    </div>
  );
}

function Chat() {
  const [msgs, setMsgs] = useState<Msg[]>(() => load<Msg[]>("msgs", sampleMsgs));
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); save("msgs", msgs); }, [msgs, typing]);
  const send = (e: React.FormEvent) => {
    e.preventDefault(); if (!text.trim()) return;
    const now = new Date().toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });
    setMsgs((m) => [...m, { id: crypto.randomUUID(), from: "client", text: text.trim(), at: "Today, " + now }]); setText("");
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { id: crypto.randomUUID(), from: "office", text: "Thanks! We've got your message and will reply during office hours.", at: "Today, " + now }]); }, 1400);
  };
  return (
    <Card className="flex h-[520px] flex-col p-0">
      <div className="flex items-center gap-3 border-b border-navy/10 px-5 py-4">
        <span className="relative grid size-10 place-items-center rounded-full bg-navy/[0.08] font-display font-bold">PF<span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-paper bg-emerald-600" /></span>
        <div><div className="font-semibold">Pirma Facie office</div><div className="text-xs text-cream-muted">Usually replies within an hour during office hours</div></div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
        {msgs.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: "easeOut" }} className={cn("flex flex-col", m.from === "client" ? "items-end" : "items-start")}>
            <div className={cn("max-w-[80%] rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed", m.from === "client" ? "rounded-br-md bg-navy text-paper" : "rounded-bl-md bg-navy/[0.08]")}>{m.text}</div>
            <span className="mt-1 text-[11px] text-cream-dim">{m.at}</span>
          </motion.div>
        ))}
        {typing && <div className="flex gap-1 px-2" aria-label="Office is typing">{[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-cream-muted" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />)}</div>}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-navy/10 p-3">
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <Input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" className="h-11 rounded-full" />
        <Button type="submit" variant="glass" size="icon" aria-label="Send" className="size-11 shrink-0"><Send /></Button>
      </form>
    </Card>
  );
}

function Documents({ docs, setDocs }: { docs: Doc[]; setDocs: (d: Doc[]) => void }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"All" | Doc["status"]>("All");
  const list = useMemo(() => docs.filter((d) => (status === "All" || d.status === status) && d.name.toLowerCase().includes(q.toLowerCase())), [docs, q, status]);
  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const today = new Date().toISOString().slice(0, 10);
    setDocs([...Array.from(files).map((f) => ({ id: crypto.randomUUID(), name: f.name.replace(/\.[^.]+$/, ""), type: (f.name.split(".").pop() || "file").toUpperCase(), status: "Received" as const, updated: today, size: f.size > 1e6 ? (f.size / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(f.size / 1e3)) + " KB" })), ...docs]);
    toast.success(`${files.length} file${files.length > 1 ? "s" : ""} uploaded`, { description: "We'll review them before your appointment." });
  };
  const counts = (s: Doc["status"]) => docs.filter((d) => d.status === s).length;
  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["Received", "In review", "Ready for signing", "Notarized"] as const).map((s) => (
          <button key={s} onClick={() => setStatus(status === s ? "All" : s)} aria-pressed={status === s}
            className={cn("glass rounded-[20px] p-4 text-left transition-colors duration-150", status === s ? "border-cream/50 bg-navy/[0.1]" : "hover:bg-navy/[0.06]")}>
            <div className="font-display text-3xl font-bold tnum">{counts(s)}</div><div className="text-sm text-cream-muted">{s}</div>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cream-dim" />
          <label htmlFor="doc-q" className="sr-only">Search documents</label><Input id="doc-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents" className="pl-10" /></div>
        <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-navy/25 px-5 text-[15px] font-semibold hover:bg-navy/[0.06]">
          <Upload className="size-4" />Upload<input type="file" multiple className="sr-only" onChange={(e) => add(e.target.files)} /></label>
      </div>
      {list.length === 0 ? (
        <EmptyPlate label="fig. 1 · empty folder" title="No documents here" text={q || status !== "All" ? "Nothing matches that search or filter." : "Upload drafts and IDs before your visit so we can check them first."} />
      ) : (
        <ul className="glass divide-y divide-navy/[0.07] rounded-glass">
          {list.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy/[0.07] font-mono text-[10px]">{d.type}</span>
              <div className="min-w-0 flex-1"><div className="truncate font-medium">{d.name}</div><div className="text-xs text-cream-muted tnum">Updated {fmtDate(d.updated)} · {d.size}</div></div>
              <Badge tone={docTone[d.status]}>{d.status}</Badge>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
