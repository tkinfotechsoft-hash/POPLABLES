"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag } from "lucide-react";
import type { Product, StoreSettings } from "@/lib/types";
import { buildWhatsAppProductOrderUrl, cn, formatPrice } from "@/lib/utils";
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
  };

  const handleOrderWhatsApp = () => {
    const productUrl =
      typeof window !== "undefined"
        ? window.location.href
        : `${process.env.NEXT_PUBLIC_SITE_URL || "https://poplabels.vercel.app"}/products/${product.slug}`;

    const waUrl = buildWhatsAppProductOrderUrl({
      whatsappNumber: settings.whatsapp_number,
      productName: product.name,
      sku: product.sku,
      price: formattedEffectivePrice,
      size: selectedSize,
      colour: selectedColour,
      quantity,
      productUrl,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const activeImg = orderedImages[activeImageIdx];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 md:py-14">
      {/* Breadcrumb */}
      <nav className="text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5] mb-8 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#171717] transition">
          Home
        </Link>
        <span>/</span>
        <Link href={`/${product.gender}`} className="hover:text-[#171717] transition">
          {product.gender}
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category_slug}`} className="hover:text-[#171717] transition">
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-[#171717]">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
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
                    "relative w-16 h-20 md:w-20 md:h-24 bg-[#F5F3EF] shrink-0 overflow-hidden border transition",
                    activeImageIdx === idx ? "border-[#171717]" : "border-transparent opacity-65 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="relative flex-1 aspect-[3/4] bg-[#F5F3EF] overflow-hidden">
            {activeImg ? (
              <Image
                src={activeImg.image_url}
                alt={activeImg.alt_text || product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#B8B1A5]">
                No Product Image
              </div>
            )}
            {hasDiscount && (
              <span className="absolute top-4 left-4 bg-[#171717] text-white text-[11px] uppercase tracking-[0.2em] px-3 py-1.5">
                Save {product.discount_percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Right: Product Info & WhatsApp Order */}
        <div className="lg:col-span-5 space-y-7 lg:sticky lg:top-28 self-start">
          <div className="space-y-2 border-b border-[#171717]/10 pb-6">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-[#B8B1A5]">
              <span>{product.category_name}</span>
              <span>SKU: {product.sku}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#171717]">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-xl sm:text-2xl font-medium text-[#171717]">
                {formattedEffectivePrice}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-base text-[#B8B1A5] line-through">
                    {formatPrice(product.regular_price, settings.currency)}
                  </span>
                  <span className="text-xs uppercase tracking-[0.16em] text-[#171717] bg-[#F5F3EF] px-2 py-0.5">
                    -{product.discount_percentage}%
                  </span>
                </>
              )}
            </div>

            <div className="pt-1">
              {product.in_stock ? (
                <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-emerald-700">
                  <Check className="w-3.5 h-3.5" />
                  In Stock — Ready to Order
                </span>
              ) : (
                <span className="text-xs uppercase tracking-[0.16em] text-rose-700">
                  Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          {/* Colour Selector */}
          {availableColours.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                <span className="text-[#171717]/70">Colour</span>
                <span className="font-medium text-[#171717]">{selectedColour}</span>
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
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#171717]/20 text-[#171717] hover:border-[#171717]"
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
                <span className="text-[#171717]/70">Size</span>
                <span className="font-medium text-[#171717]">{selectedSize}</span>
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
                        ? "border-[#171717] bg-[#171717] text-white"
                        : "border-[#171717]/20 text-[#171717] hover:border-[#171717]"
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
            <span className="block text-xs uppercase tracking-[0.18em] text-[#171717]/70">
              Quantity
            </span>
            <div className="inline-flex items-center border border-[#171717]/25">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-[#F5F3EF] transition"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-12 text-center text-sm font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="p-3 hover:bg-[#F5F3EF] transition"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Add to Bag & WhatsApp Order Buttons */}
          <div className="pt-2 space-y-3">
            <button
              type="button"
              disabled={!product.in_stock}
              onClick={handleAddToBag}
              className="w-full flex items-center justify-center gap-3 bg-[#171717] text-white py-4 px-6 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/90 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.in_stock ? "Add to Cart" : "Currently Unavailable"}</span>
            </button>

            <button
              type="button"
              disabled={!product.in_stock}
              onClick={handleOrderWhatsApp}
              className="w-full flex items-center justify-center gap-3 border border-[#171717] text-[#171717] py-3.5 px-6 text-xs uppercase tracking-[0.22em] hover:bg-[#F5F3EF] disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order Single Item on WhatsApp</span>
            </button>
            <p className="text-[11px] text-[#171717]/60 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Direct concierge confirmation • No online payment required
            </p>
          </div>

          {/* Description & Details */}
          {product.description && (
            <div className="border-t border-[#171717]/10 pt-6 space-y-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#171717]">
                Editorial Notes
              </h2>
              <p className="text-sm text-[#171717]/80 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {product.fabric_care && (
            <div className="border-t border-[#171717]/10 pt-6 space-y-2">
              <h2 className="text-xs uppercase tracking-[0.2em] font-medium text-[#171717]">
                Composition &amp; Care
              </h2>
              <p className="text-sm text-[#171717]/80 leading-relaxed whitespace-pre-line">
                {product.fabric_care}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
