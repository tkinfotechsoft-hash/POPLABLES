import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Banner } from "@/lib/types";

export function HeroBanner({ banners }: { banners: Banner[] }) {
  const hero = banners[0];

  if (!hero) {
    return (
      <section className="relative bg-[#F5F3EF] min-h-[72vh] flex items-center justify-center px-6 py-24 text-center">
        <div className="max-w-2xl space-y-6 animate-editorial">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[#171717]/70">
            POPLABELS Atelier
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-[#171717]">
            Minimalist Luxury, Tailored for Now.
          </h1>
          <p className="text-sm sm:text-base text-[#171717]/70 max-w-lg mx-auto leading-relaxed">
            Explore our men&apos;s and women&apos;s collections. Order seamlessly through our WhatsApp personal concierge.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/women"
              className="bg-[#171717] text-white px-8 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 transition"
            >
              Shop Women
            </Link>
            <Link
              href="/men"
              className="border border-[#171717] text-[#171717] px-8 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#171717] hover:text-white transition"
            >
              Shop Men
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative w-full h-[76vh] md:h-[85vh] bg-[#171717] overflow-hidden">
      {/* Desktop Image */}
      <Image
        src={hero.desktop_image_url}
        alt={hero.heading}
        fill
        priority
        className={hero.mobile_image_url ? "hidden md:block object-cover" : "object-cover"}
      />
      {/* Mobile Image */}
      {hero.mobile_image_url && (
        <Image
          src={hero.mobile_image_url}
          alt={hero.heading}
          fill
          priority
          className="md:hidden object-cover"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

      <div className="relative z-10 h-full max-w-[1440px] mx-auto px-6 sm:px-10 pb-14 md:pb-20 flex flex-col justify-end">
        <div className="max-w-xl space-y-4 text-white animate-editorial">
          {hero.subtitle && (
            <p className="text-xs uppercase tracking-[0.28em] text-white/85">
              {hero.subtitle}
            </p>
          )}
          <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight leading-[1.05]">
            {hero.heading}
          </h1>
          <div className="pt-2">
            <Link
              href={hero.destination_url || "/new-arrivals"}
              className="inline-flex items-center gap-3 bg-white text-[#171717] px-7 py-3.5 text-xs uppercase tracking-[0.22em] hover:bg-[#F5F3EF] transition"
            >
              <span>{hero.cta_text || "Explore Collection"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
