import type { Metadata } from "next";
import CheckoutView from "@/components/checkout/CheckoutView";
import { getStoreSettings } from "@/lib/store-settings";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export const revalidate = 60;

export default async function CheckoutPage() {
  const settings = await getStoreSettings();

  return (
    <main className="min-h-screen bg-ivory px-4 pb-20 pt-28 sm:px-6">
      <h1 className="mx-auto mb-8 max-w-6xl font-display text-4xl text-plum sm:text-5xl">Checkout</h1>
      <CheckoutView pickupNote={settings.pickup_note} deliveryNote={settings.delivery_note} />
    </main>
  );
}