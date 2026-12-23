import type { Metadata } from "next";
import { Camera, Mail, MessageCircle } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicSettings } from "@/lib/api";
import { buildWhatsAppContactUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Reach POPLABELZ via WhatsApp concierge, email, or social channels.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#313E60] text-[#F5EAE4] py-16 md:py-24 px-4 sm:px-8 border-b border-[#030B18]/10">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#F5EAE4]/75">
            Client Services
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-white">
            Contact &amp; Concierge
          </h1>
          <p className="text-sm text-[#F5EAE4]/85 max-w-lg mx-auto leading-relaxed">
            Our styling and order concierge team is available directly on WhatsApp to assist with sizing, availability, and delivery.
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 max-w-4xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[#030B18] text-[#F5EAE4] p-10 space-y-6">
          <MessageCircle className="w-7 h-7 text-[#FE0032]" />
          <div className="space-y-2">
            <h2 className="font-serif text-3xl text-white">WhatsApp Concierge</h2>
            <p className="text-sm text-[#F5EAE4]/80 leading-relaxed">
              Fastest response for product enquiries, custom sizing advice, and placing orders.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#FE0032] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition"
          >
            <MessageCircle className="w-4 h-4" />
            Message on WhatsApp
          </a>
        </div>

        <div className="bg-white border border-[#030B18]/15 p-10 space-y-6">
          <Mail className="w-7 h-7 text-[#030B18]" />
          <div className="space-y-2">
            <h2 className="font-serif text-3xl text-[#030B18]">Direct Channels</h2>
            <p className="text-sm text-[#313E60] leading-relaxed">
              For press, styling partnerships, or general enquiries.
            </p>
          </div>
          <div className="space-y-3 text-sm text-[#030B18]">
            {settings.contact_email && (
              <p>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#313E60] block">
                  Email
                </span>
                <a href={`mailto:${settings.contact_email}`} className="hover:text-[#FE0032] transition">
                  {settings.contact_email}
                </a>
              </p>
            )}
            {settings.instagram_url && (
              <p>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#313E60] block">
                  Instagram
                </span>
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FE0032] transition"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Follow @POPLABELZ
                </a>
              </p>
            )}
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
