import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { Printer, Save, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/field";
import { defaults, templateById, templates, tokens, visibleParas, type Template } from "@/lib/affidavits";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export type Draft = { id: string; appointment_ref: string | null; client_email: string; template: string; values: Record<string, string>; shared: boolean; created_at: string; updated_at: string };

const blank = "______________";

function Fill({ text, v, t, print }: { text: string; v: Record<string, string>; t: Template; print?: boolean }) {
  return (
    <>
      {tokens(text).map((x, i) => {
        if (typeof x === "string") return <span key={i}>{x}</span>;
        const val = v[x.key]?.trim();
        if (val) return <span key={i}>{val}</span>;
        const label = t.fields.find((f) => f.key === x.key)?.label ?? x.key;
        return print ? <span key={i}>{blank}</span> : <mark key={i} className="rounded bg-amber-200/70 px-1 text-[0.92em] text-amber-950">[{label}]</mark>;
      })}
    </>
  );
}

/** The affidavit as it prints: caption, title, body, signature block and a blank jurat. */
export function AffidavitDoc({ t, v, idType, draft, print }: { t: Template; v: Record<string, string>; idType?: string; draft?: boolean; print?: boolean }) {
  const paras = visibleParas(t, v);
  const signers = t.joint ? [v.name, v.name2] : [v.name];
  return (
    <div className={cn("affidavit relative mx-auto bg-white font-serif text-[15px] leading-[1.75] text-black", !print && "max-w-[720px] rounded-2xl p-8 shadow-sm ring-1 ring-navy/10 sm:p-12")}>
      {draft && <div aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden"><span className="-rotate-[30deg] select-none text-[110px] font-bold tracking-[0.2em] text-black/[0.06]">DRAFT</span></div>}
      <div className="grid w-fit grid-cols-[auto_auto_auto] gap-x-3">
        <span>REPUBLIC OF THE PHILIPPINES</span><span>)</span><span />
        <span>CITY OF PASIG</span><span>)</span><span>S.S.</span>
        <span /><span>)</span><span />
      </div>
      <h2 className="my-8 text-center font-serif text-[17px] font-bold tracking-wide">{t.title}</h2>
      <p className="indent-12 text-justify"><Fill text={t.intro} v={v} t={t} print={print} /></p>
      <ol className="mt-4 list-decimal space-y-3 pl-12 text-justify">
        {paras.map((p, i) => <li key={i} className="pl-2"><Fill text={p} v={v} t={t} print={print} /></li>)}
      </ol>
      <p className="mt-6 indent-12 text-justify">IN WITNESS WHEREOF, {t.joint ? "we have hereunto set our hands" : "I have hereunto set my hand"} this {"____"} day of {"______________"} 20{"__"} in Pasig City, Philippines.</p>
      <div className={cn("mt-14 grid gap-10", t.joint ? "grid-cols-2" : "justify-end")}>
        {signers.map((n, i) => (
          <div key={i} className="min-w-[240px] text-center">
            <div className="border-t border-black pt-1 font-bold uppercase">{n?.trim() || (print ? "" : <mark className="rounded bg-amber-200/70 px-1 font-normal normal-case text-amber-950">[{i ? "Second affiant" : "Affiant"}]</mark>)}</div>
            <div>Affiant</div>
          </div>
        ))}
      </div>
      <p className="mt-12 indent-12 text-justify">
        SUBSCRIBED AND SWORN to before me this ____ day of ______________ 20__ in Pasig City, Philippines,{" "}
        {t.joint
          ? "affiants exhibiting to me their competent evidence of identity indicated below their names."
          : <>affiant exhibiting to me {v.his || "his/her"} {idType || "______________"} No. ______________, issued on ______________ at ______________ / valid until ______________.</>}
      </p>
      {t.joint && (
        <div className="mt-4 grid grid-cols-2 gap-10 text-[13px]">
          {[v.name, v.name2].map((n, i) => <div key={i}>{n?.trim() || `Affiant ${i + 1}`}: ID ______________ No. ______________</div>)}
        </div>
      )}
      <div className="mt-14 flex justify-end"><div className="min-w-[240px] border-t border-black pt-1 text-center">NOTARY PUBLIC</div></div>
      <div className="mt-8 text-[13px] leading-6">Doc. No. ____;<br />Page No. ____;<br />Book No. ____;<br />Series of 20__.</div>
    </div>
  );
}

/** Renders the document into <body> for the browser's print / Save as PDF; hidden on screen. */
export function PrintCopy(props: Parameters<typeof AffidavitDoc>[0]) {
  return createPortal(<div className="print-only"><AffidavitDoc {...props} print /></div>, document.body);
}

