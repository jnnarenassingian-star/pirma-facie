import * as A from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <A.Root type="single" collapsible className="divide-y divide-white/10 rounded-glass glass">
      {items.map((it, i) => (
        <A.Item key={i} value={"q" + i}>
          <A.Header>
            <A.Trigger className="group flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-medium">
              {it.q}
              <Plus className="size-5 shrink-0 text-cream-muted transition-transform duration-200 ease-out group-data-[state=open]:rotate-45" />
            </A.Trigger>
          </A.Header>
          <A.Content className="overflow-hidden px-6 text-cream-muted data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0">
            <p className="pb-5 leading-relaxed">{it.a}</p>
          </A.Content>
        </A.Item>
      ))}
    </A.Root>
  );
}
