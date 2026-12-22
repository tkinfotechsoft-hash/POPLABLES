import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildWhatsAppContactUrl } from "@/lib/utils";

export function Footer({ settings }: { settings: StoreSettings }) {
  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);

  return (
    <footer className="bg-[#171717] text-white mt-auto">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-4 gap-12">
        {/* Brand */}
        <div className="space-y-4 md:col-span-1">
          <h3 className="font-serif text-2xl tracking-[0.25em] uppercase">
            {settings.brand_name || "POPLABELS"}
          </h3>
          <p className="text-xs leading-relaxed text-[#B8B1A5] max-w-xs">
            {settings.store_description}
          </p>
        </div>

        {/* Collections */}
        <div className="space-y-3">
          <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">
            Collections
          </h4>
          <ul className="space-y-2.5 text-xs tracking-wider uppercase">
            <li>
              <Link href="/men" className="hover:text-[#B8B1A5] transition">
                Men&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/women" className="hover:text-[#B8B1A5] transition">
                Women&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/new-arrivals" className="hover:text-[#B8B1A5] transition">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/offers" className="hover:text-[#B8B1A5] transition">
                Special Offers
              </Link>
            </li>
          </ul>
        </div>

        {/* House */}
        <div className="space-y-3">
          <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">
            The House
          </h4>
          <ul className="space-y-2.5 text-xs tracking-wider uppercase">
            <li>
              <Link href="/about" className="hover:text-[#B8B1A5] transition">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#B8B1A5] transition">
                Contact &amp; Concierge
              </Link>
            </li>
            <li>
              <Link href="/search" className="hover:text-[#B8B1A5] transition">
                Search Catalogue
              </Link>
            </li>
          </ul>
        </div>

        {/* Direct Concierge */}
        <div className="space-y-4">
          <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">
            WhatsApp Concierge
          </h4>
          <p className="text-xs text-[#B8B1A5] leading-relaxed">
            Personalised styling, sizing guidance, and instant ordering via WhatsApp.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-white/30 px-4 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-white hover:text-[#171717] transition"
          >
            <MessageCircle className="w-4 h-4" />
            Order on WhatsApp
          </a>
          <div className="flex items-center gap-4 pt-2 text-[#B8B1A5]">
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:text-white transition"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            )}
            {settings.contact_email && (
              <a
                href={`mailto:${settings.contact_email}`}
                aria-label="Email"
                className="hover:text-white transition"
              >
                <Mail className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] tracking-[0.16em] uppercase text-[#B8B1A5]">
          <p>© {new Date().getFullYear()} {settings.brand_name || "POPLABELS"}. All rights reserved.</p>
          <p>Curated Fashion Catalogue • WhatsApp Direct</p>
        </div>
      </div>
    </footer>
  );
}
