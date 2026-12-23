import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/types";
import { buildWhatsAppContactUrl } from "@/lib/utils";
import { ScrollReveal } from "../motion/ScrollReveal";

function formatDisplayPhone(raw?: string): string {
  const digits = (raw || "").replace(/[^\d]/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+91 ${digits.slice(2, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  return digits ? `+${digits}` : "";
}

export function Footer({ settings }: { settings: StoreSettings }) {
  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);
  const displayPhone = formatDisplayPhone(settings.whatsapp_number);

  return (
    <footer className="bg-[#030B18] text-[#F5EAE4] mt-auto border-t border-white/10">
      <ScrollReveal variant="fadeUp">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4 md:col-span-1">
            <h3 className="font-serif text-2xl tracking-[0.25em] uppercase text-white">
              {settings.brand_name || "POPLABELS"}
            </h3>
            <p className="text-xs leading-relaxed text-[#F5EAE4]/75 max-w-xs">
              {settings.store_description}
            </p>
          </div>

          {/* Collections */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F5EAE4]/60">
              Collections
            </h4>
            <ul className="space-y-2.5 text-xs tracking-wider uppercase">
              <li>
                <Link href="/men" className="hover:text-[#FE0032] transition">
                  Men&apos;s Collection
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="hover:text-[#FE0032] transition">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/offers" className="hover:text-[#FE0032] transition">
                  Special Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* House */}
          <div className="space-y-3">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F5EAE4]/60">
              The House
            </h4>
            <ul className="space-y-2.5 text-xs tracking-wider uppercase">
              <li>
                <Link href="/about" className="hover:text-[#FE0032] transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FE0032] transition">
                  Contact &amp; Concierge
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-[#FE0032] transition">
                  Search Catalogue
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Concierge */}
          <div className="space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-[#F5EAE4]/60">
              WhatsApp Concierge
            </h4>
            <p className="text-xs text-[#F5EAE4]/75 leading-relaxed">
              Personalised styling, sizing guidance, and instant ordering via WhatsApp.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-5 py-2.5 text-xs uppercase tracking-[0.18em] hover:bg-[#FE0032]/90 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_rgba(254,0,50,0.45)] active:scale-[0.97] transition-all duration-300"
            >
              <MessageCircle className="w-4 h-4" />
              Order on WhatsApp
            </a>

            <div className="space-y-2 pt-2 text-xs text-[#F5EAE4]/85">
              {displayPhone && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-[#FE0032] transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FE0032] shrink-0" />
                  <span>{displayPhone}</span>
                </a>
              )}
              {settings.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="flex items-center gap-2 hover:text-[#FE0032] transition break-all"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FE0032] shrink-0" />
                  <span>{settings.contact_email}</span>
                </a>
              )}
            </div>

            <div className="flex items-center gap-4 pt-1 text-[#F5EAE4]/75">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram @POPLABLEZ"
                  className="inline-flex items-center gap-1.5 text-xs hover:text-[#FE0032] transition-all duration-200"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>@POPLABLEZ</span>
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="hover:text-[#FE0032] hover:scale-110 transition-all duration-200 text-[11px] uppercase tracking-wider"
                >
                  FB
                </a>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>

      <div className="border-t border-white/10 bg-[#030B18]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] tracking-[0.16em] uppercase text-[#F5EAE4]/60">
          <p>© {new Date().getFullYear()} {settings.brand_name || "POPLABELS"}. All rights reserved.</p>
          <p>Curated Fashion Catalogue • WhatsApp Direct</p>
        </div>
      </div>
    </footer>
  );
}
