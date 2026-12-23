import type { Metadata } from "next";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "Discover the latest arrivals in the Men's collection at POPLABELZ.",
};

export default async function NewArrivalsPage() {
  const [settings, products] = await Promise.all([
    getPublicSettings(),
    getPublicProducts({ is_new_arrival: true, page_size: 40 }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#313E60] text-[#F5EAE4] py-14 md:py-20 border-b border-[#030B18]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#F5EAE4]/75">
            Seasonal Edit
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-white">
            New Arrivals
          </h1>
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {products.results.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl">New arrivals coming soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
            {products.results.map((product) => (
              <ProductCard key={product.id} product={product} currency={settings.currency} />
            ))}
          </div>
        )}
      </section>
    </StorefrontShell>
  );
}
