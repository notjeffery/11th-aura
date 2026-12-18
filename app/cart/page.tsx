import type { Metadata } from "next";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Your bag" };

export default function CartPage() {
  return (
    <main className="min-h-screen bg-ivory px-4 pb-20 pt-28 sm:px-6">
      <h1 className="mx-auto mb-8 max-w-6xl font-display text-4xl text-plum sm:text-5xl">Your bag</h1>
      <CartView />
    </main>
  );
}