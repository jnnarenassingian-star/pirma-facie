import { useState } from "react";
import { toast } from "sonner";
import { Check, Download } from "lucide-react";
import qr from "@/assets/gcash-qr.jpg";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { peso } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

/** Office GCash / InstaPay QR, with a box for the client's reference number. */
export function QrPay({ bookingRef, email, amount, sentRef, onSent }: { bookingRef: string; email: string; amount: number; sentRef?: string | null; onSent?: (r: string) => void }) {
  const [payRef, setPayRef] = useState("");
  const [sent, setSent] = useState<string | null>(sentRef ?? null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) { setSent(payRef.trim()); return; }
    setBusy(true);
    const { error } = await supabase.rpc("submit_payment_ref", { p_ref: bookingRef, p_email: email, p_pay_ref: payRef.trim() });
    setBusy(false);
    if (error) { toast.error("Couldn't send the reference number", { description: error.message.replace(/^.*?: /, "") }); return; }
    setSent(payRef.trim()); onSent?.(payRef.trim());
    toast.success("Reference number sent", { description: "We'll confirm your payment shortly." });
  };
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,240px)_1fr] sm:items-start">
      <div className="mx-auto w-full max-w-[240px]">
        <img src={qr} alt="Pirma Facie GCash and InstaPay QR code" className="w-full rounded-2xl border border-navy/10 bg-white" width={596} height={745} />
        <a href={qr} download="pirma-facie-gcash-qr.jpg" className="mt-2 inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-burgundy underline-offset-4 hover:underline"><Download className="size-4" />Save QR image</a>
      </div>
      <div className="text-left">
        <div className="eyebrow">Pay with GCash or InstaPay</div>
        <div className="mt-1 text-3xl font-bold tnum">{peso(amount)}</div>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-cream-muted">
          <li>Open GCash or your bank app and scan the QR. On a phone, save the QR image and upload it in the app.</li>
          <li>Pay exactly {peso(amount)}. The account name shows as JA***E AI*A A.</li>
          <li>Type the reference number from your receipt below.</li>
        </ol>
        {sent ? (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-600/10 p-3 text-sm text-emerald-800"><Check className="mt-0.5 size-4 shrink-0" />Reference <span className="font-mono">{sent}</span> received. We'll check it and mark your booking paid.</p>
        ) : (
          <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
            <div className="flex-1"><Label htmlFor={`pr-${bookingRef}`}>Reference number</Label><Input id={`pr-${bookingRef}`} inputMode="numeric" autoComplete="off" required minLength={4} maxLength={40} value={payRef} onChange={(e) => setPayRef(e.target.value)} placeholder="e.g. 1234 567 891011" /></div>
            <Button type="submit" variant="pop" disabled={busy || payRef.trim().length < 4}>{busy ? "Sending…" : "Send"}</Button>
          </form>
        )}
        <p className="mt-3 text-xs text-cream-dim">Prefer to pay in person? You can also pay at the office on the day.</p>
      </div>
    </div>
  );
}
