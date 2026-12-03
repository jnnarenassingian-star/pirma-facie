import { AnimatePresence, motion } from "motion/react";
import { useRoute } from "@/lib/router";
import { Footer, Nav, TabBar } from "@/components/layout";
import { ChatButtons } from "@/components/chat-buttons";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Pricing from "@/pages/Pricing";
import About from "@/pages/About";
import Book from "@/pages/Book";
import Portal from "@/pages/Portal";
import Blog from "@/pages/Blog";

export default function App() {
  const { route, param } = useRoute();
  const Page = { home: Home, services: Services, pricing: Pricing, about: About, book: Book, portal: Portal, blog: Blog }[route];
  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
      <Nav route={route} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main id="main" key={route + (param ?? "")}
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}>
          <Page param={param} />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <TabBar route={route} />
      {route !== "portal" && route !== "book" && <ChatButtons />}
    </div>
  );
}
