import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { ChevronDown, FilePen, Stamp, CalendarDays, Download, FileText, Inbox, LogOut, Mail, MessageCircle, Receipt, Search, Send, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyPlate, Seal } from "@/components/art";
import { QrPay } from "@/components/qr-pay";
import { AffidavitEditor, DraftViewer, type Draft } from "@/components/affidavit";
import { templateById } from "@/lib/affidavits";
import { payFirstNames } from "@/lib/data";
import { go } from "@/lib/router";
import { cn, peso, ymd } from "@/lib/utils";
import { authLinkError, redirectTo, supabase, useSession, type LiveAppt, type LiveDoc, type LiveMsg, type Profile } from "@/lib/supabase";

const sb = supabase!;
const fmtDate = (d: string) => new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
const fmtTime = (d: string) => new Date(d).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const apptTone = { Confirmed: "ok", Pending: "wait", Completed: "default", Cancelled: "default" } as const;
const docTone = { Received: "default", "In review": "wait", "Ready for signing": "info", Notarized: "ok" } as const;
const docStatuses = ["Received", "In review", "Ready for signing", "Notarized"] as const;

export default function PortalLive() {
  const { session, profile, ready, profileError, retry } = useSession();
  if (!ready) return <div className="container-pf py-24 text-center text-cream-muted">Loading…</div>;
  if (!session) return <SignIn />;
  if (!profile && profileError) return (
    <div className="container-pf grid min-h-[60vh] place-items-center py-14">
      <Card className="w-full max-w-md p-8 text-center">
        <h1 className="text-2xl font-bold">We couldn't load your account.</h1>
        <p className="mt-2 text-sm text-cream-muted">Please try again in a moment. If it keeps happening, message the office.</p>
        <p className="mt-3 text-xs text-cream-dim">{profileError}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="pop" onClick={retry}>Try again</Button>
          <Button variant="glass" onClick={() => sb.auth.signOut()}><LogOut />Sign out</Button>
        </div>
      </Card>
    </div>
  );
  if (!profile) return <div className="container-pf py-24 text-center text-cream-muted">Setting up your account…</div>;
  return profile.role === "staff" ? <StaffDashboard profile={profile} /> : <ClientDashboard profile={profile} />;
}

// Google sign-in shows only once the Google provider is set up in Supabase (VITE_GOOGLE_SIGNIN=on).
const googleOn = import.meta.env.VITE_GOOGLE_SIGNIN === "on";

function GoogleMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.1 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z" /></svg>;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const err = authLinkError();
    if (err) { toast.error("That sign-in link didn't work", { description: err.replace(/\+/g, " ") + ". Please ask for a new link." }); history.replaceState(null, "", location.pathname + "#portal"); }
  }, []);
  const google = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectTo() } });
    if (error) toast.error("Google sign-in isn't available yet", { description: "Use the email link for now." });
  };
  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    const { error } = await sb.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo() } });
    setBusy(false);
    if (error) toast.error("Couldn't send the link", { description: error.message }); else setSent(true);
  };
  return (
    <section className="relative isolate">
      <Seal className="pointer-events-none absolute -left-24 top-20 -z-10 w-80 opacity-40" spin />
      <div className="container-pf grid min-h-[70vh] place-items-center py-14">
        <Card className="w-full max-w-md p-8">
          <div className="eyebrow">Client portal</div>
          <h1 className="mt-2 text-3xl font-bold">Your appointments, papers and messages in one place.</h1>
          {!sent ? (
            <form className="mt-6 space-y-4" onSubmit={sendLink}>
              {googleOn && (<>
              <Button type="button" variant="glass" size="lg" className="w-full bg-white" onClick={google}><GoogleMark />Continue with Google</Button>
              <div className="flex items-center gap-3 text-xs text-cream-dim"><span className="h-px flex-1 bg-navy/10" />or<span className="h-px flex-1 bg-navy/10" /></div>
              </>)}
              <div><Label htmlFor="l-email">Email</Label><Input id="l-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" /></div>
              <Button type="submit" variant="pop" size="lg" className="w-full" disabled={busy}><Mail />{busy ? "Sending…" : "Email me a sign-in link"}</Button>
              <p className="text-center text-xs text-cream-dim">No password needed. Use the email you booked with to see your appointments.</p>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-cream-muted">We sent a sign-in link to <span className="font-medium text-cream">{email}</span>. Open it on this device to continue. Check your spam folder if it doesn't arrive in a minute.</p>
              <Button variant="ghost" className="w-full" onClick={() => setSent(false)}>Use a different email</Button>
            </div>
          )}
        </Card>
      </div>
    </section>
  );
}

function Header({ title, eyebrow }: { title: string; eyebrow: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><div className="eyebrow">{eyebrow}</div><h1 className="mt-2 text-4xl font-bold sm:text-5xl">{title}</h1></div>
      <Button variant="ghost" onClick={() => sb.auth.signOut().then(() => go("home"))}><LogOut />Sign out</Button>
    </div>
  );
}

