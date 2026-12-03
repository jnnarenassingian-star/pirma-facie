import * as T from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";
export const Tabs = T.Root;
export const TabsContent = ({ className, ...p }: T.TabsContentProps) => <T.Content className={cn("animate-fade-up focus-visible:outline-none", className)} {...p} />;
export const TabsList = ({ className, ...p }: T.TabsListProps) => (
  <T.List className={cn("glass inline-flex gap-1 rounded-full p-1", className)} {...p} />
);
export const TabsTrigger = ({ className, ...p }: T.TabsTriggerProps) => (
  <T.Trigger className={cn("inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-medium text-cream-muted transition-colors duration-150 hover:text-cream data-[state=active]:bg-white/[0.12] data-[state=active]:text-cream [&_svg]:size-4", className)} {...p} />
);
