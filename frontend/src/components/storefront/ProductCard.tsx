"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";
import { useCart } from "./CartProvider";

const WISHLIST_KEY = "poplabels_wishlist";

export function ProductCard({
  product,
  currency = "INR",
}: {
  product: Product;
  currency?: string;
}) {
  const [wishlisted, setWishlisted] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      if (raw) {
        const list = JSON.parse(raw) as string[];
        setWishlisted(list.includes(product.id));
      }
    } catch {
      // ignore storage error
    }
  }, [product.id]);

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      const next = list.includes(product.id)
        ? list.filter((id) => id !== product.id)
        : [...list, product.id];
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
      setWishlisted(next.includes(product.id));
    } catch {
      // ignore
    }
  };

  const imgUrl = product.primary_image?.image_url || product.images?.[0]?.image_url;
  const hasDiscount = product.offer_price !== null && product.discount_percentage > 0;

  return (
    <article className="group flex flex-col">
      <Link href={`/products/${product.slug}`} className="relative block aspect-[3/4] bg-[#F5F3EF] overflow-hidden">
        {imgUrl ? (
          <Image
            src={imgUrl}
            alt={product.primary_image?.alt_text || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5]">
            No Image
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {hasDiscount && (
            <span className="bg-[#171717] text-white text-[10px] tracking-[0.18em] uppercase px-2.5 py-1">
              -{product.discount_percentage}%
            </span>
          )}
          {product.is_new_arrival && (
            <span className="bg-white/95 text-[#171717] text-[10px] tracking-[0.18em] uppercase px-2.5 py-1">
              New
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={toggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white transition text-[#171717]"
        >
          <Heart className={cn("w-3.5 h-3.5", wishlisted && "fill-[#171717]")} />
        </button>

        {/* Quick action bar */}
        <div className="hidden md:flex absolute inset-x-0 bottom-0 bg-white/95 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 border-t border-[#171717]/10">
          <button
            type="button"
            disabled={!product.in_stock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              addItem({
                productId: product.id,
                name: product.name,
                sku: product.sku,
                slug: product.slug,
                imageUrl: imgUrl || "",
                size: product.available_sizes?.[0] || "Standard",
                colour: product.available_colours?.[0]?.colour || "Default",
                quantity: 1,
                regularPrice: product.regular_price,
                offerPrice: product.offer_price,
                effectivePrice: product.effective_price,
                inStock: product.in_stock,
              });
            }}
            className="w-full py-2.5 px-3 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#171717] hover:bg-[#171717] hover:text-white disabled:opacity-45 disabled:cursor-not-allowed transition"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{product.in_stock ? "Add to Bag" : "Out of Stock"}</span>
          </button>
        </div>
      </Link>

      <div className="pt-3.5 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="text-xs sm:text-sm font-normal tracking-wide text-[#171717] hover:opacity-70 transition line-clamp-1"
          >
            {product.name}
          </Link>
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="font-medium text-[#171717]">
            {formatPrice(product.effective_price, currency)}
          </span>
          {hasDiscount && (
            <span className="text-[#B8B1A5] line-through text-xs">
              {formatPrice(product.regular_price, currency)}
            </span>
          )}
        </div>

        {product.available_colours && product.available_colours.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.available_colours.slice(0, 5).map((c) => (
              <span
                key={c.colour}
                title={c.colour}
                className="w-3 h-3 rounded-full border border-[#171717]/20"
                style={{ backgroundColor: c.colour_hex || "#171717" }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
