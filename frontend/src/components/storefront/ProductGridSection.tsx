import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ScrollReveal } from "../motion/ScrollReveal";
import { SectionReveal } from "../motion/SectionReveal";
import { StaggerContainer, StaggerItem } from "../motion/StaggerContainer";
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
    <SectionReveal
      className={
        bgIvory
          ? "bg-white/60 py-16 md:py-24 border-y border-[#030B18]/10"
          : "bg-[#F5EAE4] py-16 md:py-24"
      }
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <ScrollReveal variant="fadeUp">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
            <div className="space-y-2">
              {eyebrow && (
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#313E60]">
                  {eyebrow}
                </p>
              )}
              <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight text-[#030B18]">
                {title}
              </h2>
            </div>

            {viewAllHref && (
              <Link
                href={viewAllHref}
                className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#030B18] hover:text-[#FE0032] transition"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        </ScrollReveal>

        <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-12">
          {products.map((product) => (
            <StaggerItem key={product.id}>
              <ProductCard product={product} currency={currency} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </SectionReveal>
  );
}
