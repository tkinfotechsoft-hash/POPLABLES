import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicCategories, getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Men's Collection",
  description: "Explore POPLABELS Men's tailored shirts, trousers, jackets, and contemporary essentials.",
};

export default async function MensCollectionPage() {
  const [settings, categories, products] = await Promise.all([
    getPublicSettings(),
    getPublicCategories("men"),
    getPublicProducts({ gender: "men", page_size: 40 }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#F5F3EF] py-14 md:py-20 border-b border-[#171717]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#171717]/60">
            POPLABELS Menswear
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal">
            Men&apos;s Collection
          </h1>
          {categories.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 pt-6">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group relative aspect-[3/4] bg-white overflow-hidden block"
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
                    <div className="w-full h-full bg-[#E9E5DD]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <h2 className="font-serif text-xl md:text-2xl font-normal">
                      {cat.name}
                    </h2>
                  </div>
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
              No published men&apos;s pieces yet.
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
