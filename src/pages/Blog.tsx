import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHead } from "@/components/layout";
import { posts } from "@/lib/data";
import { go } from "@/lib/router";

const fmt = (d: string) => new Date(d).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });

export default function Blog({ param }: { param?: string }) {
  const post = posts.find((p) => p.id === param);
  if (post) return (
    <article className="container-pf max-w-3xl pt-14">
      <a href="#blog" className="inline-flex items-center gap-1.5 text-sm text-cream-muted hover:text-cream"><ArrowLeft className="size-4" />All posts</a>
      <div className="mt-6 flex items-center gap-2 text-sm text-cream-muted tnum"><Badge>{post.tag}</Badge>{fmt(post.date)} · {post.read} min read</div>
      <h1 className="mt-4 text-4xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-cream-muted">{post.body.map((p, i) => <p key={i}>{p}</p>)}</div>
      <div className="glass mt-12 flex flex-wrap items-center justify-between gap-4 rounded-glass p-6">
        <p className="font-medium">Need this done? We can draft and notarize it in one visit.</p>
        <Button variant="pop" onClick={() => go("book")}>Book an appointment</Button>
      </div>
    </article>
  );
  return (
    <>
      <PageHead eyebrow="Blog" title="Guides and office news." text="Plain-language explainers on the documents people ask us about most." />
      <div className="container-pf mt-10 grid gap-4">
        {[...posts].sort((a, b) => b.date.localeCompare(a.date)).map((p) => (
          <a key={p.id} href={"#blog--" + p.id} className="glass group grid gap-2 rounded-glass p-6 transition-colors duration-200 hover:bg-white/[0.07] sm:grid-cols-[180px_1fr] sm:gap-8">
            <div className="text-sm text-cream-muted tnum">{fmt(p.date)}<div className="mt-2"><Badge>{p.tag}</Badge></div></div>
            <div><h2 className="text-2xl font-bold group-hover:text-white">{p.title}</h2><p className="mt-2 text-cream-muted">{p.excerpt}</p></div>
          </a>
        ))}
      </div>
    </>
  );
}
