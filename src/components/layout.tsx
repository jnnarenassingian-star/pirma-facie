import { CalendarCheck, Home, LayoutGrid, Tag, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/art";
import { go, type Route } from "@/lib/router";
import { hours } from "@/lib/data";
import { cn } from "@/lib/utils";

const links: { r: Route; label: string }[] = [
  { r: "services", label: "Services" },
  { r: "pricing", label: "Pricing" },
  { r: "about", label: "About" },
  { r: "blog", label: "Blog" },
  { r: "portal", label: "Client portal" },
];

export function Nav({ route }: { route: Route }) {
  return (
    <header className="sticky z-40 pt-3" style={{ top: "env(safe-area-inset-top, 0px)" }}>
      <div className="container-pf">
        <nav className="glass-strong flex items-center justify-between gap-3 rounded-full py-2 pl-3 pr-2" aria-label="Main">
          <a href="#home" className="flex items-center gap-2.5 rounded-full pr-2 font-display text-lg font-extrabold">
            <Logo className="size-9" /> <span>Pirma <em className="font-normal italic text-[#e7a7ae]">Facie</em></span>
          </a>
          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a key={l.r} href={"#" + l.r} aria-current={route === l.r ? "page" : undefined}
                className={cn("rounded-full px-3.5 py-2 text-sm text-cream-muted transition-colors duration-150 hover:text-cream", route === l.r && "bg-white/10 text-cream")}>
                {l.label}
              </a>
            ))}
          </div>
          {route !== "book" ? (
            <Button variant="pop" size="sm" onClick={() => go("book")}>Book</Button>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => go("portal")}>Log in</Button>
          )}
        </nav>
      </div>
    </header>
  );
}

// Glass tab bar for phones, like a native app.
const tabs: { r: Route; label: string; Icon: typeof Home }[] = [
  { r: "home", label: "Home", Icon: Home },
  { r: "services", label: "Services", Icon: LayoutGrid },
  { r: "book", label: "Book", Icon: CalendarCheck },
  { r: "pricing", label: "Pricing", Icon: Tag },
  { r: "portal", label: "Portal", Icon: UserRound },
];
export function TabBar({ route }: { route: Route }) {
  return (
    <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-40 md:hidden"
      style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom, 0px))", paddingLeft: "max(12px, env(safe-area-inset-left, 0px))", paddingRight: "max(12px, env(safe-area-inset-right, 0px))" }}>
      <div className="glass-strong mx-auto flex max-w-md items-stretch justify-between rounded-[30px] p-1.5">
        {tabs.map(({ r, label, Icon }) => {
          const active = route === r;
          return (
            <a key={r} href={"#" + r} aria-current={active ? "page" : undefined}
              className={cn("flex flex-1 flex-col items-center gap-0.5 rounded-[24px] py-2 text-[11px] font-medium text-cream-muted transition-colors duration-150",
                active && "bg-white/[0.12] text-cream", r === "book" && !active && "text-coral")}>
              <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
              {label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 pb-32 pt-12 md:pb-12">
      <div className="container-pf grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold"><Logo className="size-9" /> <span>Pirma <em className="font-normal italic text-[#e7a7ae]">Facie</em></span></div>
          <p className="max-w-xs text-sm text-cream-muted">Legal and notary public services. Book online, pay with GCash or card, and get your papers done in one visit.</p>
        </div>
        <div>
          <div className="eyebrow mb-3">Visit</div>
          <p className="text-sm leading-relaxed text-cream-muted">Office address goes here<br />City, Metro Manila</p>
          <p className="mt-3 select-all text-sm">hello@pirmafacie.ph</p>
          <p className="select-all text-sm tnum">+63 900 000 0000</p>
        </div>
        <div>
          <div className="eyebrow mb-3">Hours</div>
          <ul className="space-y-1 text-sm tnum">
            {hours.map((h) => (
              <li key={h.day} className="flex justify-between gap-4 text-cream-muted"><span>{h.day.slice(0, 3)}</span><span>{h.open ? `${h.open} to ${h.close}` : "Closed"}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-3">Pages</div>
          <ul className="grid grid-cols-2 gap-y-1 text-sm text-cream-muted">
            {(["services", "pricing", "about", "blog", "book", "portal"] as Route[]).map((r) => (
              <li key={r}><a className="hover:text-cream" href={"#" + r}>{r === "portal" ? "Client portal" : r[0].toUpperCase() + r.slice(1)}</a></li>
            ))}
          </ul>
        </div>
      </div>
      <p className="container-pf mt-10 text-xs text-cream-dim">© 2026 Pirma Facie. Information on this site is general and is not legal advice.</p>
    </footer>
  );
}

export function PageHead({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: string; children?: React.ReactNode }) {
  return (
    <section className="container-pf pt-14 sm:pt-20">
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-[1.04] sm:text-6xl">{title}</h1>
      {text && <p className="mt-4 max-w-2xl text-lg text-cream-muted">{text}</p>}
      {children}
    </section>
  );
}
