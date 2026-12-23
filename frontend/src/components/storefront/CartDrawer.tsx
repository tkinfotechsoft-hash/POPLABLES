"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { EDITORIAL_EASE } from "@/lib/motion";
import { formatPrice, optimizeCloudinaryUrl } from "@/lib/utils";
import { StorefrontImage } from "./StorefrontImage";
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

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={closeDrawer}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            className="relative z-10 w-full max-w-md bg-[#F5EAE4] text-[#030B18] h-full flex flex-col shadow-2xl"
          >
        <div className="px-6 h-16 bg-[#030B18] text-[#F5EAE4] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#FE0032]" />
            <h2 className="text-xs uppercase tracking-[0.22em] font-medium">
              Shopping Bag ({items.reduce((a, i) => a + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="p-1.5 text-[#F5EAE4]/70 hover:text-white"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
              <ShoppingBag className="w-10 h-10 text-[#313E60]" />
              <div className="space-y-1">
                <p className="font-serif text-2xl text-[#030B18]">Your bag is empty</p>
                <p className="text-xs text-[#313E60]">
                  Explore our curated collections to add pieces to your bag.
                </p>
              </div>
              <Link
                href="/men"
                onClick={closeDrawer}
                className="bg-[#FE0032] text-white px-6 py-3 text-[11px] uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.colour}`}
                className="flex gap-4 pb-5 border-b border-[#030B18]/10"
              >
                <Link
                  href={`/products/${item.slug}`}
                  onClick={closeDrawer}
                  className="relative w-20 h-26 bg-white border border-[#030B18]/10 shrink-0 overflow-hidden"
                >
                  {item.imageUrl && (
                    <StorefrontImage
                      src={optimizeCloudinaryUrl(item.imageUrl, 200)}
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
                        className="text-[#313E60] hover:text-[#FE0032] transition"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-[#313E60] mt-0.5">
                      {item.size} • {item.colour}
                    </p>
                    <p className="text-xs font-medium mt-1 text-[#030B18]">
                      {formatPrice(item.effectivePrice, currency)}
                    </p>
                    {!item.inStock && (
                      <p className="inline-flex items-center gap-1 text-[10px] text-[#FE0032] uppercase tracking-wider mt-1">
                        <AlertTriangle className="w-3 h-3" /> Out of Stock
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#030B18]/20 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.size, item.colour, item.quantity - 1)
                        }
                        className="p-1.5 hover:bg-[#F5EAE4]"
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
                        className="p-1.5 hover:bg-[#F5EAE4]"
                        aria-label="Increase"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs font-semibold text-[#030B18]">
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
          <div className="border-t border-[#030B18]/15 p-6 bg-white space-y-4">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em]">
              <span className="text-[#313E60]">Subtotal</span>
              <span className="text-sm font-semibold text-[#030B18]">{formatPrice(subtotal, currency)}</span>
            </div>
            {hasOutOfStock && (
              <p className="text-[11px] text-[#FE0032]">
                Please remove out-of-stock items before proceeding to checkout.
              </p>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="border border-[#030B18] text-[#030B18] py-3 text-center text-[11px] uppercase tracking-[0.2em] hover:bg-[#030B18] hover:text-white transition"
              >
                View Bag
              </Link>
              <Link
                href={hasOutOfStock ? "/cart" : "/checkout"}
                onClick={closeDrawer}
                className="bg-[#FE0032] text-white py-3 text-center text-[11px] uppercase tracking-[0.2em] hover:bg-[#FE0032]/90 transition"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
