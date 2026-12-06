import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Drawer } from "vaul";
import NumberFlow from "@number-flow/react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, CreditCard, FileText, Landmark, Smartphone, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { payFirstNames, payFirstServices, lengthLabel, priceLabel, refundPolicy, services, slotsFor, type Appt } from "@/lib/data";
import { go } from "@/lib/router";
import { cn, load, peso, save } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { QrPay } from "@/components/qr-pay";
import { defaults as tplDefaults, templateById, templates } from "@/lib/affidavits";

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const steps = ["Service", "Date and time", "Your details", "Payment"] as const;
type Pay = "gcash" | "card" | "desk";
const ease = [0.22, 1, 0.36, 1] as const;
const docTypes = ["Affidavit (e.g. of loss, of support)", "Joint affidavit", "Special power of attorney (SPA)", "General power of attorney", "Deed of sale (vehicle or personal property)", "Deed of donation", "Contract or agreement (lease, employment, loan)", "Waiver or quitclaim", "Undertaking or acknowledgment", "Sworn statement or certification", "Other"];
type DocEntry = { type: string; other: string; inPh: "" | "yes" | "no"; copies: number; files: File[] };
const newDoc = (): DocEntry => ({ type: "", other: "", inPh: "", copies: 1, files: [] });
const docName = (d: DocEntry) => (d.type === "Other" ? d.other.trim() : d.type.replace(/ \(.*\)$/, ""));

