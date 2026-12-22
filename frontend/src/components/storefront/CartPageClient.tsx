"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice } from "@/lib/utils";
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
      <div className="py-24 text-center text-xs uppercase tracking-[0.22em] text-[#B8B1A5]">
        Loading Shopping Bag...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-24 px-4 text-center space-y-5">
        <ShoppingBag className="w-12 h-12 mx-auto text-[#B8B1A5]" />
        <h1 className="font-serif text-3xl md:text-4xl font-normal">Your Shopping Bag is Empty</h1>
        <p className="text-sm text-[#171717]/65 max-w-md mx-auto">
          Discover our men&apos;s and women&apos;s collections and add pieces to your bag for effortless WhatsApp checkout.
        </p>
        <div className="flex justify-center gap-4 pt-2">
          <Link
            href="/women"
            className="bg-[#171717] text-white px-7 py-3.5 text-xs uppercase tracking-[0.2em]"
          >
            Shop Women
          </Link>
          <Link
            href="/men"
            className="border border-[#171717] px-7 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#171717] hover:text-white transition"
          >
            Shop Men
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 md:py-16">
      <div className="border-b border-[#171717]/10 pb-6 mb-10 flex items-end justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#B8B1A5]">POPLABELS Bag</p>
          <h1 className="font-serif text-3xl md:text-4xl font-normal mt-1">
            Shopping Bag ({items.reduce((a, i) => a + i.quantity, 0)})
          </h1>
        </div>
        <Link
          href="/women"
          className="text-xs uppercase tracking-[0.18em] text-[#171717]/70 hover:text-[#171717]"
        >
          Continue Browsing
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 space-y-6">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.size}-${item.colour}`}
              className="flex gap-4 sm:gap-6 pb-6 border-b border-[#F5F3EF]"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative w-24 h-32 sm:w-28 sm:h-36 bg-[#F5F3EF] shrink-0 overflow-hidden"
              >
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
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
                      className="font-serif text-xl hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#B8B1A5]">
                      SKU: {item.sku} • Size: {item.size} • Colour: {item.colour}
                    </p>
                    <p className="text-sm font-medium pt-1">
                      {formatPrice(item.effectivePrice, currency)}
                    </p>
                    {!item.inStock && (
                      <p className="inline-flex items-center gap-1.5 text-xs text-rose-600 pt-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        This item is currently out of stock. Please remove it to checkout.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.size, item.colour)}
                    className="p-2 text-[#B8B1A5] hover:text-rose-600 transition"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <div className="inline-flex items-center border border-[#171717]/20">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.productId, item.size, item.colour, item.quantity - 1)
                      }
                      className="p-2 hover:bg-[#F5F3EF]"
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
                      className="p-2 hover:bg-[#F5F3EF]"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-sm font-medium">
                    {formatPrice((parseFloat(item.effectivePrice) || 0) * item.quantity, currency)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-[#F5F3EF] p-6 sm:p-8 space-y-5 sticky top-28">
            <h2 className="text-xs uppercase tracking-[0.22em] font-medium border-b border-[#171717]/10 pb-3">
              Bag Summary
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#171717]/70">Subtotal</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between font-medium text-base pt-2 border-t border-[#171717]/10">
                <span>Total</span>
                <span>{formatPrice(subtotal, currency)}</span>
              </div>
            </div>

            {hasOutOfStock ? (
              <p className="text-xs text-rose-600">
                Remove out-of-stock items before proceeding to checkout.
              </p>
            ) : (
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 bg-[#171717] text-white py-4 text-xs uppercase tracking-[0.22em] hover:bg-[#171717]/85 transition"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <p className="text-[11px] text-[#171717]/60 leading-relaxed">
              No online payment required. Your order enquiry will be sent directly to our POPLABELS WhatsApp concierge.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
