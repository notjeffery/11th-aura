import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { naira } from "./format";

export type CartItem = {
  variantId: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  sizeMl: number;
  priceKobo: number;
  quantity: number;
};

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

export const MAX_QTY = 20;

// Saved in the browser, so the bag survives refreshes and closing the tab
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (item, quantity = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: s.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, ...item, quantity: Math.min(MAX_QTY, i.quantity + quantity) }
                  : i
              ),
            };
          }
          return { items: [...s.items, { ...item, quantity: Math.min(MAX_QTY, quantity) }] };
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          items:
            quantity <= 0
              ? s.items.filter((i) => i.variantId !== variantId)
              : s.items.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i)),
        })),
      remove: (variantId) => set((s) => ({ items: s.items.filter((i) => i.variantId !== variantId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "11a-cart", version: 1 }
  )
);

export function cartCount(items: CartItem[]) {
  return items.reduce((n, i) => n + i.quantity, 0);
}

export function cartSubtotal(items: CartItem[]) {
  return items.reduce((n, i) => n + i.priceKobo * i.quantity, 0);
}

export function cartWhatsAppMessage(items: CartItem[]) {
  const lines = items.map((i) => `- ${i.name} (${i.sizeMl}ml) x${i.quantity}: ${naira(i.priceKobo * i.quantity)}`);
  return ["Hi 11th Aura, I'd like to order:", ...lines, `Subtotal: ${naira(cartSubtotal(items))}`].join("\n");
}

// The bag lives in the browser, so wait until the page has loaded before showing it
export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}