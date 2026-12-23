import Link from "next/link";
import { StorefrontImage } from "@/components/storefront/StorefrontImage";
import { Camera, MessageCircle } from "lucide-react";
import { AnimatedButton } from "@/components/motion/AnimatedButton";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/StaggerContainer";
import { HeroBanner } from "@/components/storefront/HeroBanner";
import { ProductGridSection } from "@/components/storefront/ProductGridSection";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import {
  getPublicHomeData,
} from "@/lib/api";
import { buildWhatsAppContactUrl, optimizeCloudinaryUrl } from "@/lib/utils";

export const revalidate = 15;

export default async function HomePage() {
  const {
    settings,
    banners,
    categories,
    offers,
    new_arrivals: newArrivalsList,
    trending: trendingList,
    bestsellers: bestsellersList,
    featured: featuredList,
    on_offer: onOfferList,
  } = await getPublicHomeData();

  const whatsappUrl = buildWhatsAppContactUrl(settings.whatsapp_number);
  const activeOffer = offers[0];

  return (
    <StorefrontShell settings={settings}>
      {/* Hero Banner */}
      <HeroBanner banners={banners} />

      {/* Shop By Category */}
      {categories.length > 0 && (
        <SectionReveal className="py-16 md:py-24 bg-[#F5EAE4]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <ScrollReveal variant="fadeUp">
              <div className="flex items-end justify-between mb-10 md:mb-12">
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-[#313E60]">
                    Curated Wardrobe
                  </p>
                  <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#030B18]">
                    Shop by Category
                  </h2>
                </div>
                <div className="flex gap-6 text-xs uppercase tracking-[0.2em] text-[#030B18]">
                  <Link href="/men" className="hover:text-[#FE0032] transition">
                    Men
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {categories.slice(0, 8).map((cat) => (
                <StaggerItem key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group relative aspect-[3/4] bg-white border border-[#030B18]/10 overflow-hidden block"
                  >
                    {cat.image_url ? (
                      <StorefrontImage
                        src={optimizeCloudinaryUrl(cat.image_url, 600)}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-white" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030B18]/80 via-[#030B18]/20 to-transparent transition-opacity duration-300 group-hover:opacity-90" />
                    <div className="absolute bottom-5 left-5 right-5 text-[#F5EAE4] transition-transform duration-300 group-hover:-translate-y-1">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#F5EAE4]/80 mb-1">
                        {cat.gender}
                      </p>
                      <h3 className="font-serif text-xl md:text-2xl font-normal text-white">
                        {cat.name}
                      </h3>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </SectionReveal>
      )}

      {/* New Arrivals */}
      <ProductGridSection
        eyebrow="Just Landed"
        title="New Arrivals"
        products={newArrivalsList}
        viewAllHref="/new-arrivals"
        currency={settings.currency}
        bgIvory
      />

      {/* Trending Now */}
      <ProductGridSection
        eyebrow="Editorial Selection"
        title="Trending Now"
        products={trendingList}
        viewAllHref="/search"
        currency={settings.currency}
      />

      {/* Special Offers Banner + Products (Slate Blue Colour Block) */}
      {(activeOffer || onOfferList.length > 0) && (
        <SectionReveal className="bg-[#313E60] text-[#F5EAE4] py-16 md:py-24">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <ScrollReveal variant="fadeUp">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="space-y-3 max-w-xl">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#F5EAE4]/75">
                    {activeOffer?.badge_text || "Limited Time Edit"}
                  </p>
                  <h2 className="font-serif text-3xl md:text-5xl font-normal text-white">
                    {activeOffer?.title || "Special Offers"}
                  </h2>
                  {activeOffer?.description && (
                    <p className="text-sm text-[#F5EAE4]/80 leading-relaxed">
                      {activeOffer.description}
                    </p>
                  )}
                </div>
                <AnimatedButton href="/offers" variant="primary" className="self-start md:self-auto px-7 py-3">
                  Explore All Offers
                </AnimatedButton>
              </div>
            </ScrollReveal>

            {onOfferList.length > 0 && (
              <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {onOfferList.map((p) => (
                  <StaggerItem key={p.id}>
                    <Link
                      href={`/products/${p.slug}`}
                      className="group block space-y-3"
                    >
                      <div className="relative aspect-[3/4] bg-[#030B18]/40 overflow-hidden">
                        {p.primary_image?.image_url && (
                          <StorefrontImage
                            src={optimizeCloudinaryUrl(p.primary_image.image_url, 600)}
                            alt={p.name}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            shimmerTone="dark"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        {p.discount_percentage > 0 && (
                          <span className="absolute top-3 left-3 bg-[#FE0032] text-white text-[10px] uppercase tracking-[0.18em] px-2.5 py-1">
                            -{p.discount_percentage}%
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-normal text-white line-clamp-1">{p.name}</h3>
                        <p className="text-xs text-[#F5EAE4]/80 mt-1">
                          {p.offer_price ? `${settings.currency} ${p.offer_price}` : ""}
                        </p>
                      </div>
                    </Link>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </SectionReveal>
      )}

      {/* Bestselling Collections */}
      <ProductGridSection
        eyebrow="House Icons"
        title="Bestselling Collections"
        products={bestsellersList}
        viewAllHref="/men"
        currency={settings.currency}
      />

      {/* Featured Products */}
      <ProductGridSection
        eyebrow="Atelier Highlights"
        title="Featured Pieces"
        products={featuredList}
        viewAllHref="/men"
        currency={settings.currency}
        bgIvory
      />

      {/* Instagram & WhatsApp Concierge */}
      <SectionReveal className="py-16 md:py-24 bg-[#F5EAE4] border-t border-[#030B18]/10 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <ScrollReveal variant="slideLeft">
            <div className="h-full bg-white border border-[#030B18]/10 p-10 md:p-14 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <Camera className="w-6 h-6 text-[#030B18]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#313E60]">
                  @POPLABELZ
                </p>
                <h3 className="font-serif text-3xl font-normal text-[#030B18]">
                  The Editorial Lookbook
                </h3>
                <p className="text-sm text-[#313E60] max-w-md leading-relaxed">
                  Follow our seasonal campaigns, backstage tailoring notes, and daily styling inspiration.
                </p>
              </div>
              <div>
                <AnimatedButton
                  href={settings.instagram_url || "https://instagram.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="secondary"
                  className="px-7 py-3"
                >
                  Follow on Instagram
                </AnimatedButton>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slideRight">
            <div className="h-full bg-[#030B18] text-[#F5EAE4] p-10 md:p-14 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <MessageCircle className="w-6 h-6 text-[#FE0032]" />
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#F5EAE4]/70">
                  Personal Concierge
                </p>
                <h3 className="font-serif text-3xl font-normal text-white">
                  Order Effortlessly on WhatsApp
                </h3>
                <p className="text-sm text-[#F5EAE4]/80 max-w-md leading-relaxed">
                  Connect directly with our boutique stylists for size recommendations, fabric details, and instant order confirmation.
                </p>
              </div>
              <div>
                <AnimatedButton
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  className="px-7 py-3"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat With Us</span>
                </AnimatedButton>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </SectionReveal>
    </StorefrontShell>
  );
}
