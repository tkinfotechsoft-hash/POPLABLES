import type { StoreSettings } from "@/lib/types";
import { PageTransition } from "../motion/PageTransition";
import { ScrollProgressBar } from "../motion/ScrollProgressBar";
import { AnnouncementBar } from "./AnnouncementBar";
import { CartDrawer } from "./CartDrawer";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function StorefrontShell({
  settings,
  children,
}: {
  settings: StoreSettings;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5EAE4] text-[#030B18]">
      <ScrollProgressBar />
      <AnnouncementBar settings={settings} />
      <Header settings={settings} />
      <CartDrawer currency={settings.currency} />
      <main className="flex-1">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