export default function Book({ param }: { param?: string }) {
  const [step, setStep] = useState(param && services.some((s) => s.id === param) ? 1 : 0);
  const [dir, setDir] = useState(1);
  const [serviceId, setServiceId] = useState(param && services.some((s) => s.id === param) ? param : "notarize");
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [docs, setDocs] = useState<DocEntry[]>([newDoc()]);
  const setDoc = (i: number, patch: Partial<DocEntry>) => setDocs((all) => all.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  const [files, setFiles] = useState<File[]>([]);
  const [pay, setPay] = useState<Pay>("gcash");
  const [done, setDone] = useState<Appt | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", idType: "PhilSys ID", purpose: "", notes: "", agree: false });

  const [tplId, setTplId] = useState<string>("");
  const [tplValues, setTplValues] = useState<Record<string, string>>({});
  const [signersInPh, setSignersInPh] = useState<"yes" | "no" | null>(null);
  const [mode, setMode] = useState<"In person" | "Online">("In person");
  const [agreeRefund, setAgreeRefund] = useState(false);

  const service = services.find((s) => s.id === serviceId)!;
  const perDoc = service.unit === "per type of document";
  const copies = perDoc ? docs.length : 1;
  const quote = service.price === null;
  const total = quote ? 0 : (service.price ?? 0) * (perDoc ? copies : 1);
  const payFirst = payFirstServices.includes(service.id);
  const payMethod: Pay = quote ? "desk" : supabase && (pay === "card" || payFirst) ? "gcash" : pay;
  const asksSigners = ["notarize", "draft", "deed"].includes(service.id);
  const needsUpload = ["notarize", "deed"].includes(service.id);
  const docsOk = !perDoc || docs.every((d) => d.type && (d.type !== "Other" || d.other.trim().length > 1) && d.inPh && (!needsUpload || d.files.length > 0));
  const docOk = docsOk && (perDoc || !asksSigners || signersInPh !== null) && (perDoc || !needsUpload || files.length > 0);
  // Every file to send, labelled with its document when the client filled in per-document cards.
  const allFiles: { f: File; name: string }[] = perDoc ? docs.flatMap((d, i) => d.files.map((f) => ({ f, name: docs.length > 1 ? `Doc ${i + 1} (${docName(d) || "document"}) - ${f.name}` : f.name }))) : files.map((f) => ({ f, name: f.name }));
  const docLabel = perDoc ? docs.map((d, i) => `${docs.length > 1 ? `(${i + 1}) ` : ""}${docName(d)}, ${d.copies} cop${d.copies > 1 ? "ies" : "y"}, ${d.inPh === "yes" ? "all signatories in PH" : "a signatory is abroad"}`).join("; ") : "";
  const signersLabel = !perDoc && asksSigners && signersInPh ? (signersInPh === "yes" ? "Signatories: all in the Philippines" : "Signatories: some are abroad") : "";
  const purposeFull = [docLabel ? `Document: ${docLabel}` : "", signersLabel, form.purpose.trim()].filter(Boolean).join(" · ");
  const canNext = [true, !!(date && time), !!(form.name && /\S+@\S+\.\S+/.test(form.email) && form.phone && form.agree && docOk), true][step];

  const move = (d: number) => { setDir(d); setStep((s) => Math.max(0, Math.min(3, s + d))); };
  const [saving, setSaving] = useState(false);
  const confirm = async () => {
    const day = ymd(date!);
    const when = `${service.name} on ${date!.toLocaleDateString("en-PH", { weekday: "long", month: "short", day: "numeric" })} at ${time}`;
    if (supabase) {
      setSaving(true);
      const { data, error } = await supabase.rpc("create_booking", {
        p_email: form.email, p_name: form.name, p_phone: form.phone, p_service_id: service.id, p_day: day, p_slot: time,
        p_mode: mode, p_copies: copies, p_pay_method: payMethod, p_id_type: form.idType, p_purpose: purposeFull || null, p_notes: form.notes || null,
      });
      setSaving(false);
      if (error || !data?.[0]) { toast.error("Booking not saved", { description: error?.message.replace(/^.*?: /, "") ?? "Please try again." }); return; }
      const r = data[0] as { ref: string; amount: number; status: Appt["status"] };
      if (service.id === "draft" && tplId) {
        const vals = { ...tplValues, name: tplValues.name?.trim() || form.name };
        const dr = await supabase.rpc("submit_booking_draft", { p_ref: r.ref, p_email: form.email, p_template: tplId, p_values: vals });
        if (dr.error) toast.error("Your affidavit details weren't saved", { description: "Your booking is saved. Please send the details in Messages or Viber." });
      }
      if (allFiles.length) {
        setSaving(true);
        let failed = 0;
        for (const { f, name } of allFiles) {
          const path = `${r.ref}/review/${Date.now()}-${f.name.replace(/[^\w.\-]+/g, "_").slice(-80)}`;
          const up = await supabase.storage.from("booking-files").upload(path, f, { contentType: f.type || undefined });
          const at = up.error ? up : await supabase.rpc("attach_booking_file", { p_ref: r.ref, p_email: form.email, p_path: path, p_name: name, p_type: (f.name.split(".").pop() || "").toUpperCase(), p_size: f.size });
          if (at.error) failed++;
        }
        setSaving(false);
        if (failed) toast.error(`${failed} file${failed > 1 ? "s" : ""} didn't upload`, { description: "Your booking is saved. Please send the pages through the client portal or Viber." });
      }
      setDone({ id: r.ref, service: service.name, date: day, time: time!, status: r.status, paid: false, amount: r.amount, method: payMethod === "gcash" && r.amount > 0 ? "qr" : undefined });
      toast.success("Booking received", { description: when });
      return;
    }
    const appt: Appt = { id: "PF-" + Math.floor(2500 + Math.random() * 400), service: service.name, date: day, time: time!, status: payMethod === "desk" ? "Pending" : "Confirmed", paid: payMethod !== "desk", amount: total, method: payMethod === "gcash" ? "GCash" : payMethod === "card" ? "Card" : undefined };
    save("appts", [appt, ...load<Appt[]>("appts", [])]);
    setDone(appt);
    toast.success("Booking confirmed", { description: when });
  };

  if (done) return <Confirmation appt={done} email={form.email} files={allFiles.length} bring={service.bring} />;

  const summary = <Summary service={service.name} length={lengthLabel(service)} date={date} time={time} copies={perDoc ? copies : undefined} total={total} quote={quote} mode={service.modes ? mode : undefined} pay={step === 3 ? payMethod : undefined} />;

  return (
    <div className="container-pf pt-10 sm:pt-14">
      <div className="eyebrow">Book an appointment</div>
      <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{["Choose a service", "Pick a date and time", "Tell us about you", "Pay and confirm"][step]}</h1>

      {/* Progress */}
      <ol className="mt-6 flex gap-2" aria-label="Booking steps">
        {steps.map((s, i) => (
          <li key={s} className="flex-1">
            <div className="h-1 overflow-hidden rounded-full bg-navy/10"><motion.div className="h-full bg-navy" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.25, ease }} /></div>
            <span className={cn("mt-2 hidden text-xs sm:block", i <= step ? "text-cream" : "text-cream-dim")} aria-current={i === step ? "step" : undefined}>{i + 1}. {s}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} initial={{ opacity: 0, x: dir * 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: dir * -24 }} transition={{ duration: 0.2, ease }}>
              {step === 0 && (
                <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Service">
                  {services.map((s) => (
                    <button key={s.id} role="radio" aria-checked={serviceId === s.id} onClick={() => setServiceId(s.id)}
                      className={cn("glass rounded-glass p-5 text-left transition-[background-color,border-color] duration-150", serviceId === s.id ? "border-cream/60 bg-navy/[0.1]" : "hover:bg-navy/[0.06]")}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-display text-lg font-bold">{s.name}</div>
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", serviceId === s.id ? "border-cream bg-navy text-paper" : "border-navy/30")}>{serviceId === s.id && <Check className="size-3.5" />}</span>
                      </div>
                      <div className="mt-1 text-sm text-cream-muted tnum">{lengthLabel(s)} · {priceLabel(s)}{s.unit && s.price !== null ? ` ${s.unit}` : ""}</div>
                      <p className="mt-3 text-sm text-cream-muted">{s.blurb}</p>
                    </button>
                  ))}
                </div>
              )}
              {step === 1 && <DateTime date={date} time={time} setDate={(d) => { setDate(d); setTime(null); }} setTime={setTime} />}
              {step === 2 && (
                <Card className="grid gap-5 sm:grid-cols-2">
                  <div><Label htmlFor="b-name">Full name, as on your ID</Label><Input id="b-name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Juan dela Cruz" /></div>
                  <div><Label htmlFor="b-email">Email</Label><Input id="b-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" /></div>
                  <div><Label htmlFor="b-phone">Mobile number</Label><Input id="b-phone" type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0917 123 4567" /></div>
                  <div><Label htmlFor="b-id">ID you will bring</Label>
                    <Select id="b-id" value={form.idType} onChange={(e) => setForm({ ...form, idType: e.target.value })}>
                      {["PhilSys ID", "Passport", "Driver's license", "UMID", "PRC ID", "Postal ID", "Other government ID"].map((x) => <option key={x}>{x}</option>)}
                    </Select></div>
                  {perDoc && (
                    <div className="grid gap-3 sm:col-span-2">
                      <Label>Your documents <span className="text-burgundy">*</span></Label>
                      <p className="-mt-2 text-sm text-cream-dim">Add one entry for each type of document. {peso(service.price ?? 0)} per type of document.</p>
                      {docs.map((d, i) => (
                        <div key={i} className="grid gap-4 rounded-2xl bg-navy/[0.04] p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="text-sm font-semibold">Document {i + 1}</div>
                            {docs.length > 1 && <button type="button" onClick={() => setDocs((all) => all.filter((_, j) => j !== i))} className="text-sm text-cream-muted underline-offset-4 hover:underline">Remove</button>}
                          </div>
                          <div>
                            <Label htmlFor={`dt-${i}`}>Type of document</Label>
                            <Select id={`dt-${i}`} value={d.type} onChange={(e) => setDoc(i, { type: e.target.value })}>
                              <option value="" disabled>Choose the type of document</option>
                              {docTypes.map((x) => <option key={x} value={x}>{x}</option>)}
                            </Select>
                            {d.type === "Other" && <Input className="mt-3" aria-label="Other type of document" value={d.other} onChange={(e) => setDoc(i, { other: e.target.value })} placeholder="What document is it?" />}
                          </div>
                          <div>
                            <Label htmlFor={`ph-${i}`}>Are all the people signing it here in the Philippines?</Label>
                            <Select id={`ph-${i}`} value={d.inPh} onChange={(e) => setDoc(i, { inPh: e.target.value as DocEntry["inPh"] })}>
                              <option value="" disabled>Choose an answer</option>
                              <option value="yes">Yes, all are in the Philippines</option>
                              <option value="no">No, someone is abroad</option>
                            </Select>
                            {d.inPh === "no" && <p className="mt-3 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-900">Every signatory has to appear in person before the notary. We'll contact you before your visit about the options for anyone abroad. Please list their names and where they are in the notes below.</p>}
                          </div>
                          <div>
                            <Label>Number of copies you need</Label>
                            <div className="flex items-center gap-3">
                              <Button variant="glass" size="icon" aria-label="Fewer copies" onClick={() => setDoc(i, { copies: Math.max(1, d.copies - 1) })}>−</Button>
                              <NumberFlow value={d.copies} className="w-8 text-center font-display text-2xl font-bold tnum" />
                              <Button variant="glass" size="icon" aria-label="More copies" onClick={() => setDoc(i, { copies: Math.min(50, d.copies + 1) })}>+</Button>
                            </div>
                            <p className="mt-2 text-sm text-cream-muted">Bring {d.copies + 2} copies: the {d.copies} you need, plus 2 extra copies for the notary.</p>
                          </div>
                          <FilePicker id={`df-${i}`} files={d.files} onChange={(f) => setDoc(i, { files: f })} required={needsUpload}
                            label={needsUpload ? <>Upload this document <span className="text-burgundy">*</span></> : <>Upload this document <span className="font-normal text-cream-dim">(optional)</span></>}
                            hint={needsUpload ? "A clear photo or PDF of every page, including the page for the notary. We only use it to check that the document is complete, and we delete it once your booking is confirmed." : undefined} />
                        </div>
                      ))}
                      {docs.length < 20 && <Button type="button" variant="outline" className="justify-self-start" onClick={() => setDocs((all) => [...all, newDoc()])}>+ Add another type of document</Button>}
                    </div>
                  )}
                  {asksSigners && !perDoc && (
                    <div className="sm:col-span-2">
                      <Label>Are all the people signing the document here in the Philippines? <span className="text-burgundy">*</span></Label>
                      <Select aria-label="Are all the people signing here in the Philippines?" value={signersInPh ?? ""} onChange={(e) => setSignersInPh((e.target.value || null) as "yes" | "no" | null)}>
                        <option value="" disabled>Choose an answer</option>
                        <option value="yes">Yes, all are in the Philippines</option>
                        <option value="no">No, someone is abroad</option>
                      </Select>
                      {signersInPh === "no" && <p className="mt-3 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-900">Every signatory has to appear in person before the notary. We'll contact you before your visit to talk about the options for anyone who is abroad. Please list their names and where they are in the notes below.</p>}
                    </div>
                  )}
                  {service.id === "draft" && supabase && (
                    <div className="sm:col-span-2">
                      <Label htmlFor="b-tpl">Is it one of these affidavits?</Label>
                      <p className="-mt-1 mb-2 text-sm text-cream-dim">If it is, answer a few questions so we can prepare the draft before you arrive.</p>
                      <Select id="b-tpl" value={tplId} onChange={(e) => { const id = e.target.value; setTplId(id); if (id) setTplValues((v) => ({ ...tplDefaults(templateById(id)), name: form.name, idtype: form.idType, ...v })); }}>
                        <option value="">No, it's a different document</option>
                        {templates.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                      </Select>
                      {tplId && (
                        <div className="mt-4 grid gap-4 rounded-2xl bg-navy/[0.04] p-4 sm:grid-cols-2">
                          <p className="text-sm text-cream-muted sm:col-span-2">Fill in what you can. Leave anything you're unsure of blank and we'll ask you. We'll check the draft and show it to you before you sign.</p>
                          {templateById(tplId).fields.map((f, i, all) => (
                            <div key={f.key} className={f.long || f.key.startsWith("address") || f.key === "item" || f.key === "purpose" ? "sm:col-span-2" : ""}>
                              {f.group && f.group !== all[i - 1]?.group && <div className="eyebrow mb-3 mt-2 border-t border-navy/10 pt-4">{f.group}</div>}
                              <Label htmlFor={`bt-${f.key}`}>{f.label}</Label>
                              {f.options ? (
                                <Select id={`bt-${f.key}`} value={tplValues[f.key] ?? f.options[0]} onChange={(e) => setTplValues({ ...tplValues, [f.key]: e.target.value })}>{f.options.map((o) => <option key={o}>{o}</option>)}</Select>
                              ) : f.long ? (
                                <Textarea id={`bt-${f.key}`} value={tplValues[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => setTplValues({ ...tplValues, [f.key]: e.target.value })} className="min-h-[90px]" />
                              ) : (
                                <Input id={`bt-${f.key}`} value={tplValues[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => setTplValues({ ...tplValues, [f.key]: e.target.value })} />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {service.modes && (
                    <div className="sm:col-span-2">
                      <Label>How would you like to meet?</Label>
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Meeting type">
                        {service.modes.map((m) => (
                          <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)}
                            className={cn("h-11 rounded-full border px-5 text-[15px] font-medium transition-colors duration-150", mode === m ? "border-cream bg-navy text-paper" : "border-navy/15 hover:bg-navy/[0.06]")}>
                            {m === "Online" ? "Online, video call" : "In person, Pasig City"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="sm:col-span-2"><Label htmlFor="b-purpose">What is the document for? <span className="font-normal text-cream-dim">(optional)</span></Label><Input id="b-purpose" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="e.g. Bank requirement, LTO transfer, visa application" /></div>
                  {!perDoc && (
                    <div className="sm:col-span-2">
                      <FilePicker id="b-files" files={files} onChange={setFiles} required={needsUpload}
                        label={needsUpload ? <>Upload your document <span className="text-burgundy">*</span></> : "Upload your documents (optional)"}
                        hint={needsUpload ? "A clear photo or PDF of every page, including the page for the notary. We only use it to check that the document is complete, and we delete it once your booking is confirmed." : undefined} />
                    </div>
                  )}
                  <div className="sm:col-span-2"><Label htmlFor="b-notes">Anything we should know?</Label><Textarea id="b-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional" className="min-h-[90px]" /></div>
                  <label className="flex items-start gap-3 text-sm text-cream-muted sm:col-span-2">
                    <input type="checkbox" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} className="mt-0.5 size-4 accent-[#6b1f2e]" />
                    I understand that I must appear in person with my original valid ID and a photocopy of it, and the document must be unsigned until then.
                  </label>
                </Card>
              )}
              {step === 3 && (
                <div className="grid gap-3">
                  {([
                    supabase
                      ? { id: "gcash", Icon: Smartphone, t: "GCash or InstaPay QR", d: "After booking, scan our QR with GCash or your bank app, then upload a screenshot of your receipt." }
                      : { id: "gcash", Icon: Smartphone, t: "GCash", d: "You'll approve the payment in your GCash app." },
                    { id: "card", Icon: CreditCard, t: "Debit or credit card", d: "Visa or Mastercard, through a secure checkout page." },
                    { id: "desk", Icon: Landmark, t: quote ? "Pay after your quote" : "Pay at the office", d: quote ? "We send the price for your deed before the visit. Pay by GCash, card or cash." : "Cash, GCash or card on the day. Your slot is held for 24 hours." },
                  ] as const).filter((o) => (quote ? o.id === "desk" : !(supabase && (o.id === "card" || (payFirst && o.id === "desk"))))).map(({ id, Icon, t, d }) => (
                    <button key={id} role="radio" aria-checked={payMethod === id} onClick={() => setPay(id as Pay)}
                      className={cn("glass flex items-center gap-4 rounded-glass p-5 text-left transition-[background-color,border-color] duration-150", payMethod === id ? "border-cream/60 bg-navy/[0.1]" : "hover:bg-navy/[0.06]")}>
                      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-navy/[0.08]"><Icon className="size-5" /></span>
                      <span className="flex-1"><span className="block font-semibold">{t}</span><span className="block text-sm text-cream-muted">{d}</span></span>
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", payMethod === id ? "border-cream bg-navy text-paper" : "border-navy/30")}>{payMethod === id && <Check className="size-3.5" />}</span>
                    </button>
                  ))}
                  <div className="glass rounded-glass p-5">
                    <div className="eyebrow">Rescheduling and refunds</div>
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-cream-muted">{refundPolicy.map((r) => <li key={r}>{r}</li>)}</ul>
                    <label className="mt-4 flex items-start gap-3 text-sm">
                      <input type="checkbox" checked={agreeRefund} onChange={(e) => setAgreeRefund(e.target.checked)} className="mt-0.5 size-4 accent-[#6b1f2e]" />
                      I have read the rescheduling and refund policy.
                    </label>
                  </div>
                  <p className="text-sm text-cream-dim">{supabase ? (payFirst ? "This service is paid in advance by GCash or InstaPay. We confirm your booking once your payment is checked." : "Card payments are coming soon. GCash, InstaPay and cash are accepted.") : "Preview only: no payment is taken. Live GCash and card payments switch on once a payment provider is connected."}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="ghost" onClick={() => move(-1)} disabled={step === 0}><ArrowLeft />Back</Button>
            <div className="flex items-center gap-2">
              <div className="lg:hidden"><MobileSummary>{summary}</MobileSummary></div>
              {step < 3
                ? <Button variant="pop" size="lg" disabled={!canNext} onClick={() => move(1)}>Continue <ArrowRight /></Button>
                : <Button variant="pop" size="lg" disabled={!agreeRefund || saving} onClick={confirm}>{saving ? "Saving…" : quote ? "Request appointment" : payMethod === "desk" ? "Reserve slot" : supabase ? "Book and pay by QR" : `Pay ${peso(total)}`}</Button>}
            </div>
          </div>
          {step === 2 && !canNext && <p className="mt-2 text-right text-sm text-cream-dim">{!docOk ? (needsUpload && (perDoc ? docs.some((d) => !d.files.length) : !files.length) ? (perDoc ? "Upload each document, answer the questions above, and tick the box to continue." : "Upload your document, answer the questions above, and tick the box to continue.") : "Answer the document questions, fill in your details, and tick the box to continue.") : "Fill in your name, email and mobile number, and tick the box to continue."}</p>}
        </div>
        <aside className="sticky top-24 hidden lg:block">{summary}</aside>
      </div>
    </div>
  );
}

function Summary({ service, length, date, time, copies, total, quote, mode, pay }: { service: string; length: string; date: Date | null; time: string | null; copies?: number; total: number; quote?: boolean; mode?: string; pay?: Pay }) {
  return (
    <Card className="p-5">
      <div className="eyebrow">Your booking</div>
      <dl className="mt-4 space-y-3 text-[15px]">
        <div className="flex justify-between gap-4"><dt className="text-cream-muted">Service</dt><dd className="text-right font-medium">{service}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-cream-muted">Length</dt><dd className="tnum">{length}</dd></div>
        {mode && <div className="flex justify-between gap-4"><dt className="text-cream-muted">Where</dt><dd>{mode === "Online" ? "Online, video call" : "In person, Pasig City"}</dd></div>}
        <div className="flex justify-between gap-4"><dt className="text-cream-muted">When</dt><dd className="text-right tnum">{date ? `${date.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}${time ? `, ${time}` : ""}` : "Not chosen yet"}</dd></div>
        {copies !== undefined && <div className="flex justify-between gap-4"><dt className="text-cream-muted">Types of document</dt><dd className="tnum">{copies}</dd></div>}
        {pay && <div className="flex justify-between gap-4"><dt className="text-cream-muted">Payment</dt><dd>{{ gcash: "GCash", card: "Card", desk: quote ? "After your quote" : "At the office" }[pay]}</dd></div>}
      </dl>
      <div className="mt-5 flex items-baseline justify-between border-t border-navy/10 pt-4">
        <span className="text-cream-muted">Total</span>
        {quote ? <span className="font-display text-xl font-bold">Quote to follow</span> : <NumberFlow value={total} prefix="₱" locales="en-PH" className="font-display text-3xl font-bold tnum" />}
      </div>
    </Card>
  );
}

// Vaul bottom sheet on phones so the summary is one tap away.
function MobileSummary({ children }: { children: React.ReactNode }) {
  return (
    <Drawer.Root>
      <Drawer.Trigger asChild><Button variant="glass" size="icon" aria-label="Show booking summary"><CalendarDays /></Button></Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] border-t border-navy/15 bg-paper px-4 pt-3 outline-none" style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom, 0px))" }}>
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-navy/25" />
          <Drawer.Title className="sr-only">Booking summary</Drawer.Title>
          {children}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function DateTime({ date, time, setDate, setTime }: { date: Date | null; time: string | null; setDate: (d: Date) => void; setTime: (t: string) => void }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const days = useMemo(() => {
    const first = (month.getDay() + 6) % 7; // Monday first
    const n = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const max = new Date(today); max.setDate(max.getDate() + 60);
  const [taken, setTaken] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!supabase) return;
    const from = ymd(today), to = ymd(new Date(today.getTime() + 62 * 864e5));
    supabase.rpc("booked_slots", { p_from: from, p_to: to }).then(({ data }) =>
      setTaken(new Set(((data as { day: string; slot: string }[]) ?? []).map((r) => r.day + " " + r.slot))));
  }, [today]);
  const open = (d: Date) => slotsFor(d).filter((t) => !taken.has(ymd(d) + " " + t));
  const slots = date ? open(date) : [];
  const isPrev = month <= new Date(today.getFullYear(), today.getMonth(), 1);
  return (
    <div className="grid gap-4 md:grid-cols-[1.1fr_.9fr]">
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <div className="font-display text-xl font-bold">{month.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</div>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Previous month" disabled={isPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight /></Button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-cream-dim">{["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <div key={d} className="py-1">{d}</div>)}</div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (!d) return <div key={i} />;
            const disabled = d <= today || d > max || open(d).length === 0;
            const sel = date?.toDateString() === d.toDateString();
            return (
              <button key={i} disabled={disabled} onClick={() => setDate(d)} aria-pressed={sel} aria-label={d.toDateString()}
                className={cn("relative aspect-square rounded-2xl text-[15px] tnum transition-colors duration-150", disabled ? "text-cream-dim/50" : "hover:bg-navy/10", sel && "bg-navy font-semibold text-paper hover:bg-navy")}>
                {d.getDate()}
                {!disabled && !sel && <span className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-gold" />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-cream-dim">Dots mark days with open slots. Saturdays by appointment. Closed on Sundays and the day before, of and after holidays.</p>
      </Card>
      <Card className="p-5">
        <div className="eyebrow">{date ? date.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" }) : "Times"}</div>
        {!date ? <p className="mt-4 text-cream-muted">Choose a day to see open times.</p> : (
          <div className="mt-4 grid grid-cols-2 gap-2">
            {slots.map((t) => (
              <button key={t} onClick={() => setTime(t)} aria-pressed={time === t}
                className={cn("h-11 rounded-full border text-[15px] font-medium tnum transition-colors duration-150", time === t ? "border-cream bg-navy text-paper" : "border-navy/15 hover:bg-navy/[0.08]")}>{t}</button>
            ))}
          </div>
        )}
        {date && <div className="mt-4"><Badge>{slots.length} open</Badge></div>}
      </Card>
    </div>
  );
}

function Confirmation({ appt, email, files, bring }: { appt: Appt; email: string; files: number; bring: string[] }) {
  const [refSent, setRefSent] = useState(false);
  const qr = appt.method === "qr" && appt.amount > 0 && !appt.paid;
  return (
    <div className="container-pf max-w-2xl pt-14 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-600/10 text-emerald-700"><Check className="size-9" strokeWidth={2.5} /></motion.div>
      <h1 className="mt-6 text-4xl font-bold sm:text-5xl">You're booked.</h1>
      <p className="mt-3 text-lg text-cream-muted">{appt.service} on {new Date(appt.date).toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" })} at {appt.time}.</p>
      <Card className="mt-8 text-left">
        <dl className="grid gap-3 text-[15px] sm:grid-cols-2">
          <div><dt className="eyebrow">Reference</dt><dd className="mt-1 font-mono">{appt.id}</dd></div>
          <div><dt className="eyebrow">Payment</dt><dd className="mt-1">{appt.paid ? `${peso(appt.amount)} paid by ${appt.method}` : qr ? (refSent ? `${peso(appt.amount)} · receipt sent, awaiting check` : `${peso(appt.amount)} · pay by QR below`) : appt.amount ? `${peso(appt.amount)} due at the office` : "We'll send your quote before the visit"}</dd></div>
          <div className="sm:col-span-2"><dt className="eyebrow">Bring</dt><dd className="mt-1 text-cream-muted">{bring.join(". ")}.{files ? ` We have your ${files} uploaded file${files > 1 ? "s" : ""}.` : ""}</dd></div>
        </dl>
      </Card>
      {qr && <Card className="mt-4"><QrPay bookingRef={appt.id} email={email} amount={appt.amount} onSent={() => setRefSent(true)} payFirst={payFirstNames.includes(appt.service)} /></Card>}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="pop" size="lg" onClick={() => go("portal")}>Go to client portal</Button>
        <Button variant="outline" size="lg" onClick={() => go("home")}>Back to home</Button>
      </div>
    </div>
  );
}

/** Photo/PDF picker with a removable file list (20 MB per file). */
function FilePicker({ id, files, onChange, label, hint, required }: { id: string; files: File[]; onChange: (f: File[]) => void; label: import("react").ReactNode; hint?: string; required?: boolean }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      {hint && <p className="-mt-1 mb-2 text-sm text-cream-dim">{hint}</p>}
      <label htmlFor={id} className="flex cursor-pointer flex-col items-center gap-2 rounded-xl2 border border-dashed border-navy/20 bg-paper/40 px-4 py-6 text-center text-sm text-cream-muted transition-colors duration-150 hover:border-navy/40 hover:bg-navy/[0.03]">
        <Upload className="size-5" /> {required ? "Tap to add photos or a PDF of all the pages." : "Drop PDFs or photos here, or tap to choose. We review them before you arrive."}
        <input id={id} type="file" multiple accept=".pdf,image/*,.doc,.docx" className="sr-only" onChange={(e) => { const add = Array.from(e.target.files ?? []); const big = add.filter((f) => f.size > 20 * 1024 * 1024); if (big.length) toast.error("Some files are over 20 MB", { description: big.map((f) => f.name).join(", ") }); onChange([...files, ...add.filter((f) => f.size <= 20 * 1024 * 1024)]); e.target.value = ""; }} />
      </label>
      {files.length > 0 && (
        <ul className="mt-3 space-y-2">{files.map((f, i) => (
          <li key={i} className="flex items-center justify-between gap-3 rounded-xl2 bg-navy/[0.05] px-3 py-2 text-sm">
            <span className="flex min-w-0 items-center gap-2"><FileText className="size-4 shrink-0 text-gold" /><span className="truncate">{f.name}</span></span>
            <button type="button" aria-label={"Remove " + f.name} onClick={() => onChange(files.filter((_, j) => j !== i))} className="text-cream-muted hover:text-cream"><X className="size-4" /></button>
          </li>))}</ul>
      )}
    </div>
  );
}
