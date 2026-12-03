import { useEffect, useState } from "react";
// Plain hash routes (#services, #book …) so the site works on any static host.
export const routes = ["home", "services", "pricing", "about", "book", "portal", "blog"] as const;
export type Route = (typeof routes)[number];
const parse = (): { route: Route; param?: string } => {
  const h = location.hash.replace(/^#/, "");
  // Coming back from an email sign-in link (#access_token=… or #error=…): show the portal.
  if (/(^|&)(access_token|error)=/.test(h)) return { route: "portal" };
  const [r, param] = h.split("--");
  return { route: (routes as readonly string[]).includes(r) ? (r as Route) : "home", param };
};
export function useRoute() {
  const [state, set] = useState(parse);
  useEffect(() => {
    const on = () => { set(parse()); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return state;
}
export const go = (r: Route, param?: string) => { location.hash = param ? `${r}--${param}` : r; };
