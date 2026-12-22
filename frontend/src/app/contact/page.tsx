import type { Metadata } from "next";
import { Camera, Mail, MessageCircle } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicSettings } from "@/lib/api";
import { buildWhatsAppContactUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach POPLABELS via WhatsApp concierge, email, or social channels.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#F5F3EF] py-16 md:py-24 px-4 sm:px-8 border-b border-[#171717]/10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#171717]/60">
            Client Services
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal">
            Contact &amp; Concierge
          </h1>
          <p className="text-sm text-[#171717]/75 max-w-lg mx-auto leading-relaxed">
            Our styling and order concierge team is available directly on WhatsApp to assist with sizing, availability, and delivery.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[#171717] text-white p-10 space-y-6">
          <MessageCircle className="w-7 h-7" />
          <div className="space-y-2">
            <h2 className="font-serif text-3xl">WhatsApp Concierge</h2>
            <p className="text-sm text-[#B8B1A5] leading-relaxed">
              Fastest response for product enquiries, custom sizing advice, and placing orders.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white text-[#171717] px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#F5F3EF] transition"
          >
            <MessageCircle className="w-4 h-4" />
            Message on WhatsApp
          </a>
        </div>

        <div className="border border-[#171717]/15 p-10 space-y-6">
          <Mail className="w-7 h-7 text-[#171717]" />
          <div className="space-y-2">
            <h2 className="font-serif text-3xl">Direct Channels</h2>
            <p className="text-sm text-[#171717]/70 leading-relaxed">
              For press, styling partnerships, or general enquiries.
            </p>
          </div>
          <div className="space-y-3 text-sm">
            {settings.contact_email && (
              <p>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5] block">
                  Email
                </span>
                <a href={`mailto:${settings.contact_email}`} className="hover:underline">
                  {settings.contact_email}
                </a>
              </p>
            )}
            {settings.instagram_url && (
              <p>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5] block">
                  Instagram
                </span>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Follow @POPLABELS
                </a>
              </p>
            )}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
