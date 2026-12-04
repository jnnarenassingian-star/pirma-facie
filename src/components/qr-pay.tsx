import { useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Download, Upload } from "lucide-react";
import qr from "@/assets/gcash-qr.jpg";
import { Button } from "@/components/ui/button";
import { peso } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

/** Office GCash / InstaPay QR, with a box for the client's reference number. */
export function QrPay({ bookingRef, email, amount, onSent, payFirst }: { bookingRef: string; email: string; amount: number; onSent?: () => void; payFirst?: boolean }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const upload = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 8 * 1024 * 1024) { toast.error("That file is too big", { description: "Please upload a screenshot under 8 MB." }); return; }
    if (!supabase) { setSent(true); return; }
    setBusy(true);
    const ext = (f.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${bookingRef}/${Date.now()}.${ext}`;
    const up = await supabase.storage.from("receipts").upload(path, f, { contentType: f.type || undefined });
    const res = up.error ? up : await supabase.rpc("submit_payment_receipt", { p_ref: bookingRef, p_email: email, p_path: path });
    setBusy(false);
    if (input.current) input.current.value = "";
    if (res.error) { toast.error("Couldn't upload your receipt", { description: res.error.message.replace(/^.*?: /, "") }); return; }
    setSent(true); onSent?.();
    toast.success("Receipt received", { description: "We'll confirm your payment shortly." });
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
          <li>Take a screenshot of your receipt and upload it here.</li>
        </ol>
        {sent ? (
          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-600/10 p-3 text-sm text-emerald-800"><Check className="mt-0.5 size-4 shrink-0" />Receipt received. We'll check it and mark your booking paid.</p>
        ) : (
          <>
            <input ref={input} type="file" accept="image/*,application/pdf" className="sr-only" id={`rc-${bookingRef}`} onChange={(e) => upload(e.target.files?.[0])} />
            <Button type="button" variant="pop" size="lg" className="mt-4 w-full sm:w-auto" disabled={busy} onClick={() => input.current?.click()}><Upload />{busy ? "Uploading…" : "Upload receipt"}</Button>
          </>
        )}
        <p className="mt-3 text-xs text-cream-dim">{payFirst ? "Your booking is confirmed once we check your payment." : "Prefer to pay in person? You can also pay at the office on the day."}</p>
      </div>
    </div>
  );
}
