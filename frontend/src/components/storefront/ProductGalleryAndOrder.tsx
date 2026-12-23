"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { StorefrontImage } from "./StorefrontImage";
import { AnimatePresence, motion } from "motion/react";
import { Check, Minus, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import { EDITORIAL_EASE } from "@/lib/motion";
import type { Product, StoreSettings } from "@/lib/types";
import { cn, formatPrice, optimizeCloudinaryUrl } from "@/lib/utils";
import { AnimatedButton } from "../motion/AnimatedButton";
import { CartFeedback } from "../motion/CartFeedback";
import { useCart } from "./CartProvider";

export function ProductGalleryAndOrder({
  product,
  settings,
}: {
  product: Product;
  settings: StoreSettings;
}) {
  const orderedImages = useMemo(() => {
    const imgs = [...(product.images || [])];
    imgs.sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order);
    return imgs;
  }, [product.images]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    (product.variants || []).forEach((v) => {
      if (v.is_available) set.add(v.size);
    });
    return Array.from(set);
  }, [product.variants]);

  const availableColours = useMemo(() => {
    const map = new Map<string, string>();
    (product.variants || []).forEach((v) => {
      if (v.is_available && !map.has(v.colour)) {
        map.set(v.colour, v.colour_hex || "#171717");
      }
    });
    return Array.from(map.entries()).map(([colour, colour_hex]) => ({ colour, colour_hex }));
  }, [product.variants]);

  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || "Standard");
  const [selectedColour, setSelectedColour] = useState<string>(
    availableColours[0]?.colour || "Default"
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();

  const hasDiscount = product.offer_price !== null && product.discount_percentage > 0;
  const formattedEffectivePrice = formatPrice(product.effective_price, settings.currency);

  const handleAddToBag = () => {
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      slug: product.slug,
      imageUrl: orderedImages[0]?.image_url || "",
      size: selectedSize,
      colour: selectedColour,
      quantity,
      regularPrice: product.regular_price,
      offerPrice: product.offer_price,
      effectivePrice: product.effective_price,
      inStock: product.in_stock,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const activeImg = orderedImages[activeImageIdx];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 md:py-14">
      {/* Breadcrumb */}
      <nav className="text-[11px] uppercase tracking-[0.2em] text-[#313E60] mb-8 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#FE0032] transition">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${product.gender}`} className="hover:text-[#FE0032] transition">
          {product.gender}
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category_slug}`} className="hover:text-[#FE0032] transition">
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-[#030B18] font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 animate-editorial">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse md:flex-row gap-4">
          {orderedImages.length > 1 && (
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible md:w-20 shrink-0">
              {orderedImages.map((img, idx) => (
                <button
                  key={img.id || img.public_id || idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={cn(
                    "relative w-16 h-20 md:w-20 md:h-24 bg-white shrink-0 overflow-hidden border transition",
                    activeImageIdx === idx ? "border-[#030B18]" : "border-[#030B18]/15 opacity-65 hover:opacity-100"
                  )}
                >
                  <StorefrontImage
                    src={optimizeCloudinaryUrl(img.image_url, 180)}
                    alt={img.alt_text || product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 aspect-[3/4] bg-white border border-[#030B18]/10 overflow-hidden">
            {activeImg ? (
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeImg.image_url}
                  initial={{ opacity: 0.7, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.7 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  className="absolute inset-0"
                >
                  <StorefrontImage
                    src={optimizeCloudinaryUrl(activeImg.image_url, 1100)}
                    alt={activeImg.alt_text || product.name}
                    fill
                    priority
                    fetchPriority="high"
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#313E60]">
                No Product Image
              </div>
            )}
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-[#FE0032] text-white text-[11px] uppercase tracking-[0.2em] px-3 py-1.5">
                Save {product.discount_percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Info & Add to Cart */}
        <div className="lg:col-span-5 space-y-7 lg:sticky lg:top-28 self-start">
          <div className="space-y-2 border-b border-[#030B18]/15 pb-6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#313E60]">
              <span>{product.category_name}</span>
              <span>SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#030B18]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-xl sm:text-2xl font-semibold text-[#030B18]">
                {formattedEffectivePrice}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#313E60] line-through">
                    {formatPrice(product.regular_price, settings.currency)}
                  </span>
                  <span className="text-xs uppercase tracking-[0.16em] text-white bg-[#FE0032] px-2.5 py-0.5">
                    -{product.discount_percentage}%
                  </span>
                </>
              )}
            </div>

            <div className="pt-1">
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#313E60]">
                  <Check className="w-3.5 h-3.5 text-[#030B18]" />
                  In Stock — Ready to Order
                </span>
              ) : (
                <span className="text-xs uppercase tracking-[0.16em] text-[#FE0032]">
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Colour Selector */}
          {availableColours.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                <span className="text-[#313E60]">Colour</span>
                <span className="font-medium text-[#030B18]">{selectedColour}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {availableColours.map((c) => (
                  <button
                    key={c.colour}
                    type="button"
                    onClick={() => setSelectedColour(c.colour)}
                    className={cn(
                      "flex items-center gap-2 px-3.5 py-2 border text-xs uppercase tracking-wider transition",
                      selectedColour === c.colour
                        ? "border-[#030B18] bg-[#030B18] text-white"
                        : "border-[#313E60]/30 bg-white text-[#030B18] hover:border-[#030B18]"
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/40"
                      style={{ backgroundColor: c.colour_hex }}
                    />
                    <span>{c.colour}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {availableSizes.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                <span className="text-[#313E60]">Size</span>
                <span className="font-medium text-[#030B18]">{selectedSize}</span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {availableSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "py-2.5 text-xs uppercase tracking-[0.16em] border transition",
                      selectedSize === size
                        ? "border-[#030B18] bg-[#030B18] text-white"
                        : "border-[#313E60]/30 bg-white text-[#030B18] hover:border-[#030B18]"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-3">
            <span className="block text-xs uppercase tracking-[0.18em] text-[#313E60]">
              Quantity
            </span>
            <div className="inline-flex items-center border border-[#030B18]/25 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-[#F5EAE4] transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-12 text-center text-sm font-medium text-[#030B18]">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="p-3 hover:bg-[#F5EAE4] transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Add to Cart Button */}
          <div className="pt-2 space-y-3">
            <AnimatedButton
              type="button"
              variant="primary"
              disabled={!product.in_stock}
              confirmed={justAdded}
              confirmedLabel="Added to Cart"
              onClick={handleAddToBag}
              className="w-full py-4 px-6"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.in_stock ? "Add to Cart" : "Currently Unavailable"}</span>
            </AnimatedButton>

            <div className="flex items-center justify-center min-h-[18px]">
              <CartFeedback visible={justAdded} label="Added to your shopping bag" />
            </div>

            <p className="text-[11px] text-[#313E60] text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Direct concierge confirmation • No online payment required
            </p>
          </div>

          {/* Description & Details */}
          {product.description && (
            <div className="border-t border-[#030B18]/15 pt-6 space-y-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
                Editorial Notes
              </h2>
              <p className="text-sm text-[#030B18]/80 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {product.fabric_care && (
            <div className="border-t border-[#030B18]/15 pt-6 space-y-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#030B18]">
                Composition &amp; Care
              </h2>
              <p className="text-sm text-[#030B18]/80 leading-relaxed whitespace-pre-line">
                {product.fabric_care}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
