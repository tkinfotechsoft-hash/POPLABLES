"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { validateCartItems } from "@/lib/api";
import type { CartItem } from "@/lib/types";

const CART_STORAGE_KEY = "poplabels_cart_v1";

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (productId: string, size: string, colour: string, quantity: number) => void;
  removeItem: (productId: string, size: string, colour: string) => void;
  clearCart: () => void;
  syncWithBackend: () => Promise<void>;
  itemCount: number;
  subtotal: number;
  hasOutOfStock: boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function itemKey(productId: string, size: string, colour: string) {
  return `${productId}__${size}__${colour}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const addItem = useCallback((incoming: CartItem, options?: { openDrawer?: boolean }) => {
    if (!incoming.inStock) return;
    setItems((prev) => {
      const key = itemKey(incoming.productId, incoming.size, incoming.colour);
      const existing = prev.find((i) => itemKey(i.productId, i.size, i.colour) === key);
      if (existing) {
        return prev.map((i) =>
          itemKey(i.productId, i.size, i.colour) === key
            ? { ...i, quantity: Math.min(20, i.quantity + incoming.quantity) }
            : i
        );
      }
      return [...prev, incoming];
    });
    if (options?.openDrawer !== false) {
      setIsDrawerOpen(true);
    }
  }, []);

  const updateQuantity = useCallback(
    (productId: string, size: string, colour: string, quantity: number) => {
      const key = itemKey(productId, size, colour);
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => itemKey(i.productId, i.size, i.colour) !== key));
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.productId, i.size, i.colour) === key
            ? { ...i, quantity: Math.min(20, quantity) }
            : i
        )
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, size: string, colour: string) => {
    const key = itemKey(productId, size, colour);
    setItems((prev) => prev.filter((i) => itemKey(i.productId, i.size, i.colour) !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const syncWithBackend = useCallback(async () => {
    if (items.length === 0) return;
    try {
      const res = await validateCartItems(
        items.map((i) => ({
          product_id: i.productId,
          size: i.size,
          colour: i.colour,
          quantity: i.quantity,
        }))
      );
      setItems((prev) =>
        prev.map((current) => {
          const match = res.items.find(
            (v) =>
              v.product_id === current.productId &&
              v.size === current.size &&
              v.colour === current.colour
          );
          if (!match) return current;
          if (!match.exists) return { ...current, inStock: false };
          return {
            ...current,
            name: match.name || current.name,
            sku: match.sku || current.sku,
            slug: match.slug || current.slug,
            imageUrl: match.image_url || current.imageUrl,
            regularPrice: match.regular_price || current.regularPrice,
            offerPrice: match.offer_price ?? null,
            effectivePrice: match.effective_price || current.effectivePrice,
            inStock: match.in_stock,
          };
        })
      );
    } catch {
      // ignore transient network errors
    }
  }, [items]);

  const itemCount = useMemo(
    () => items.reduce((acc, item) => acc + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (acc, item) => acc + (parseFloat(item.effectivePrice) || 0) * item.quantity,
        0
      ),
    [items]
  );

  const hasOutOfStock = useMemo(() => items.some((i) => !i.inStock), [items]);

  const value: CartContextValue = {
    items,
    hydrated,
    isDrawerOpen,
    openDrawer: () => setIsDrawerOpen(true),
    closeDrawer: () => setIsDrawerOpen(false),
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    syncWithBackend,
    itemCount,
    subtotal,
    hasOutOfStock,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
