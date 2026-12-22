import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

export function ProductGridSection({
  title,
  eyebrow,
  products,
  viewAllHref,
  currency = "INR",
  bgIvory = false,
}: {
  title: string;
  eyebrow?: string;
  products: Product[];
  viewAllHref?: string;
  currency?: string;
  bgIvory?: boolean;
}) {
  if (!products.length) return null;

  return (
    <section className={bgIvory ? "bg-[#F5F3EF] py-16 md:py-24" : "bg-white py-16 md:py-24"}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
          <div className="space-y-2">
            {eyebrow && (
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#B8B1A5]">
                {eyebrow}
              </p>
            )}
            <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#171717]">
              {title}
            </h2>
          </div>

          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#171717] hover:text-[#B8B1A5] transition"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
          {products.map((product, idx) => (
            <div
              key={product.id}
              className="animate-editorial"
              style={{ animationDelay: `${Math.min(idx, 7) * 55}ms` }}
            >
              <ProductCard product={product} currency={currency} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
