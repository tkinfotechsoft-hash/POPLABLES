"use client";

import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "./CartProvider";

export function CartDrawer({ currency = "INR" }: { currency?: string }) {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
    hasOutOfStock,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px] animate-fade"
        onClick={closeDrawer}
      />

      {/* Drawer */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl animate-drawer">
        <div className="px-6 h-16 border-b border-[#171717]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4" />
            <h2 className="text-xs uppercase tracking-[0.22em] font-medium">
              Shopping Bag ({items.reduce((a, i) => a + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 text-[#171717]/70 hover:text-[#171717]"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <ShoppingBag className="w-10 h-10 text-[#B8B1A5]" />
              <div className="space-y-1">
                <p className="font-serif text-2xl">Your bag is empty</p>
                <p className="text-xs text-[#171717]/60">
                  Explore our curated collections to add pieces to your bag.
                </p>
              </div>
              <Link
                href="/men"
                onClick={closeDrawer}
                className="bg-[#171717] text-white px-6 py-3 text-[11px] uppercase tracking-[0.2em]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colour}`}
                className="flex gap-4 pb-5 border-b border-[#F5F3EF]"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={closeDrawer}
                  className="relative w-20 h-26 bg-[#F5F3EF] shrink-0 overflow-hidden"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  )}
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-xs font-medium tracking-wide line-clamp-1 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size, item.colour)}
                        className="text-[#B8B1A5] hover:text-rose-600 transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#171717]/60 mt-0.5">
                      {item.size} • {item.colour}
                    </p>
                    <p className="text-xs font-medium mt-1">
                      {formatPrice(item.effectivePrice, currency)}
                    </p>
                    {!item.inStock && (
                      <p className="inline-flex items-center gap-1 text-[10px] text-rose-600 uppercase tracking-wider mt-1">
                        <AlertTriangle className="w-3 h-3" /> Out of Stock
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#171717]/20">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.size, item.colour, item.quantity - 1)
                        }
                        className="p-1.5 hover:bg-[#F5F3EF]"
                        aria-label="Decrease"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.size, item.colour, item.quantity + 1)
                        }
                        className="p-1.5 hover:bg-[#F5F3EF]"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-medium">
                      {formatPrice(
                        (parseFloat(item.effectivePrice) || 0) * item.quantity,
                        currency
                      )}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#171717]/10 p-6 bg-[#F5F3EF]/60 space-y-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
              <span className="text-[#171717]/70">Subtotal</span>
              <span className="text-sm font-medium">{formatPrice(subtotal, currency)}</span>
            </div>
            {hasOutOfStock && (
              <p className="text-[11px] text-rose-600">
                Please remove out-of-stock items before proceeding to checkout.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="border border-[#171717] py-3 text-center text-[11px] uppercase tracking-[0.2em] hover:bg-white transition"
              >
                View Bag
              </Link>
              <Link
                href={hasOutOfStock ? "/cart" : "/checkout"}
                onClick={closeDrawer}
                className="bg-[#171717] text-white py-3 text-center text-[11px] uppercase tracking-[0.2em] hover:bg-[#171717]/85 transition"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
