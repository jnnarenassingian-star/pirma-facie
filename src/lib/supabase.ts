import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

// The project URL and publishable key are public by design (every visitor's browser receives them);
// data is protected by row-level security. Vercel env vars, if set, override these.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://ovddwmommgdvyoghkzod.supabase.co";
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || "sb_publishable_WyAw-Q-2aKSLaG-AVtLyqw_R2XJ_7HP";

// Without keys the site runs in demo mode (data saved only in this browser).
export const supabase = url && key
  ? createClient(url, key, { auth: { flowType: "implicit", detectSessionInUrl: true, persistSession: true } })
  : null;
export const live = !!supabase;

export type Profile = { id: string; email: string; full_name: string | null; phone: string | null; role: "client" | "staff" };
export type LiveAppt = { id: string; ref: string; client_email: string; client_name: string; client_phone: string; service_name: string; day: string; slot: string; mode: string; copies: number; amount: number; pay_method: string | null; pay_ref?: string | null; pay_receipt?: string | null; paid: boolean; status: "Pending" | "Confirmed" | "Completed" | "Cancelled"; purpose: string | null; id_type?: string | null; created_at: string };
export type LiveDoc = { id: string; owner_id: string; name: string; path: string; file_type: string | null; size_bytes: number | null; status: "Received" | "In review" | "Ready for signing" | "Notarized"; created_at: string; updated_at: string };
export type LiveMsg = { id: string; client_id: string; sender_id: string; body: string; read_at: string | null; created_at: string };

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(!supabase);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      // After returning from Google or an email link, land on the portal.
      // (Implicit flow: the email link works even when it opens in a different browser or app than the one that asked for it.)
      if (event === "SIGNED_IN" && (!location.hash || location.hash === "#" || location.hash.includes("access_token"))) location.hash = "portal";
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!supabase || !session) { setProfile(null); return; }
    setProfileError(null);
    supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle().then(({ data, error }) => {
      if (error || !data) setProfileError(error?.message ?? "Your account record wasn't found.");
      setProfile(data as Profile | null);
    });
  }, [session, attempt]);
  return { session, profile, ready, profileError, retry: () => setAttempt((n) => n + 1) };
}

export const redirectTo = () => location.origin + "/";

// An expired or already-used email link comes back with an error in the URL.
export function authLinkError(): string | null {
  const q = new URLSearchParams(location.search + "&" + location.hash.replace(/^#/, ""));
  return q.get("error_description");
}
