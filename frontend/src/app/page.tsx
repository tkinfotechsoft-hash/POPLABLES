import Image from "next/image";
import Link from "next/link";
import { Camera, MessageCircle } from "lucide-react";
import { HeroBanner } from "@/components/storefront/HeroBanner";
import { ProductGridSection } from "@/components/storefront/ProductGridSection";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import {
  getPublicBanners,
  getPublicCategories,
  getPublicOffers,
  getPublicProducts,
  getPublicSettings,
} from "@/lib/api";
import { buildWhatsAppContactUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    banners,
    categories,
    newArrivals,
    trending,
    bestsellers,
    featured,
    onOffer,
    offers,
  ] = await Promise.all([
    getPublicSettings(),
    getPublicBanners(),
    getPublicCategories(),
    getPublicProducts({ is_new_arrival: true, page_size: 8 }),
    getPublicProducts({ is_trending: true, page_size: 4 }),
    getPublicProducts({ is_bestseller: true, page_size: 4 }),
    getPublicProducts({ is_featured: true, page_size: 4 }),
    getPublicProducts({ on_offer: true, page_size: 4 }),
    getPublicOffers(),
  ]);

  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);
  const activeOffer = offers[0];

  return (
    <StorefrontShell settings={settings}>
      {/* Hero Banner */}
      <HeroBanner banners={banners} />

      {/* Shop By Category */}
      {categories.length > 0 && (
        <section className="py-16 md:py-24 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="flex items-end justify-between mb-10 md:mb-12">
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#B8B1A5]">
                  Curated Wardrobe
                </p>
                <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight">
                  Shop by Category
                </h2>
              </div>
              <div className="flex gap-6 text-xs uppercase tracking-[0.2em]">
                <Link href="/women" className="hover:text-[#B8B1A5] transition">
                  Women
                </Link>
                <Link href="/men" className="hover:text-[#B8B1A5] transition">
                  Men
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group relative aspect-[3/4] bg-[#F5F3EF] overflow-hidden block"
                >
                  {cat.image_url ? (
                    <Image
                      src={cat.image_url}
                      alt={cat.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#F5F3EF]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/80 mb-1">
                      {cat.gender}
                    </p>
                    <h3 className="font-serif text-xl md:text-2xl font-normal">
                      {cat.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <ProductGridSection
        eyebrow="Just Landed"
        title="New Arrivals"
        products={newArrivals.results}
        viewAllHref="/new-arrivals"
        currency={settings.currency}
        bgIvory
      />

      {/* Trending Now */}
      <ProductGridSection
        eyebrow="Editorial Selection"
        title="Trending Now"
        products={trending.results}
        viewAllHref="/search"
        currency={settings.currency}
      />

      {/* Special Offers Banner + Products */}
      {(activeOffer || onOffer.results.length > 0) && (
        <section className="bg-[#171717] text-white py-16 md:py-24">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="space-y-3 max-w-xl">
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#B8B1A5]">
                  {activeOffer?.badge_text || "Limited Time Edit"}
                </p>
                <h2 className="font-serif text-3xl md:text-5xl font-normal">
                  {activeOffer?.title || "Special Offers"}
                </h2>
                {activeOffer?.description && (
                  <p className="text-sm text-[#B8B1A5] leading-relaxed">
                    {activeOffer.description}
                  </p>
                )}
              </div>
              <Link
                href="/offers"
                className="self-start md:self-auto border border-white/40 px-7 py-3 text-xs uppercase tracking-[0.22em] hover:bg-white hover:text-[#171717] transition"
              >
                Explore All Offers
              </Link>
            </div>

            {onOffer.results.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {onOffer.results.map((p) => (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className="group block space-y-3"
                  >
                    <div className="relative aspect-[3/4] bg-white/5 overflow-hidden">
                      {p.primary_image?.image_url && (
                        <Image
                          src={p.primary_image.image_url}
                          alt={p.name}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      {p.discount_percentage > 0 && (
                        <span className="absolute top-3 left-3 bg-white text-[#171717] text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                          -{p.discount_percentage}%
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-normal line-clamp-1">{p.name}</h3>
                      <p className="text-xs text-[#B8B1A5] mt-1">
                        {p.offer_price ? `${settings.currency} ${p.offer_price}` : ""}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Bestselling Collections */}
      <ProductGridSection
        eyebrow="House Icons"
        title="Bestselling Collections"
        products={bestsellers.results}
        viewAllHref="/women"
        currency={settings.currency}
      />

      {/* Featured Products */}
      <ProductGridSection
        eyebrow="Atelier Highlights"
        title="Featured Pieces"
        products={featured.results}
        viewAllHref="/men"
        currency={settings.currency}
        bgIvory
      />

      {/* Instagram & WhatsApp Concierge */}
      <section className="py-16 md:py-24 bg-white border-t border-[#171717]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#F5F3EF] p-10 md:p-14 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <Camera className="w-6 h-6 text-[#171717]" />
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#171717]/60">
                @POPLABELS
              </p>
              <h3 className="font-serif text-3xl font-normal">
                The Editorial Lookbook
              </h3>
              <p className="text-sm text-[#171717]/75 max-w-md leading-relaxed">
                Follow our seasonal campaigns, backstage tailoring notes, and daily styling inspiration.
              </p>
            </div>
            <div>
              <a
                href={settings.instagram_url || "https://instagram.com"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#171717] px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-[#171717] hover:text-white transition"
              >
                Follow on Instagram
              </a>
            </div>
          </div>

          <div className="bg-[#171717] text-white p-10 md:p-14 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <MessageCircle className="w-6 h-6 text-white" />
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B8B1A5]">
                Personal Concierge
              </p>
              <h3 className="font-serif text-3xl font-normal">
                Order Effortlessly on WhatsApp
              </h3>
              <p className="text-sm text-[#B8B1A5] max-w-md leading-relaxed">
                Connect directly with our boutique stylists for size recommendations, fabric details, and instant order confirmation.
              </p>
            </div>
            <div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-[#171717] px-7 py-3 text-xs uppercase tracking-[0.2em] hover:bg-[#F5F3EF] transition"
              >
                <MessageCircle className="w-4 h-4" />
                Chat With Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </StorefrontShell>
  );
}
