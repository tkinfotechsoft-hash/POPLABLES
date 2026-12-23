import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicCategories, getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getPublicCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Category" };
  return {
    title: `${cat.name} (${cat.gender.toUpperCase()})`,
    description: cat.description || `Shop ${cat.name} at POPLABELZ.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, categories, products] = await Promise.all([
    getPublicSettings(),
    getPublicCategories(),
    getPublicProducts({ category: slug, page_size: 40 }),
  ]);

  const category = categories.find((c) => c.slug === slug);
  if (!category && products.results.length === 0) {
    notFound();
  }

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#313E60] text-[#F5EAE4] py-14 md:py-20 border-b border-[#030B18]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-3">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#F5EAE4]/75">
            {category?.gender || "Collection"}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-white">
            {category?.name || slug}
          </h1>
          {category?.description && (
            <p className="text-sm text-[#F5EAE4]/80 max-w-xl">{category.description}</p>
          )}
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {products.results.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-serif text-2xl">No products in this category yet.</p>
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
