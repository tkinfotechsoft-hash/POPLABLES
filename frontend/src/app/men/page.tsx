import type { Metadata } from "next";
import Link from "next/link";
import { StorefrontImage } from "@/components/storefront/StorefrontImage";
import { SectionReveal } from "@/components/motion/SectionReveal";
import { StaggerContainer, StaggerItem } from "@/components/motion/StaggerContainer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicCategories, getPublicProducts, getPublicSettings } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/utils";

export const revalidate = 15;

export const metadata: Metadata = {
  title: "Men's Collection",
  description: "Explore POPLABELZ Men's tailored shirts, trousers, jackets, and contemporary essentials.",
};

export default async function MensCollectionPage() {
  const [settings, categories, products] = await Promise.all([
    getPublicSettings(),
    getPublicCategories("men"),
    getPublicProducts({ gender: "men", page_size: 40 }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <SectionReveal className="bg-[#313E60] text-[#F5EAE4] py-14 md:py-20 border-b border-[#030B18]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#F5EAE4]/75">
            POPLABELZ Menswear
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-white">
            Men&apos;s Collection
          </h1>
          {categories.length > 0 && (
            <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 pt-6">
              {categories.map((cat) => (
                <StaggerItem key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="group relative aspect-[3/4] bg-[#030B18] overflow-hidden block"
                  >
                    {cat.image_url ? (
                      <StorefrontImage
                        src={optimizeCloudinaryUrl(cat.image_url, 600)}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 25vw"
                        shimmerTone="dark"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-[#030B18]/50" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030B18]/80 via-[#030B18]/20 to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-white transition-transform duration-300 group-hover:-translate-y-1">
                      <h2 className="font-serif text-xl md:text-2xl font-normal">
                        {cat.name}
                      </h2>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </SectionReveal>

      <SectionReveal className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {products.results.length === 0 ? (
          <div className="py-20 text-center space-y-3">
            <p className="font-serif text-2xl text-[#030B18]">
              No published men&apos;s pieces yet.
            </p>
            <p className="text-sm text-[#313E60]">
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
      </SectionReveal>
    </StorefrontShell>
  );
}
