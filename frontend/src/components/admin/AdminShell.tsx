"use client";

import { createContext, Suspense, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Tag,
  X,
} from "lucide-react";
import { clearAdminTokens, getAdminTokens } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/offers", label: "Offers & Discounts", icon: Tag },
  {
    href: "/admin/enquiries",
    label: "WA Enquiries",
    icon: MessageSquare,
    children: [
      { href: "/admin/enquiries", label: "All Enquiries", view: "" },
      { href: "/admin/enquiries?view=ongoing", label: "Ongoing Orders", view: "ongoing" },
      { href: "/admin/enquiries?view=completed", label: "Completed Orders", view: "completed" },
    ],
  },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

const AdminSidebarContext = createContext<{ openSidebar: () => void }>({
  openSidebar: () => {},
});

function AdminNavList({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentView = searchParams.get("view") || "";
  const isEnquiriesRoute = pathname.startsWith("/admin/enquiries");
  const [enquiriesOpen, setEnquiriesOpen] = useState(isEnquiriesRoute);

  useEffect(() => {
    if (isEnquiriesRoute) setEnquiriesOpen(true);
  }, [isEnquiriesRoute]);

  return (
    <nav className="px-3 space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        if (item.children) {
          return (
            <div key={item.href} className="space-y-1">
              <button
                type="button"
                onClick={() => setEnquiriesOpen((prev) => !prev)}
                className={cn(
                  "w-full flex items-center justify-between gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.16em] transition",
                  active
                    ? "bg-[#313E60] text-white font-medium border-l-2 border-[#FE0032]"
                    : "text-[#F5EAE4]/75 hover:bg-[#313E60]/50 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                <ChevronDown
                  className={cn(
                    "w-3.5 h-3.5 transition-transform duration-200",
                    enquiriesOpen && "rotate-180"
                  )}
                />
              </button>

              {enquiriesOpen && (
                <div className="pl-7 pr-1 space-y-0.5">
                  {item.children.map((sub) => {
                    const subActive = isEnquiriesRoute && currentView === sub.view;
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={onNavigate}
                        className={cn(
                          "block px-3 py-2 text-[11px] uppercase tracking-[0.15em] transition border-l",
                          subActive
                            ? "border-[#FE0032] text-white bg-[#313E60]/60 font-medium"
                            : "border-white/10 text-[#F5EAE4]/70 hover:text-white hover:border-[#FE0032]/60"
                        )}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.16em] transition",
              active
                ? "bg-[#313E60] text-white font-medium border-l-2 border-[#FE0032]"
                : "text-[#F5EAE4]/75 hover:bg-[#313E60]/50 hover:text-white"
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [ready, setReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (isLoginPage) {
      setReady(true);
      return;
    }
    const { access } = getAdminTokens();
    if (!access) {
      router.replace("/admin/login");
    } else {
      setReady(true);
    }
  }, [isLoginPage, pathname, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    clearAdminTokens();
    router.replace("/admin/login");
  };

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#F5EAE4] flex items-center justify-center text-xs uppercase tracking-[0.22em] text-[#313E60]">
        Verifying Admin Session...
      </div>
    );
  }

  return (
    <AdminSidebarContext.Provider value={{ openSidebar: () => setSidebarOpen(true) }}>
      <div className="min-h-screen bg-[#F5EAE4] text-[#030B18] flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={cn(
            "fixed lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:overflow-y-auto inset-y-0 left-0 z-50 w-64 bg-[#030B18] text-[#F5EAE4] flex flex-col justify-between transition-transform duration-200",
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <div>
            <div className="h-16 px-6 flex items-center justify-between border-b border-white/10">
              <Link href="/admin" className="font-serif text-xl tracking-[0.25em] uppercase text-white">
                POPLABELZ
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-[#F5EAE4]/70 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="px-6 pt-5 pb-2 text-[10px] uppercase tracking-[0.24em] text-[#F5EAE4]/55">
              Admin Studio
            </p>

            <Suspense fallback={null}>
              <AdminNavList onNavigate={() => setSidebarOpen(false)} />
            </Suspense>
          </div>

          <div className="p-4 border-t border-white/10 space-y-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between px-3 py-2 text-xs uppercase tracking-[0.16em] text-[#F5EAE4]/75 hover:text-white transition"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-xs uppercase tracking-[0.16em] text-[#FE0032] hover:bg-white/5 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col min-w-0">{children}</div>
      </div>
    </AdminSidebarContext.Provider>
  );
}

export function AdminShell({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { openSidebar } = useContext(AdminSidebarContext);

  return (
    <>
      <header className="h-16 bg-white border-b border-[#030B18]/10 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openSidebar}
            className="lg:hidden p-1.5 text-[#030B18]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-serif text-2xl font-normal tracking-tight text-[#030B18]">{title}</h1>
        </div>
        {actions && <div className="flex items-center gap-3">{actions}</div>}
      </header>

      <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">
        {children}
      </main>
    </>
  );
}
