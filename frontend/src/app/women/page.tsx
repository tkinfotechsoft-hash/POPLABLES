import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicCategories, getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Women's Collection",
  description: "Explore POPLABELS Women's dresses, tops, tailored trousers, ethnic wear, and outerwear.",
};

export default async function WomensCollectionPage() {
  const [settings, categories, products] = await Promise.all([
    getPublicSettings(),
    getPublicCategories("women"),
    getPublicProducts({ gender: "women", page_size: 40 }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#F5F3EF] py-14 md:py-20 border-b border-[#171717]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#171717]/60">
            POPLABELS Womenswear
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal">
            Women&apos;s Collection
          </h1>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="border border-[#171717]/20 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] hover:border-[#171717] hover:bg-[#171717] hover:text-white transition"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {products.results.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <p className="font-serif text-2xl text-[#171717]">
              No published women&apos;s pieces yet.
            </p>
            <p className="text-sm text-[#171717]/60">
              Products added and published from the Admin Panel will appear here automatically.
            </p>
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
