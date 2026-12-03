import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export const peso = (n: number) => "₱" + n.toLocaleString("en-PH");
export function load<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem("pf:" + key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
export function save(key: string, value: unknown) { try { localStorage.setItem("pf:" + key, JSON.stringify(value)); } catch { /* storage unavailable */ } }
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
