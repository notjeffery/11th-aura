import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DemoPayButtons from "@/components/checkout/DemoPayButtons";
import { naira } from "@/lib/format";
import { PAYMENT_MODE } from "@/lib/payment-mode";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demo payment", robots: { index: false } };

export default async function DemoPayPage({ params }: { params: { ref: string } }) {
  if (PAYMENT_MODE !== "demo") notFound();

  const { data: order } = await supabaseAdmin
    .from("orders")
    .select("reference, total_kobo, status, payment_provider")
    .eq("reference", params.ref)
    .maybeSingle();

  if (!order || order.payment_provider !== "demo") notFound();

  return (
    <main className="grid min-h-screen place-items-center bg-neutral-100 px-4 pb-16 pt-28">
      <div className="w-full max-w-md rounded-2xl border-2 border-dashed border-amber-400 bg-white p-8 text-center">
        <p className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
          Demo mode: no real payment
        </p>
        <h1 className="mt-5 font-display text-3xl text-plum">Practice payment</h1>
        <p className="mt-2 text-sm text-neutral-600">
          When OPay is connected, customers will see OPay&apos;s secure checkout here instead.
        </p>
        <p className="mt-6 text-4xl text-plum">{naira(order.total_kobo)}</p>
        <p className="mt-1 text-xs text-neutral-500">Order {order.reference}</p>
        {order.status === "pending" ? (
          <DemoPayButtons reference={order.reference} />
        ) : (
          <p className="mt-8 text-sm text-neutral-600">This order has already been completed.</p>
        )}
      </div>
    </main>
  );
}