import { createClient, type Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// Without keys the site runs in demo mode (data saved only in this browser).
export const supabase = url && key
  ? createClient(url, key, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } })
  : null;
export const live = !!supabase;

export type Profile = { id: string; email: string; full_name: string | null; phone: string | null; role: "client" | "staff" };
export type LiveAppt = { id: string; ref: string; client_email: string; client_name: string; client_phone: string; service_name: string; day: string; slot: string; mode: string; copies: number; amount: number; pay_method: string | null; paid: boolean; status: "Pending" | "Confirmed" | "Completed" | "Cancelled"; purpose: string | null; created_at: string };
export type LiveDoc = { id: string; owner_id: string; name: string; path: string; file_type: string | null; size_bytes: number | null; status: "Received" | "In review" | "Ready for signing" | "Notarized"; created_at: string; updated_at: string };
export type LiveMsg = { id: string; client_id: string; sender_id: string; body: string; read_at: string | null; created_at: string };

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(!supabase);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      // After returning from Google or an email link, land on the portal.
      if (event === "SIGNED_IN" && (!location.hash || location.hash === "#")) location.hash = "portal";
    });
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!supabase || !session) { setProfile(null); return; }
    supabase.from("profiles").select("*").eq("id", session.user.id).single().then(({ data }) => setProfile(data as Profile | null));
  }, [session]);
  return { session, profile, ready };
}

export const redirectTo = () => location.origin + location.pathname;
