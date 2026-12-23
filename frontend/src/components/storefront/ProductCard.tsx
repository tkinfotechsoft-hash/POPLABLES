"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StorefrontImage } from "./StorefrontImage";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Check, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn, formatPrice, optimizeCloudinaryUrl } from "@/lib/utils";
import { useCart } from "./CartProvider";

const WISHLIST_KEY = "poplabels_wishlist";

export function ProductCard({
  product,
  currency = "INR",
}: {
  product: Product;
  currency?: string;
}) {
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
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

  const primaryUrl = product.primary_image?.image_url || product.images?.[0]?.image_url || "";
  const secondaryImg = product.images?.find((img) => img.image_url !== primaryUrl);
  const hasDiscount = product.offer_price !== null && product.discount_percentage > 0;
  const sizes = product.available_sizes || [];

  const handleQuickAdd = (e: React.MouseEvent, chosenSize?: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.in_stock) return;
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      slug: product.slug,
      imageUrl: primaryUrl,
      size: chosenSize || sizes[0] || "Standard",
      colour: product.available_colours?.[0]?.colour || "Default",
      quantity: 1,
      regularPrice: product.regular_price,
      offerPrice: product.offer_price,
      effectivePrice: product.effective_price,
      inStock: product.in_stock,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.in_stock) return;
    addItem(
      {
        productId: product.id,
        name: product.name,
        sku: product.sku,
        slug: product.slug,
        imageUrl: primaryUrl,
        size: sizes[0] || "Standard",
        colour: product.available_colours?.[0]?.colour || "Default",
        quantity: 1,
        regularPrice: product.regular_price,
        offerPrice: product.offer_price,
        effectivePrice: product.effective_price,
        inStock: product.in_stock,
      },
      { openDrawer: false }
    );
    router.push("/checkout");
  };

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHasHovered(true)}
      onFocus={() => setHasHovered(true)}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[3/4] bg-white border border-[#030B18]/10 overflow-hidden"
      >
        {primaryUrl ? (
          <>
            <StorefrontImage
              src={optimizeCloudinaryUrl(primaryUrl, 600)}
              alt={product.primary_image?.alt_text || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-700 ease-out group-hover:scale-105",
                secondaryImg && "group-hover:opacity-0"
              )}
            />
            {secondaryImg && hasHovered && (
              <StorefrontImage
                src={optimizeCloudinaryUrl(secondaryImg.image_url, 600)}
                alt={secondaryImg.alt_text || product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                wrapperClassName="absolute inset-0"
                className="object-cover opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700 ease-out"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[11px] uppercase tracking-[0.2em] text-[#313E60]">
            No Image
          </div>
        )}

        {/* Top-left editorial badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {!product.in_stock && (
            <span className="bg-[#030B18]/90 text-white text-[9px] tracking-[0.2em] uppercase px-2.5 py-1">
              Sold Out
            </span>
          )}
          {hasDiscount && (
            <span className="bg-[#FE0032] text-white text-[9px] tracking-[0.2em] uppercase px-2.5 py-1">
              -{product.discount_percentage}%
            </span>
          )}
          {product.is_new_arrival && (
            <span className="bg-[#313E60] text-[#F5EAE4] text-[9px] tracking-[0.2em] uppercase px-2.5 py-1">
              New
            </span>
          )}
        </div>

        {/* Top-right wishlist */}
        <motion.button
          type="button"
          onClick={toggleWishlist}
          whileTap={{ scale: 0.85 }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 z-10 p-2 bg-[#F5EAE4]/90 backdrop-blur-sm hover:bg-white transition text-[#030B18]"
        >
          <motion.span
            key={wishlisted ? "liked" : "unliked"}
            initial={{ scale: 0.75 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 450, damping: 18 }}
            className="block"
          >
            <Heart className={cn("w-3.5 h-3.5 transition-colors", wishlisted && "fill-[#FE0032] text-[#FE0032]")} />
          </motion.span>
        </motion.button>

        {/* Mobile 1-tap Add to Bag */}
        {product.in_stock && (
          <button
            type="button"
            onClick={(e) => handleQuickAdd(e)}
            aria-label="Add to bag"
            className="md:hidden absolute bottom-2.5 right-2.5 z-10 p-2.5 bg-[#030B18] text-white shadow-sm active:scale-95 transition"
          >
            {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* Desktop Hover Quick-Add / Quick-Size Bar */}
        <div className="hidden md:block absolute inset-x-0 bottom-0 z-10 bg-white/95 backdrop-blur-md border-t border-[#030B18]/10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          {!product.in_stock ? (
            <div className="py-2.5 text-center text-[10px] uppercase tracking-[0.22em] text-[#313E60]">
              Currently Unavailable
            </div>
          ) : sizes.length > 0 ? (
            <div className="px-3 py-2.5 space-y-1.5">
              <p className="text-[9px] uppercase tracking-[0.22em] text-[#313E60] text-center">
                {justAdded ? "Added to Bag" : "Quick Add Size"}
              </p>
              <div className="flex items-center justify-center flex-wrap gap-1">
                {sizes.slice(0, 6).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => handleQuickAdd(e, sz)}
                    className="min-w-[28px] px-2 py-1 text-[10px] uppercase tracking-wider text-[#030B18] hover:bg-[#FE0032] hover:text-white transition"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => handleQuickAdd(e)}
              className="w-full py-2.5 px-3 flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#030B18] hover:bg-[#FE0032] hover:text-white transition"
            >
              {justAdded ? <Check className="w-3 h-3" /> : <ShoppingBag className="w-3 h-3" />}
              <span>{justAdded ? "Added" : "Add to Bag"}</span>
            </button>
          )}
        </div>
      </Link>

      {/* Editorial Product Meta */}
      <div className="pt-3.5 space-y-1">
        {product.category_name && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-[#313E60]">
            {product.category_name}
          </p>
        )}

        <Link
          href={`/products/${product.slug}`}
          className="block text-xs sm:text-sm font-medium tracking-wide text-[#030B18] hover:text-[#FE0032] transition line-clamp-1"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline gap-2 pt-0.5 text-xs sm:text-sm">
          <span className="font-semibold text-[#030B18]">
            {formatPrice(product.effective_price, currency)}
          </span>
          {hasDiscount && (
            <span className="text-[#313E60] line-through text-xs">
              {formatPrice(product.regular_price, currency)}
            </span>
          )}
        </div>

        {product.available_colours && product.available_colours.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1.5">
            {product.available_colours.slice(0, 5).map((c) => (
              <span
                key={c.colour}
                title={c.colour}
                className="w-3 h-3 rounded-full border border-[#030B18]/25 ring-1 ring-transparent hover:ring-[#313E60] transition"
                style={{ backgroundColor: c.colour_hex || "#030B18" }}
              />
            ))}
            {product.available_colours.length > 5 && (
              <span className="text-[10px] text-[#313E60]">
                +{product.available_colours.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Add to Cart & Buy Now Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-3">
          <button
            type="button"
            disabled={!product.in_stock}
            onClick={(e) => handleQuickAdd(e)}
            className="group/add relative overflow-hidden border border-[#030B18] bg-white py-2 px-2 text-[10px] uppercase tracking-[0.14em] text-[#030B18] hover:text-white active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-300 truncate"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[#030B18] -translate-x-full group-hover/add:translate-x-0 transition-transform duration-300 ease-out"
            />
            <span className="relative z-10 inline-flex items-center justify-center gap-1">
              {justAdded ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Added</span>
                </>
              ) : (
                <span>Add to Cart</span>
              )}
            </span>
          </button>
          <button
            type="button"
            disabled={!product.in_stock}
            onClick={handleBuyNow}
            className="bg-[#FE0032] text-white py-2 px-2 text-[10px] uppercase tracking-[0.14em] hover:bg-[#FE0032]/90 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-4px_rgba(254,0,50,0.45)] active:scale-[0.97] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 truncate"
          >
            {product.in_stock ? "Buy Now" : "Sold Out"}
          </button>
        </div>
      </div>
    </article>
  );
}