function useAppointments(staff: boolean) {
  const [rows, setRows] = useState<LiveAppt[] | null>(null);
  const load = useCallback(async () => {
    const q = sb.from("appointments").select("*").order("day", { ascending: !staff }).order("slot");
    const { data, error } = await (staff ? q.gte("day", ymd(new Date(Date.now() - 30 * 864e5))) : q);
    if (error) toast.error("Couldn't load appointments"); setRows((data as LiveAppt[]) ?? []);
  }, [staff]);
  useEffect(() => { load(); }, [load]);
  return { rows, reload: load };
}

type BookingFile = { id: string; appointment_ref: string; kind: "review" | "notarized"; name: string; path: string; file_type: string | null; size_bytes: number | null; created_at: string };

function useBookingFiles() {
  const [rows, setRows] = useState<BookingFile[]>([]);
  const load = useCallback(async () => {
    const { data } = await sb.from("booking_files").select("*").order("created_at", { ascending: false }).limit(500);
    setRows((data as BookingFile[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  return { rows, reload: load };
}

async function openBookingFile(path: string, download?: string) {
  const w = download ? null : window.open("", "_blank");
  const { data, error } = await sb.storage.from("booking-files").createSignedUrl(path, 300, download ? { download } : undefined);
  if (error || !data) { w?.close(); toast.error("Couldn't open the file"); return; }
  if (w) w.location.href = data.signedUrl; else location.href = data.signedUrl;
}

function useDrafts() {
  const [rows, setRows] = useState<Draft[]>([]);
  const load = useCallback(async () => {
    const { data } = await sb.from("drafts").select("*").order("updated_at", { ascending: false }).limit(300);
    setRows((data as Draft[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  return { rows, reload: load };
}

function ClientDrafts() {
  const { rows } = useDrafts();
  const [open, setOpen] = useState<Draft | null>(null);
  if (!rows.length) return null;
  return (
    <Card className="mb-6 p-5">
      <div className="eyebrow">Drafts for your review</div>
      <ul className="mt-3 grid gap-2">{rows.map((d) => (
        <li key={d.id} className="flex items-center justify-between gap-3 rounded-2xl bg-navy/[0.04] px-4 py-3">
          <span className="min-w-0 text-sm"><span className="block truncate font-medium">{templateById(d.template).name}</span><span className="text-xs text-cream-dim">Updated {fmtTime(d.updated_at)}</span></span>
          <Button size="sm" variant="pop" onClick={() => setOpen(d)}>Read draft</Button>
        </li>
      ))}</ul>
      {open && <DraftViewer draft={open} onClose={() => setOpen(null)} />}
    </Card>
  );
}

function useDocuments() {
  const [rows, setRows] = useState<LiveDoc[] | null>(null);
  const load = useCallback(async () => {
    const { data } = await sb.from("documents").select("*").order("created_at", { ascending: false });
    setRows((data as LiveDoc[]) ?? []);
  }, []);
  useEffect(() => { load(); }, [load]);
  return { rows, reload: load };
}

async function download(doc: LiveDoc) {
  const { data, error } = await sb.storage.from("documents").createSignedUrl(doc.path, 120);
  if (error || !data) return toast.error("Couldn't open the file");
  window.open(data.signedUrl, "_blank", "noopener");
}

/* ---------------- Client ---------------- */

function ClientDashboard({ profile }: { profile: Profile }) {
  const { rows: appts, reload } = useAppointments(false);
  const docs = useDocuments();
  const today = ymd(new Date());
  const next = appts?.filter((a) => a.day >= today && (a.status === "Confirmed" || a.status === "Pending")).sort((a, b) => a.day.localeCompare(b.day))[0];
  const cancel = async (a: LiveAppt) => {
    const { error } = await sb.rpc("cancel_booking", { p_ref: a.ref });
    if (error) toast.error("Couldn't cancel", { description: error.message }); else { toast.success("Booking cancelled", { description: a.paid ? "Your refund reaches your GCash or card within 7 business days." : undefined }); reload(); }
  };
  return (
    <div className="container-pf pt-10 sm:pt-14">
      <Header eyebrow="Client portal" title={`Hi, ${(profile.full_name || profile.email.split("@")[0]).split(" ")[0]}.`} />
      {next && (
        <Card className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy/[0.08] text-center leading-none">
              <span className="text-[11px] uppercase text-cream-muted">{new Date(next.day + "T00:00:00").toLocaleDateString("en-PH", { month: "short" })}</span>
              <span className="font-display text-2xl font-bold">{new Date(next.day + "T00:00:00").getDate()}</span>
            </div>
            <div><div className="eyebrow">Next appointment</div><div className="text-lg font-semibold">{next.service_name}</div><div className="text-sm text-cream-muted tnum">{next.slot} · {next.mode} · Ref {next.ref}</div></div>
          </div>
          <Badge tone={apptTone[next.status]}>{next.status}</Badge>
        </Card>
      )}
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
          {appts === null ? <p className="text-cream-muted">Loading…</p> : appts.length === 0 ? (
            <EmptyPlate label="no bookings yet" title="Nothing booked yet" text={`Bookings made with ${profile.email} show up here.`}>
              <Button variant="pop" onClick={() => go("book")}>Book an appointment</Button>
            </EmptyPlate>
          ) : (
            <div className="grid gap-3">
              {appts.map((a) => (
                <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div><div className="font-semibold">{a.service_name}</div><div className="text-sm text-cream-muted tnum">{fmtDate(a.day)}, {a.slot} · {a.mode} · {a.ref}</div></div>
                  <div className="flex items-center gap-2">
                    <Badge tone={apptTone[a.status]}>{a.status}</Badge>
                    {(a.status === "Pending" || a.status === "Confirmed") && a.day > today && <Button variant="ghost" size="sm" onClick={() => cancel(a)}>Cancel</Button>}
                  </div>
                </Card>
              ))}
              <p className="text-sm text-cream-dim">To reschedule, cancel at least 24 hours before and book a new time, or message us.</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="messages" className="mt-6"><Conversation clientId={profile.id} me={profile.id} title="Pirma Facie office" /></TabsContent>
        <TabsContent value="documents" className="mt-6"><ClientDrafts /><ClientDocs profile={profile} rows={docs.rows} reload={docs.reload} /></TabsContent>
        <TabsContent value="payments" className="mt-6">
          {(appts ?? []).filter((a) => !a.paid && a.amount > 0 && !a.pay_ref && !a.pay_receipt && a.status !== "Cancelled").map((a) => (
            <Card key={a.id} className="mb-4 p-5">
              <div className="mb-4 text-sm text-cream-muted">{a.service_name} on {fmtDate(a.day)} · <span className="font-mono">{a.ref}</span></div>
              <QrPay bookingRef={a.ref} email={profile.email} amount={a.amount} onSent={reload} payFirst={payFirstNames.includes(a.service_name)} />
            </Card>
          ))}
          <Payments rows={appts ?? []} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ReceiptButton({ path }: { path: string }) {
  const open = async () => {
    const w = window.open("", "_blank");
    const { data, error } = await sb.storage.from("receipts").createSignedUrl(path, 300);
    if (error || !data) { w?.close(); toast.error("Couldn't open the receipt"); return; }
    if (w) w.location.href = data.signedUrl; else location.href = data.signedUrl;
  };
  return <Button size="sm" variant="outline" onClick={open}><Receipt />View receipt</Button>;
}

function Payments({ rows, staff }: { rows: LiveAppt[]; staff?: boolean }) {
  if (!rows.length) return <p className="text-cream-muted">No payments yet.</p>;
  return (
    <div className="glass overflow-x-auto rounded-glass">
      <table className="w-full min-w-[560px] text-left text-[15px]">
        <thead className="text-cream-muted"><tr className="border-b border-navy/10"><th className="px-5 py-4 font-medium">Date</th>{staff && <th className="px-5 py-4 font-medium">Client</th>}<th className="px-5 py-4 font-medium">For</th><th className="px-5 py-4 font-medium">Status</th><th className="px-5 py-4 text-right font-medium">Amount</th></tr></thead>
        <tbody className="tnum">{rows.map((a) => (
          <tr key={a.id} className="border-b border-navy/[0.06] last:border-0">
            <td className="px-5 py-4 text-cream-muted">{fmtDate(a.day)}</td>{staff && <td className="px-5 py-4">{a.client_name}</td>}
            <td className="px-5 py-4">{a.service_name}<div className="font-mono text-xs text-cream-dim">{a.ref}</div></td>
            <td className="px-5 py-4">{a.paid ? <Badge tone="ok">Paid</Badge> : a.pay_receipt ? (staff ? <ReceiptButton path={a.pay_receipt} /> : <Badge tone="info">Receipt sent</Badge>) : a.pay_ref ? <Badge tone="info">Ref {a.pay_ref}</Badge> : a.amount ? <Badge tone="wait">{staff ? "Unpaid" : "Due"}</Badge> : <Badge tone="wait">Awaiting quote</Badge>}</td>
            <td className="px-5 py-4 text-right font-semibold">{a.amount ? peso(a.amount) : "Quote"}</td>
          </tr>))}</tbody>
      </table>
    </div>
  );
}

/** The office's own copies of notarized documents, grouped by month for the monthly compliance report. */
function NotarialRecords({ files, appts }: { files: BookingFile[]; appts: LiveAppt[] }) {
  const copies = files.filter((f) => f.kind === "notarized");
  if (!copies.length) return <EmptyPlate label="no records yet" title="No notarized copies yet" text="Open a confirmed or past booking under Appointments and tap Upload notarized copy. It's saved here, by month, for your records." />;
  const byRef = new Map(appts.map((a) => [a.ref, a]));
  const months = new Map<string, BookingFile[]>();
  for (const f of copies) { const k = f.created_at.slice(0, 7); months.set(k, [...(months.get(k) ?? []), f]); }
  return (
    <div className="grid gap-5">
      <p className="text-sm text-cream-muted">Only you can see these. Grouped by the month they were uploaded.</p>
      {[...months.entries()].map(([m, list]) => (
        <Card key={m} className="p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-xl font-bold">{new Date(m + "-01T00:00:00").toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</h3>
            <span className="text-sm text-cream-dim tnum">{list.length} file{list.length > 1 ? "s" : ""}</span>
          </div>
          <ul className="mt-3 grid gap-2">{list.map((f) => { const a = byRef.get(f.appointment_ref); return (
            <li key={f.id} className="flex items-center justify-between gap-3 rounded-2xl bg-navy/[0.04] px-4 py-3">
              <div className="min-w-0">
                <div className="flex min-w-0 items-center gap-2 text-sm font-medium"><FileText className="size-4 shrink-0 text-gold" /><span className="truncate">{f.name}</span></div>
                <div className="mt-0.5 text-xs text-cream-dim tnum">{f.appointment_ref}{a ? ` · ${a.client_name} · ${fmtDate(a.day)}` : ""} · uploaded {fmtDate(f.created_at.slice(0, 10))}</div>
              </div>
              <Button size="sm" variant="outline" onClick={() => openBookingFile(f.path, f.name)}><Download />Save</Button>
            </li>); })}</ul>
        </Card>
      ))}
    </div>
  );
}

function ClientDocs({ profile, rows, reload }: { profile: Profile; rows: LiveDoc[] | null; reload: () => void }) {
  const [busy, setBusy] = useState(false);
  const upload = async (files: FileList | null) => {
    if (!files?.length) return; setBusy(true);
    for (const f of Array.from(files)) {
      if (f.size > 20 * 1024 * 1024) { toast.error(`${f.name} is over 20 MB`); continue; }
      const path = `${profile.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]+/g, "_")}`;
      const up = await sb.storage.from("documents").upload(path, f, { contentType: f.type || undefined });
      if (up.error) { toast.error(`Couldn't upload ${f.name}`); continue; }
      await sb.from("documents").insert({ owner_id: profile.id, name: f.name.replace(/\.[^.]+$/, ""), path, file_type: (f.name.split(".").pop() || "").toUpperCase(), size_bytes: f.size });
    }
    setBusy(false); reload(); toast.success("Uploaded", { description: "We'll review your files before your appointment." });
  };
  return (
    <div className="grid gap-4">
      <label className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-glass border border-dashed border-navy/20 px-4 py-8 text-center text-sm text-cream-muted hover:border-navy/40", busy && "pointer-events-none opacity-60")}>
        <Upload className="size-5" />{busy ? "Uploading…" : "Upload drafts, IDs or photos (PDF, JPG, PNG, Word, up to 20 MB each)"}
        <input type="file" multiple accept=".pdf,image/*,.doc,.docx" className="sr-only" onChange={(e) => upload(e.target.files)} />
      </label>
      <DocList rows={rows} />
    </div>
  );
}

function DocList({ rows, staff, onStatus }: { rows: LiveDoc[] | null; staff?: boolean; onStatus?: (d: LiveDoc, s: LiveDoc["status"]) => void }) {
  const [q, setQ] = useState("");
  if (rows === null) return <p className="text-cream-muted">Loading…</p>;
  const list = rows.filter((d) => d.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="relative"><Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-cream-dim" />
        <label htmlFor="doc-q" className="sr-only">Search documents</label><Input id="doc-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search documents" className="pl-10" /></div>
      {list.length === 0 ? <EmptyPlate label="empty folder" title="No documents yet" text="Uploaded files appear here with their status." /> : (
        <ul className="glass divide-y divide-navy/[0.07] rounded-glass">
          {list.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy/[0.07] font-mono text-[10px]">{d.file_type || "FILE"}</span>
              <div className="min-w-0 flex-1"><div className="truncate font-medium">{d.name}</div><div className="text-xs text-cream-muted tnum">{fmtTime(d.updated_at)}{d.size_bytes ? ` · ${d.size_bytes > 1e6 ? (d.size_bytes / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(d.size_bytes / 1e3)) + " KB"}` : ""}</div></div>
              {staff && onStatus ? (
                <Select aria-label={"Status of " + d.name} value={d.status} onChange={(e) => onStatus(d, e.target.value as LiveDoc["status"])} className="h-10 w-auto min-w-[170px] text-sm">
                  {docStatuses.map((s) => <option key={s}>{s}</option>)}
                </Select>
              ) : <Badge tone={docTone[d.status]}>{d.status}</Badge>}
              <Button variant="ghost" size="icon" aria-label={"Open " + d.name} onClick={() => download(d)}><Download /></Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ---------------- Messages (shared) ---------------- */

function Conversation({ clientId, me, title }: { clientId: string; me: string; title: string }) {
  const [msgs, setMsgs] = useState<LiveMsg[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    sb.from("messages").select("*").eq("client_id", clientId).order("created_at").then(({ data }) => { if (alive) setMsgs((data as LiveMsg[]) ?? []); });
    const ch = sb.channel("msgs-" + clientId)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `client_id=eq.${clientId}` },
        (p) => setMsgs((m) => (m.some((x) => x.id === (p.new as LiveMsg).id) ? m : [...m, p.new as LiveMsg])))
      .subscribe();
    return () => { alive = false; sb.removeChannel(ch); };
  }, [clientId]);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
    const unread = msgs.filter((m) => m.sender_id !== me && !m.read_at).map((m) => m.id);
    if (unread.length) sb.from("messages").update({ read_at: new Date().toISOString() }).in("id", unread).then(() => {});
  }, [msgs, me]);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); const body = text.trim(); if (!body) return;
    setText("");
    const { data, error } = await sb.from("messages").insert({ client_id: clientId, sender_id: me, body }).select().single();
    if (error) { toast.error("Message not sent", { description: "Check your connection and try again." }); setText(body); return; }
    setMsgs((m) => (m.some((x) => x.id === (data as LiveMsg).id) ? m : [...m, data as LiveMsg]));
  };
  return (
    <Card className="flex h-[520px] flex-col p-0">
      <div className="flex items-center gap-3 border-b border-navy/10 px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-navy/[0.08] font-display font-bold">{title.slice(0, 2).toUpperCase()}</span>
        <div><div className="font-semibold">{title}</div><div className="text-xs text-cream-muted">Messages are private between you and the office</div></div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
        {msgs.length === 0 && <p className="py-10 text-center text-sm text-cream-muted">No messages yet. Say hello, or ask about your documents.</p>}
        {msgs.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: "easeOut" }} className={cn("flex flex-col", m.sender_id === me ? "items-end" : "items-start")}>
            <div className={cn("max-w-[80%] whitespace-pre-wrap rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed", m.sender_id === me ? "rounded-br-md bg-navy text-paper" : "rounded-bl-md bg-navy/[0.08]")}>{m.body}</div>
            <span className="mt-1 text-[11px] text-cream-dim">{fmtTime(m.created_at)}{m.sender_id === me && m.read_at ? " · Seen" : ""}</span>
          </motion.div>
        ))}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-navy/10 p-3">
        <label htmlFor={"chat-" + clientId} className="sr-only">Message</label>
        <Input id={"chat-" + clientId} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message…" className="h-11 rounded-full" maxLength={4000} />
        <Button type="submit" variant="pop" size="icon" aria-label="Send" className="size-11 shrink-0"><Send /></Button>
      </form>
    </Card>
  );
}

/* ---------------- Staff ---------------- */

function dayLabel(day: string) {
  const today = ymd(new Date()); const tomorrow = ymd(new Date(Date.now() + 864e5));
  const d = new Date(day + "T00:00:00").toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" });
  return day === today ? `Today · ${d}` : day === tomorrow ? `Tomorrow · ${d}` : d;
}

/** The one thing the office needs to do next on a booking, shown on its collapsed row. */
function nextStep(a: LiveAppt, pagesToCheck: number): { label: string; tone: "default" | "ok" | "wait" | "info" } {
  if (a.status === "Completed") return { label: "Done", tone: "default" };
  if (a.status === "Confirmed") return a.paid || !a.amount ? { label: "Confirmed", tone: "ok" } : { label: "Confirmed · unpaid", tone: "wait" };
  if (!a.paid && (a.pay_receipt || a.pay_ref)) return { label: "Check payment", tone: "info" };
  if (payFirstNames.includes(a.service_name) && !a.paid) return { label: "Awaiting payment", tone: "wait" };
  if (pagesToCheck) return { label: "Check pages", tone: "info" };
  return { label: "To confirm", tone: "wait" };
}

function StaffDashboard({ profile }: { profile: Profile }) {
  const { rows: appts, reload } = useAppointments(true);
  const docs = useDocuments();
  const bfiles = useBookingFiles();
  const drafts = useDrafts();
  const [editing, setEditing] = useState<{ appt: LiveAppt; draft: Draft | null } | null>(null);
  const [view, setView] = useState<"upcoming" | "past">("upcoming");
  const [openId, setOpenId] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const setStatus = async (a: LiveAppt, status: LiveAppt["status"]) => {
    const { error } = await sb.from("appointments").update({ status }).eq("id", a.id);
    if (error) { toast.error("Couldn't update"); return; }
    let note: string | undefined;
    // The client's pages are only for checking the document before the visit: delete them once confirmed.
    const review = bfiles.rows.filter((f) => f.appointment_ref === a.ref && f.kind === "review");
    if (status === "Confirmed" && review.length) {
      const rm = await sb.storage.from("booking-files").remove(review.map((f) => f.path));
      if (!rm.error) { await sb.from("booking_files").delete().eq("appointment_ref", a.ref).eq("kind", "review"); note = "The uploaded pages were deleted."; }
      else note = "The uploaded pages couldn't be deleted. Please try again.";
    }
    toast.success(`${a.ref} marked ${status.toLowerCase()}`, { description: note }); reload(); bfiles.reload();
  };
  const uploadNotarized = async (a: LiveAppt, list: FileList | null) => {
    if (!list?.length) return; setUploading(a.ref);
    let ok = 0;
    for (const f of Array.from(list)) {
      if (f.size > 20 * 1024 * 1024) { toast.error(`${f.name} is over 20 MB`); continue; }
      const path = `${a.ref}/notarized/${Date.now()}-${f.name.replace(/[^\w.\-]+/g, "_").slice(-80)}`;
      const up = await sb.storage.from("booking-files").upload(path, f, { contentType: f.type || undefined });
      if (up.error) { toast.error(`Couldn't upload ${f.name}`); continue; }
      const ins = await sb.from("booking_files").insert({ appointment_ref: a.ref, kind: "notarized", name: f.name, path, file_type: (f.name.split(".").pop() || "").toUpperCase(), size_bytes: f.size });
      if (ins.error) toast.error(`Couldn't save ${f.name}`); else ok++;
    }
    setUploading(null); bfiles.reload();
    if (ok) toast.success("Saved to your notarial records", { description: "Only you can see it. Find it under Records." });
  };
  const markPaid = async (a: LiveAppt) => {
    const { error } = await sb.from("appointments").update({ paid: true }).eq("id", a.id);
    if (error) toast.error("Couldn't update"); else { toast.success(`${a.ref} marked paid`); reload(); }
  };
  const setDoc = async (d: LiveDoc, status: LiveDoc["status"]) => {
    const { error } = await sb.from("documents").update({ status, updated_at: new Date().toISOString() }).eq("id", d.id);
    if (error) toast.error("Couldn't update"); else docs.reload();
  };
  const today = ymd(new Date());
  const upcoming = (appts ?? []).filter((a) => a.day >= today && a.status !== "Cancelled").sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot));
  const past = (appts ?? []).filter((a) => a.day < today && a.status !== "Cancelled").sort((a, b) => (b.day + b.slot).localeCompare(a.day + a.slot));
  const shown = view === "upcoming" ? upcoming : past;
  return (
    <div className="container-pf pt-10 sm:pt-14">
      <Header eyebrow="Office" title="Today at Pirma Facie" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Today", upcoming.filter((a) => a.day === today).length],
          ["Pending", upcoming.filter((a) => a.status === "Pending").length],
          ["This week", upcoming.filter((a) => new Date(a.day) <= new Date(Date.now() + 7 * 864e5)).length],
          ["Docs to review", (docs.rows ?? []).filter((d) => d.status === "Received").length],
        ].map(([l, n]) => <Card key={l} className="p-4"><div className="font-display text-3xl font-bold tnum">{n}</div><div className="text-sm text-cream-muted">{l}</div></Card>)}
      </div>
      <Tabs defaultValue="inbox" className="mt-8">
        <div className="-mx-1 overflow-x-auto px-1 pb-1">
          <TabsList>
            <TabsTrigger value="inbox"><Inbox />Inbox</TabsTrigger>
            <TabsTrigger value="appointments"><CalendarDays />Appointments</TabsTrigger>
            <TabsTrigger value="documents"><FileText />Documents</TabsTrigger>
            <TabsTrigger value="payments"><Receipt />Payments</TabsTrigger>
            <TabsTrigger value="records"><Stamp />Records</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="inbox" className="mt-6"><StaffInbox me={profile.id} /></TabsContent>
        <TabsContent value="records" className="mt-6"><NotarialRecords files={bfiles.rows} appts={appts ?? []} /></TabsContent>
        <TabsContent value="appointments" className="mt-6">
          <div className="mb-4 flex gap-2" role="radiogroup" aria-label="Which appointments">
            {([["upcoming", `Upcoming (${upcoming.length})`], ["past", "Past 30 days"]] as const).map(([v, t]) => (
              <button key={v} type="button" role="radio" aria-checked={view === v} onClick={() => setView(v)}
                className={cn("h-10 rounded-full border px-4 text-sm font-medium transition-colors duration-150", view === v ? "border-cream bg-navy text-paper" : "border-navy/15 hover:bg-navy/[0.06]")}>{t}</button>
            ))}
          </div>
          {shown.length === 0 ? (view === "upcoming" ? <EmptyPlate label="calendar clear" title="No upcoming appointments" text="New bookings appear here as soon as clients make them." /> : <p className="text-cream-muted">No appointments in the past 30 days.</p>) : (
            <div className="grid gap-3">
              {shown.map((a, i) => {
                const files = bfiles.rows.filter((f) => f.appointment_ref === a.ref);
                const review = files.filter((f) => f.kind === "review");
                const notarized = files.filter((f) => f.kind === "notarized");
                const apptDrafts = drafts.rows.filter((d) => d.appointment_ref === a.ref);
                const open = openId === a.id;
                const next = nextStep(a, review.length);
                const newDay = i === 0 || shown[i - 1].day !== a.day;
                return (
                <div key={a.id} className="grid gap-3">
                {newDay && <h3 className={cn("eyebrow", i > 0 && "mt-3")}>{dayLabel(a.day)}</h3>}
                <Card className="overflow-hidden p-0">
                  <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : a.id)} className="flex w-full items-center gap-4 px-4 py-4 text-left transition-colors duration-150 hover:bg-navy/[0.03] sm:px-5">
                    <div className="w-[52px] shrink-0">
                      <div className="font-display text-lg font-bold leading-tight tnum">{a.slot.replace(/ (AM|PM)$/, "")}</div>
                      <div className="text-xs text-cream-dim">{a.slot.match(/(AM|PM)$/)?.[0]}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold leading-snug">{a.service_name}</div>
                      <div className="truncate text-sm text-cream-muted">{a.client_name}</div>
                      <Badge tone={next.tone} className="mt-1.5 sm:hidden">{next.label}</Badge>
                    </div>
                    <Badge tone={next.tone} className="hidden shrink-0 sm:inline-flex">{next.label}</Badge>
                    <ChevronDown className={cn("size-5 shrink-0 text-cream-dim transition-transform duration-200", open && "rotate-180")} />
                  </button>
                  {open && (
                <div className="grid gap-3 border-t border-navy/10 p-4 sm:grid-cols-[1fr_auto] sm:items-start sm:p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2"><Badge tone={apptTone[a.status]}>{a.status}</Badge>{a.paid && <Badge tone="ok">Paid</Badge>}{!a.paid && a.pay_receipt && <Badge tone="info">Receipt sent</Badge>}{!a.paid && a.pay_ref && <Badge tone="info">GCash ref {a.pay_ref}</Badge>}<Badge>{a.mode}</Badge></div>
                    <div className="mt-2 text-sm text-cream-muted tnum">{fmtDate(a.day)}, {a.slot} · {a.ref}{a.copies > 1 ? ` · ${a.copies} documents` : ""} · {a.amount ? peso(a.amount) : "quote needed"}</div>
                    <div className="mt-1 break-words text-sm">{a.client_name} · <span className="select-all">{a.client_email}</span> · <span className="select-all tnum">{a.client_phone}</span></div>
                    {a.purpose && <div className="mt-1 text-sm">{a.purpose.startsWith("Document:") ? a.purpose : `For: ${a.purpose}`}</div>}
                    {review.length > 0 && (
                      <div className="mt-3 rounded-2xl bg-navy/[0.04] p-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-cream-dim">Pages to check ({review.length}) · deleted when you confirm</div>
                        <ul className="mt-2 grid gap-1.5">{review.map((f) => (
                          <li key={f.id}><button type="button" onClick={() => openBookingFile(f.path)} className="flex min-w-0 items-center gap-2 text-left text-sm font-medium text-burgundy underline-offset-4 hover:underline"><FileText className="size-4 shrink-0 text-gold" /><span className="truncate">{f.name}</span></button></li>
                        ))}</ul>
                      </div>
                    )}
                    {a.status === "Pending" && review.length === 0 && ["Notarization", "Deed of absolute sale"].includes(a.service_name) && <div className="mt-2 text-sm text-cream-dim">No pages uploaded.</div>}
                    {apptDrafts.length > 0 && (
                      <div className="mt-3 rounded-2xl bg-navy/[0.04] p-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-cream-dim">Affidavit drafts · tap to open</div>
                        <ul className="mt-2 grid gap-1.5">{apptDrafts.map((d) => (
                          <li key={d.id}><button type="button" onClick={() => setEditing({ appt: a, draft: d })} className="flex min-w-0 items-center gap-2 text-left text-sm font-medium text-burgundy underline-offset-4 hover:underline"><FilePen className="size-4 shrink-0 text-gold" /><span className="truncate">{templateById(d.template).name}</span>{d.shared ? <Badge tone="ok">Shared</Badge> : <Badge tone="wait">Not shared yet</Badge>}</button></li>
                        ))}
                        <li><button type="button" onClick={() => setEditing({ appt: a, draft: null })} className="text-sm text-cream-muted underline-offset-4 hover:underline">+ Start another draft</button></li>
                        </ul>
                      </div>
                    )}
                    {notarized.length > 0 && (
                      <div className="mt-3 rounded-2xl bg-emerald-600/[0.07] p-3">
                        <div className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Notarized copy in your records</div>
                        <ul className="mt-2 grid gap-1.5">{notarized.map((f) => (
                          <li key={f.id}><button type="button" onClick={() => openBookingFile(f.path)} className="flex min-w-0 items-center gap-2 text-left text-sm font-medium text-burgundy underline-offset-4 hover:underline"><FileText className="size-4 shrink-0 text-gold" /><span className="truncate">{f.name}</span></button></li>
                        ))}</ul>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:max-w-[260px] sm:justify-end">
                    {a.status === "Pending" && (payFirstNames.includes(a.service_name) && !a.paid
                      ? <Button size="sm" variant="pop" disabled title="This service is paid in advance">Confirm after payment</Button>
                      : <Button size="sm" variant="pop" onClick={() => setStatus(a, "Confirmed")}>Confirm</Button>)}
                    {a.status === "Confirmed" && <Button size="sm" variant="outline" onClick={() => setStatus(a, "Completed")}>Done</Button>}
                    {!a.paid && a.pay_receipt && <ReceiptButton path={a.pay_receipt} />}
                    {!a.paid && a.amount > 0 && <Button size="sm" variant="outline" onClick={() => markPaid(a)}>Mark paid</Button>}
                    {a.status !== "Pending" && (
                      <label className={cn("inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-navy/15 px-4 text-sm font-medium transition-colors duration-150 hover:bg-navy/[0.06]", uploading === a.ref && "pointer-events-none opacity-60")}>
                        <Upload className="size-4" />{uploading === a.ref ? "Uploading…" : notarized.length ? "Add another copy" : "Upload notarized copy"}
                        <input type="file" multiple accept=".pdf,image/*" className="sr-only" onChange={(e) => { uploadNotarized(a, e.target.files); e.target.value = ""; }} />
                      </label>
                    )}
                    {a.service_name === "Drafting and notarization" && (apptDrafts.length
                      ? <Button size="sm" variant="pop" onClick={() => setEditing({ appt: a, draft: apptDrafts[0] })}><FilePen />Open {apptDrafts[0].shared ? "draft" : "client's details"}</Button>
                      : <Button size="sm" variant="outline" onClick={() => setEditing({ appt: a, draft: null })}><FilePen />Draft affidavit</Button>)}
                    {view === "upcoming" && <Button size="sm" variant="ghost" onClick={() => setStatus(a, "Cancelled")}>Cancel</Button>}
                  </div>
                </div>
                  )}
                </Card>
                </div>
                );
              })}
            </div>
          )}
        </TabsContent>
        <TabsContent value="documents" className="mt-6 grid gap-4"><DocList rows={docs.rows} staff onStatus={setDoc} /></TabsContent>
        <TabsContent value="payments" className="mt-6"><Payments rows={appts ?? []} staff /></TabsContent>
      </Tabs>
      {editing && <AffidavitEditor key={editing.draft?.id ?? editing.appt.ref} appt={editing.appt} paid={editing.appt.paid} existing={editing.draft} onClose={() => setEditing(null)} onSaved={drafts.reload} />}
    </div>
  );
}

function StaffInbox({ me }: { me: string }) {
  const [clients, setClients] = useState<Profile[]>([]);
  const [msgs, setMsgs] = useState<LiveMsg[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const load = useCallback(async () => {
    const [{ data: m }, { data: p }] = await Promise.all([
      sb.from("messages").select("*").order("created_at", { ascending: false }).limit(500),
      sb.from("profiles").select("*").eq("role", "client"),
    ]);
    setMsgs((m as LiveMsg[]) ?? []); setClients((p as Profile[]) ?? []);
  }, []);
  useEffect(() => {
    load();
    const ch = sb.channel("staff-inbox").on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, (p) => {
      const m = p.new as LiveMsg; setMsgs((x) => [m, ...x]);
      if (m.sender_id !== me) toast("New message", { description: m.body.slice(0, 80) });
    }).subscribe();
    return () => { sb.removeChannel(ch); };
  }, [load, me]);
  const threads = useMemo(() => {
    const by = new Map<string, LiveMsg[]>();
    for (const m of msgs) by.set(m.client_id, [...(by.get(m.client_id) ?? []), m]);
    return [...by.entries()].map(([id, list]) => ({ id, last: list[0], unread: list.filter((m) => m.sender_id !== me && !m.read_at).length, who: clients.find((c) => c.id === id) }));
  }, [msgs, clients, me]);
  const others = clients.filter((c) => !threads.some((t) => t.id === c.id));
  const activeWho = clients.find((c) => c.id === active);
  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <Card className="max-h-[520px] overflow-y-auto p-2">
        {threads.length === 0 && <p className="p-4 text-sm text-cream-muted">No conversations yet. Messages from clients land here.</p>}
        {threads.map((t) => (
          <button key={t.id} onClick={() => setActive(t.id)} className={cn("flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-colors duration-150", active === t.id ? "bg-navy/[0.08]" : "hover:bg-navy/[0.04]")}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy/[0.08] text-sm font-semibold">{(t.who?.full_name || t.who?.email || "?").slice(0, 1).toUpperCase()}</span>
            <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><span className="truncate font-medium">{t.who?.full_name || t.who?.email || "Client"}</span>{t.unread > 0 && <Badge tone="info">{t.unread}</Badge>}</span>
              <span className="block truncate text-sm text-cream-muted">{t.last.sender_id === me ? "You: " : ""}{t.last.body}</span></span>
          </button>
        ))}
        {others.length > 0 && (
          <div className="mt-2 border-t border-navy/10 p-3">
            <Label htmlFor="new-chat">Message another client</Label>
            <Select id="new-chat" value="" onChange={(e) => setActive(e.target.value)}><option value="">Choose a client</option>{others.map((c) => <option key={c.id} value={c.id}>{c.full_name || c.email}</option>)}</Select>
          </div>
        )}
      </Card>
      {active ? <Conversation key={active} clientId={active} me={me} title={activeWho?.full_name || activeWho?.email || "Client"} />
        : <EmptyPlate label="inbox" title="Pick a conversation" text="Choose a client on the left to read and reply." />}
    </div>
  );
}
