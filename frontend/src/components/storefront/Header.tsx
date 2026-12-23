"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { EDITORIAL_EASE } from "@/lib/motion";
import type { StoreSettings } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useCart } from "./CartProvider";

const NAV_LINKS = [
  { href: "/men", label: "Men" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/offers", label: "Offers" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ settings }: { settings: StoreSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 backdrop-blur-md border-b border-white/10 text-[#F5EAE4] transition-all duration-300",
        scrolled ? "bg-[#030B18] shadow-[0_8px_24px_-12px_rgba(3,11,24,0.6)]" : "bg-[#030B18]/92"
      )}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Nav */}
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-[#F5EAE4] hover:text-[#FE0032] transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.slice(0, 3).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative py-1 text-xs uppercase tracking-[0.18em] text-[#F5EAE4] hover:text-white transition-colors group"
              >
                <span>{item.label}</span>
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#FE0032] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <Link
          href="/"
          className="font-serif text-2xl md:text-3xl tracking-[0.26em] uppercase font-medium text-white select-none hover:opacity-90 transition-opacity"
        >
          {settings.brand_name || "POPLABELZ"}
        </Link>

        {/* Right: Secondary Nav + Search + Bag */}
        <div className="flex items-center gap-4 md:gap-6">
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.slice(3).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative py-1 text-xs uppercase tracking-[0.18em] text-[#F5EAE4] hover:text-white transition-colors group"
              >
                <span>{item.label}</span>
                <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#FE0032] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            title="Search Catalogue"
            className="p-1.5 text-[#F5EAE4] hover:text-[#FE0032] transition-transform duration-200 hover:scale-110"
            aria-label="Search products"
          >
            <Search className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </button>

          <button
            type="button"
            onClick={openDrawer}
            title="Shopping Bag"
            className="relative p-1.5 text-[#F5EAE4] hover:text-[#FE0032] transition-transform duration-200 hover:scale-110"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            <AnimatePresence mode="popLayout">
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 450, damping: 22 }}
                  className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 bg-[#FE0032] text-white text-[9px] font-medium rounded-full flex items-center justify-center"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="overflow-hidden border-t border-white/10 bg-[#313E60]"
          >
            <div className="px-4 sm:px-8 py-4">
              <form
                onSubmit={handleSearch}
                className="max-w-2xl mx-auto flex items-center gap-3 border-b border-[#F5EAE4]/50 pb-2"
              >
                <Search className="w-4 h-4 text-[#F5EAE4]/70" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search shirts, trousers, jackets, SKU..."
                  autoFocus
                  className="w-full bg-transparent text-sm text-white placeholder:text-[#F5EAE4]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-xs uppercase tracking-[0.18em] text-white bg-[#FE0032] px-4 py-1.5 hover:bg-[#FE0032]/90 transition"
                >
                  Search
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="lg:hidden overflow-hidden border-t border-white/10 bg-[#030B18]"
          >
            <div className="px-6 py-6 space-y-5">
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-2 border border-white/20 bg-[#313E60]/50 px-3 py-2"
              >
                <Search className="w-4 h-4 text-[#F5EAE4]/70" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search collection..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-[#F5EAE4]/60 focus:outline-none"
                />
              </form>
              <div className="flex flex-col space-y-4">
                {NAV_LINKS.map((item, idx) => (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="block text-sm uppercase tracking-[0.2em] text-[#F5EAE4] hover:text-[#FE0032] py-1 border-b border-white/10"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
