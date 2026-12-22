import type { StoreSettings } from "@/lib/types";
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
    <div className="min-h-screen flex flex-col bg-white text-[#171717]">
      <AnnouncementBar settings={settings} />
      <Header settings={settings} />
      <CartDrawer currency={settings.currency} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
