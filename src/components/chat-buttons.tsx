import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, X } from "lucide-react";
import { office } from "@/lib/data";
import { cn } from "@/lib/utils";

function ViberMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="currentColor" d="M11.4 2C7.6 2.1 3.3 2.8 2.4 7.6c-.4 2.2-.4 4.6 0 6.8.4 2.5 1.8 4.1 4.2 4.8v2.6c0 .5.6.7.9.4l2.4-2.6c3.6.3 9.4-.2 11.2-3.8.9-1.9 1-5.6.6-7.7C20.9 3.4 16.9 2 11.4 2Zm4.8 13.4c-.4.6-1.2 1-1.9.9-2.6-.6-5.3-3-6.6-5.6-.4-.8-.6-1.7-.1-2.4.3-.4.8-.8 1.3-.8.3 0 .5.2.7.5l1 1.5c.2.4.1.8-.2 1.1l-.4.3c-.2.2-.2.4-.1.6.6 1.3 1.6 2.3 2.9 2.9.2.1.5.1.6-.1l.4-.5c.3-.3.7-.3 1.1-.1l1.5 1c.4.2.4.7.1 1.1Z"/></svg>;
}
function MessengerMark() {
  return <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true"><path fill="currentColor" d="M12 2C6.4 2 2 6.1 2 11.6c0 2.9 1.2 5.4 3.2 7.1v3.3l3-1.7c1.2.3 2.5.5 3.8.5 5.6 0 10-4.1 10-9.6S17.6 2 12 2Zm1 12.9-2.5-2.7-5 2.7 5.5-5.8 2.6 2.7 4.9-2.7-5.5 5.8Z"/></svg>;
}

// Floating chat button: Viber and Messenger open the apps; "Portal" goes to in-app messages.
export function ChatButtons() {
  const [open, setOpen] = useState(false);
  const items = [
    { href: office.viber, label: "Viber", sub: office.phone, Icon: ViberMark, tone: "bg-[#7360f2] text-white" },
    ...(office.messenger ? [{ href: office.messenger, label: "Messenger", sub: "Facebook", Icon: MessengerMark, tone: "bg-[#0a7cff] text-white" }] : []),
    { href: "#portal", label: "Client portal", sub: "Message us in the app", Icon: () => <MessageCircle className="size-5" />, tone: "bg-navy text-paper" },
  ];
  return (
    <div className="fixed z-40 flex flex-col items-end gap-2"
      style={{ right: "max(16px, env(safe-area-inset-right, 0px))", bottom: "calc(max(10px, env(safe-area-inset-bottom, 0px)) + var(--tabbar, 0px) + 12px)" }}>
      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.18, ease: "easeOut" }}
            className="glass-strong w-64 origin-bottom-right space-y-1 rounded-[22px] p-2">
            {items.map(({ href, label, sub, Icon, tone }) => (
              <li key={label}>
                <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-2xl p-2 transition-colors duration-150 hover:bg-navy/[0.06]">
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", tone)}><Icon /></span>
                  <span><span className="block text-sm font-semibold">{label}</span><span className="block text-xs text-cream-muted">{sub}</span></span>
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Close chat options" : "Chat with us"}
        className="glass-strong flex h-12 items-center gap-2 rounded-full pl-4 pr-5 text-sm font-semibold shadow-lg transition-transform duration-150 active:scale-95">
        {open ? <X className="size-5" /> : <MessageCircle className="size-5 text-burgundy" />}{open ? "Close" : "Chat with us"}
      </button>
    </div>
  );
}