/** Staff editor: pick a template, fill in, preview, save, share with the client, print. */
export function AffidavitEditor({ appt, existing, onClose, onSaved, paid = true }: {
  appt: { ref: string; client_email: string; client_name: string; id_type?: string | null };
  existing?: Draft | null; onClose: () => void; onSaved: () => void; paid?: boolean;
}) {
  const [tid, setTid] = useState(existing?.template ?? templates[0].id);
  const t = templateById(tid);
  const [values, setValues] = useState<Record<string, string>>(() => existing?.values ?? { ...defaults(t), name: appt.client_name });
  const [id, setId] = useState<string | null>(existing?.id ?? null);
  const [shared, setShared] = useState(existing?.shared ?? false);
  const [tab, setTab] = useState<"form" | "preview">("form");
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  const pick = (next: string) => { setTid(next); setValues((v) => ({ ...defaults(templateById(next)), ...v })); };
  const missing = useMemo(() => t.fields.filter((f) => !f.optional && !values[f.key]?.trim()).length, [t, values]);

  const save = async (share?: boolean) => {
    if (!supabase) return;
    setBusy(true);
    const row = { appointment_ref: appt.ref, client_email: appt.client_email.toLowerCase(), template: tid, values, shared: share ? true : shared, updated_at: new Date().toISOString() };
    const res = id ? await supabase.from("drafts").update(row).eq("id", id).select("id").single() : await supabase.from("drafts").insert(row).select("id").single();
    setBusy(false);
    if (res.error) { toast.error("Couldn't save the draft", { description: res.error.message }); return; }
    setId((res.data as { id: string }).id); if (share) setShared(true); onSaved();
    toast.success(share ? "Draft shared with the client" : "Draft saved", { description: share ? `${appt.client_name} can read it in their client portal after signing in with ${appt.client_email}.` : undefined });
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label="Affidavit draft">
      <div className="flex items-center gap-3 border-b border-navy/10 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="eyebrow">{appt.ref} · {appt.client_name}</div>
          <Select aria-label="Template" value={tid} onChange={(e) => pick(e.target.value)} className="mt-1 max-w-md">
            {templates.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </Select>
        </div>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}><X /></Button>
      </div>
      <div className="flex gap-2 border-b border-navy/10 px-4 py-2 lg:hidden">
        {(["form", "preview"] as const).map((x) => (
          <button key={x} type="button" onClick={() => setTab(x)} className={cn("h-9 rounded-full px-4 text-sm font-medium", tab === x ? "bg-navy text-paper" : "text-cream-muted")}>{x === "form" ? "Fill in" : "Preview"}</button>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[400px_1fr]">
        <div className={cn("min-h-0 overflow-y-auto border-navy/10 p-4 sm:p-6 lg:block lg:border-r", tab !== "form" && "hidden")}>
          <div className="grid gap-4">
            {t.fields.map((f) => (
              <div key={f.key}>
                <Label htmlFor={`af-${f.key}`}>{f.label}</Label>
                {f.options ? (
                  <Select id={`af-${f.key}`} value={values[f.key] ?? f.options[0]} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>{f.options.map((o) => <option key={o}>{o}</option>)}</Select>
                ) : f.long ? (
                  <Textarea id={`af-${f.key}`} value={values[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} className="min-h-[90px]" />
                ) : (
                  <Input id={`af-${f.key}`} value={values[f.key] ?? ""} placeholder={f.placeholder} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className={cn("min-h-0 overflow-y-auto bg-navy/[0.03] p-3 sm:p-8 lg:block", tab !== "preview" && "hidden")}>
          <AffidavitDoc t={t} v={values} idType={appt.id_type ?? undefined} draft />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-navy/10 px-4 py-3 sm:px-6">
        <span className="mr-auto text-sm text-cream-dim">{missing ? `${missing} field${missing > 1 ? "s" : ""} still blank` : "All fields filled"}{shared ? " · shared with client" : ""}</span>
        <Button variant="outline" onClick={() => window.print()}><Printer />Print / PDF</Button>
        <Button variant="outline" disabled={busy} onClick={() => save()}><Save />Save</Button>
        <Button variant="pop" disabled={busy || !paid} title={paid ? undefined : "Mark the booking paid first"} onClick={() => save(true)}><Send />{!paid ? "Share after payment" : shared ? "Update for client" : "Share with client"}</Button>
      </div>
      <PrintCopy t={t} v={values} idType={appt.id_type ?? undefined} />
    </div>
  );
}

/** Client: read a draft the office shared, with a DRAFT watermark. */
export function DraftViewer({ draft, onClose }: { draft: Draft; onClose: () => void }) {
  const t = templateById(draft.template);
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label={t.name}>
      <div className="flex items-center gap-3 border-b border-navy/10 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1"><div className="eyebrow">Draft for your review</div><div className="truncate font-semibold">{t.name}</div></div>
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer />Print</Button>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}><X /></Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-navy/[0.03] p-3 sm:p-8">
        <p className="mx-auto mb-4 max-w-[720px] rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-900">Please check that every name, date and detail is correct. If anything needs changing, tell us in Messages. This draft is not valid until signed before the notary.</p>
        <AffidavitDoc t={t} v={draft.values} draft />
      </div>
      <PrintCopy t={t} v={draft.values} draft />
    </div>
  );
}
