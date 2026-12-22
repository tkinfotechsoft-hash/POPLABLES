"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { useCart } from "./CartProvider";

const NAV_LINKS = [
  { href: "/men", label: "Men" },
  { href: "/women", label: "Women" },
  { href: "/new-arrivals", label: "New Arrivals" },
  { href: "/offers", label: "Offers" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Header({ settings }: { settings: StoreSettings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { itemCount, openDrawer } = useCart();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#171717]/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Nav */}
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-[#171717] hover:opacity-70 transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.slice(0, 4).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs uppercase tracking-[0.18em] text-[#171717] hover:text-[#B8B1A5] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: Brand Wordmark */}
        <Link
          href="/"
          className="font-serif text-2xl md:text-3xl tracking-[0.26em] uppercase font-medium text-[#171717] select-none"
        >
          {settings.brand_name || "POPLABELS"}
        </Link>

        {/* Right: Secondary Nav + Search + Bag */}
        <div className="flex items-center gap-4 md:gap-6">
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.slice(4).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-xs uppercase tracking-[0.18em] text-[#171717] hover:text-[#B8B1A5] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-1.5 text-[#171717] hover:opacity-70 transition"
            aria-label="Search products"
          >
            <Search className="w-4 h-4 md:w-[18px] md:h-[18px]" />
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="relative p-1.5 text-[#171717] hover:opacity-70 transition"
            aria-label="Open shopping bag"
          >
            <ShoppingBag className="w-4 h-4 md:w-[18px] md:h-[18px]" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 bg-[#171717] text-white text-[9px] font-medium rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#171717]/10 bg-[#F5F3EF] px-4 sm:px-8 py-4">
          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto flex items-center gap-3 border-b border-[#171717] pb-2"
          >
            <Search className="w-4 h-4 text-[#171717]/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shirts, dresses, trousers, SKU..."
              autoFocus
              className="w-full bg-transparent text-sm text-[#171717] placeholder:text-[#171717]/50 focus:outline-none"
            />
            <button
              type="submit"
              className="text-xs uppercase tracking-[0.18em] text-[#171717] font-medium hover:opacity-70"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#171717]/10 bg-white px-6 py-6 space-y-5">
          <form onSubmit={handleSearch} className="flex items-center gap-2 border border-[#171717]/20 px-3 py-2">
            <Search className="w-4 h-4 text-[#171717]/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search collection..."
              className="w-full text-sm focus:outline-none"
            />
          </form>
          <div className="flex flex-col space-y-4">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm uppercase tracking-[0.2em] text-[#171717] py-1 border-b border-[#F5F3EF]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
