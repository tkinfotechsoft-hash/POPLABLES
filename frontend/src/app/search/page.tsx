import type { Metadata } from "next";
import { Search } from "lucide-react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { getPublicProducts, getPublicSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search Catalogue",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string }>;
}) {
  const { q = "", gender = "" } = await searchParams;
  const [settings, products] = await Promise.all([
    getPublicSettings(),
    getPublicProducts({
      search: q.trim() || undefined,
      gender: gender || undefined,
      page_size: 40,
    }),
  ]);

  return (
    <StorefrontShell settings={settings}>
      <section className="bg-[#F5F3EF] py-14 md:py-18 border-b border-[#171717]/10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
          <h1 className="font-serif text-3xl md:text-5xl font-normal">
            {q ? `Results for “${q}”` : "Search Catalogue"}
          </h1>
          <form action="/search" method="GET" className="max-w-xl flex items-center gap-3 border-b border-[#171717] pb-2.5">
            <Search className="w-4 h-4 text-[#171717]/60" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search by product name, SKU, or category..."
              className="w-full bg-transparent text-sm focus:outline-none"
            />
            <button
              type="submit"
              className="text-xs uppercase tracking-[0.2em] font-medium hover:opacity-70"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="py-12 md:py-16 max-w-[1440px] mx-auto px-4 sm:px-8">
        {products.results.length === 0 ? (
          <div className="py-20 text-center space-y-2">
            <p className="font-serif text-2xl">No matching pieces found.</p>
            <p className="text-sm text-[#171717]/60">
              Try searching for a different garment, category, or SKU.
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
