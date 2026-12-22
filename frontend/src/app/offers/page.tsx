import type { Metadata } from "next";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicOffers, getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Special Offers",
  description: "Exclusive seasonal offers and discounted pieces at POPLABELS.",
};

export default async function OffersPage() {
  const [settings, offers, discounted] = await Promise.all([
    getPublicSettings(),
    getPublicOffers(),
    getPublicProducts({ on_offer: true, page_size: 40 }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#171717] text-white py-14 md:py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#B8B1A5]">
            Private Edit
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal">
            Special Offers
          </h1>
          {offers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="border border-white/15 p-6 bg-white/5 space-y-2"
                >
                  {offer.badge_text && (
                    <span className="inline-block bg-white text-[#171717] text-[10px] uppercase tracking-[0.2em] px-2.5 py-1">
                      {offer.badge_text}
                    </span>
                  )}
                  <h2 className="font-serif text-2xl">{offer.title}</h2>
                  {offer.description && (
                    <p className="text-xs text-[#B8B1A5] leading-relaxed">
                      {offer.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {discounted.results.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl">No active discounted pieces at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
            {discounted.results.map((product) => (
              <ProductCard key={product.id} product={product} currency={settings.currency} />
            ))}
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
