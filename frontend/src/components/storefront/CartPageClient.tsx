"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice, optimizeCloudinaryUrl } from "@/lib/utils";
import { StorefrontImage } from "./StorefrontImage";
import { useCart } from "./CartProvider";

export function CartPageClient({ currency = "INR" }: { currency?: string }) {
  const {
    items,
    hydrated,
    updateQuantity,
    removeItem,
    subtotal,
    hasOutOfStock,
    syncWithBackend,
  } = useCart();

  useEffect(() => {
    if (hydrated && items.length > 0) {
      syncWithBackend();
    }
  }, [hydrated]);

  if (!hydrated) {
    return (
      <div className="py-24 text-center text-xs uppercase tracking-[0.22em] text-[#313E60]">
        Loading Shopping Bag...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-24 px-4 text-center space-y-5">
        <ShoppingBag className="w-12 h-12 mx-auto text-[#313E60]" />
        <h1 className="font-serif text-3xl md:text-4xl font-normal text-[#030B18]">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-[#313E60] max-w-md mx-auto">
          Discover our men&apos;s collection and add pieces to your bag for effortless WhatsApp checkout.
        </p>
        <div className="flex justify-center gap-4 pt-2">
          <Link
            href="/men"
            className="bg-[#FE0032] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition"
          >
            Shop Men
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 md:py-16">
      <div className="border-b border-[#030B18]/15 pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#313E60]">POPLABELZ Bag</p>
          <h1 className="font-serif text-3xl md:text-4xl font-normal mt-1 text-[#030B18]">
            Shopping Bag ({items.reduce((a, i) => a + i.quantity, 0)})
          </h1>
        </div>
        <Link
          href="/men"
          className="text-xs uppercase tracking-[0.18em] text-[#313E60] hover:text-[#FE0032] transition"
        >
          Continue Browsing
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}-${item.colour}`}
              className="flex gap-4 sm:gap-6 pb-6 border-b border-[#030B18]/10"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative w-24 h-32 sm:w-28 sm:h-36 bg-white border border-[#030B18]/10 shrink-0 overflow-hidden"
              >
                {item.imageUrl && (
                  <StorefrontImage
                    src={optimizeCloudinaryUrl(item.imageUrl, 220)}
                    alt={item.name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                )}
              </Link>

              <div className="flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-xl text-[#030B18] hover:text-[#FE0032] transition"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#313E60]">
                      SKU: {item.sku} • Size: {item.size} • Colour: {item.colour}
                    </p>
                    <p className="text-sm font-medium pt-1 text-[#030B18]">
                      {formatPrice(item.effectivePrice, currency)}
                    </p>
                    {!item.inStock && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-[#FE0032] pt-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        This item is currently out of stock. Please remove it to checkout.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.size, item.colour)}
                    className="p-2 text-[#313E60] hover:text-[#FE0032] transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="inline-flex items-center border border-[#030B18]/20 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.colour, item.quantity - 1)
                      }
                      className="p-2 hover:bg-[#F5EAE4]"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-xs font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.colour, item.quantity + 1)
                      }
                      className="p-2 hover:bg-[#F5EAE4]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-semibold text-[#030B18]">
                    {formatPrice((parseFloat(item.effectivePrice) || 0) * item.quantity, currency)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#030B18]/15 p-6 sm:p-8 space-y-5 sticky top-28">
            <h2 className="text-xs uppercase tracking-[0.22em] font-medium text-[#030B18] border-b border-[#030B18]/10 pb-3">
              Bag Summary
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#313E60]">Subtotal</span>
                <span className="text-[#030B18]">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-[#030B18]/10 text-[#030B18]">
                <span>Total</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
            </div>

            {hasOutOfStock ? (
              <p className="text-xs text-[#FE0032]">
                Remove out-of-stock items before proceeding to checkout.
              </p>
            ) : (
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-[#FE0032] text-white py-4 text-xs uppercase tracking-[0.22em] hover:bg-[#FE0032]/90 transition"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <p className="text-[11px] text-[#313E60] leading-relaxed">
              No online payment required. Your order enquiry will be sent directly to our POPLABELZ WhatsApp concierge.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
