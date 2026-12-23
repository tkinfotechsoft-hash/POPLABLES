import Link from "next/link";
import {
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  Tag,
} from "lucide-react";
import { FullPageLoader } from "@/components/PageLoader";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/offers", label: "Offers & Discounts", icon: Tag },
  { href: "/admin/enquiries", label: "WhatsApp Enquiries", icon: MessageSquare },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-[#F5EAE4] text-[#030B18] flex">
      <aside className="hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:shrink-0 w-64 bg-[#030B18] text-[#F5EAE4] flex-col">
        <div className="h-16 px-6 flex items-center border-b border-white/10">
          <span className="font-serif text-xl tracking-[0.25em] uppercase text-white">POPLABELS</span>
        </div>
        <p className="px-6 pt-5 pb-2 text-[10px] uppercase tracking-[0.24em] text-[#F5EAE4]/55">
          Admin Studio
        </p>
        <nav className="px-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.16em] text-[#F5EAE4]/75"
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-[#030B18]/10 px-4 sm:px-8 flex items-center sticky top-0 z-30">
          <div className="h-5 w-36 bg-[#F5EAE4] animate-pulse" />
        </header>
        <main className="flex-1 p-4 sm:p-8 flex items-center justify-center">
          <FullPageLoader label="Loading" />
        </main>
      </div>
    </div>
  );
}
