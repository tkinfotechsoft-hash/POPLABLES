import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description: "The story, craftsmanship, and editorial philosophy behind POPLABELS.",
};

export default async function AboutPage() {
  const settings = await getPublicSettings();

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#F5F3EF] py-20 md:py-28 px-4 sm:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#171717]/60">
            The House of {settings.brand_name}
          </p>
          <h1 className="font-serif text-4xl md:text-6xl font-normal leading-tight">
            Quiet Confidence. Considered Tailoring.
          </h1>
          <p className="text-base text-[#171717]/80 leading-relaxed">
            {settings.store_description}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 max-w-5xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">01 / Design</p>
          <h2 className="font-serif text-2xl">Architectural Silhouettes</h2>
          <p className="text-sm text-[#171717]/75 leading-relaxed">
            Every garment is proportioned for effortless movement across day and evening dressing.
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">02 / Craft</p>
          <h2 className="font-serif text-2xl">Curated Fabrics</h2>
          <p className="text-sm text-[#171717]/75 leading-relaxed">
            From breathable linens to structured wools, we prioritize tactile quality and enduring finish.
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#B8B1A5]">03 / Service</p>
          <h2 className="font-serif text-2xl">Personal Concierge</h2>
          <p className="text-sm text-[#171717]/75 leading-relaxed">
            Instead of impersonal checkouts, our stylists assist you directly via WhatsApp for sizing and delivery.
          </p>
        </div>
      </section>

      <section className="pb-20 text-center">
        <Link
          href="/women"
          className="inline-block bg-[#171717] text-white px-8 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 transition"
        >
          Explore Collections
        </Link>
      </section>
    </StorefrontShell>
  );
}
