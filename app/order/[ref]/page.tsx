import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClearCart from "@/components/checkout/ClearCart";
import { naira } from "@/lib/format";
import { syncOrderPayment } from "@/lib/payments";
import { whatsappLink } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const MESSAGES: Record<string, { title: string; body: string }> = {
  paid: {
    title: "Thank you, your order is confirmed",
    body: "We've received your payment and will reach out on WhatsApp to arrange delivery.",
  },
  processing: {
    title: "Your order is being prepared",
    body: "We'll reach out on WhatsApp when it's on the way.",
  },
  delivered: {
    title: "Your order has been delivered",
    body: "We hope you love it. Tell us what you think on WhatsApp.",
  },
  pending: {
    title: "Confirming your payment…",
    body: "This usually takes a few seconds. Refresh this page in a moment.",
  },
  review: {
    title: "We're checking your payment",
    body: "Your payment came through, but we need to confirm a detail. We'll contact you shortly.",
  },
  failed: {
    title: "Payment not completed",
    body: "No money was taken for this order. Your bag is still saved, so you can try again or order on WhatsApp.",
  },
  cancelled: {
    title: "This order was cancelled",
    body: "If this is a mistake, message us on WhatsApp.",
  },
};

const CONFIRMED = ["paid", "processing", "delivered", "review"];

export default async function OrderPage({ params }: { params: { ref: string } }) {
  const order = await syncOrderPayment(params.ref);
  if (!order) notFound();

  const { data: items } = await supabaseAdmin
    .from("order_items")
    .select("product_name, size_ml, quantity, line_total_kobo")
    .eq("order_id", order.id);

  const msg = MESSAGES[order.status] ?? MESSAGES.pending;
  const whatsapp = whatsappLink(`Hi 11th Aura, I need help with order ${order.reference}`);

  return (
    <main className="min-h-screen bg-ivory px-4 pb-20 pt-28">
      {CONFIRMED.includes(order.status) && <ClearCart />}

      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        {order.payment_provider === "demo" && (
          <p className="mb-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
            Demo order: no real payment
          </p>
        )}
        <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Order {order.reference}</p>
        <h1 className="mt-3 font-display text-3xl text-plum">{msg.title}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-neutral-600">{msg.body}</p>

        <ul className="mt-8 divide-y divide-neutral-100 border-y border-neutral-100">
          {(items ?? []).map((item, i) => (
            <li key={i} className="flex justify-between gap-4 py-3 text-sm">
              <span className="text-neutral-800">
                {item.product_name} · {item.size_ml}ml × {item.quantity}
              </span>
              <span className="shrink-0 text-neutral-600">{naira(item.line_total_kobo)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between text-neutral-600">
            <dt>Subtotal</dt>
            <dd>{naira(order.subtotal_kobo)}</dd>
          </div>
          {order.delivery_fee_kobo > 0 && (
            <div className="flex justify-between text-neutral-600">
              <dt>Delivery</dt>
              <dd>{naira(order.delivery_fee_kobo)}</dd>
            </div>
          )}
          <div className="flex justify-between pt-2 text-base font-medium text-plum">
            <dt>Total</dt>
            <dd>{naira(order.total_kobo)}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-col gap-3">
          {order.status === "pending" && (
            <Link
              href={`/order/${order.reference}`}
              className="rounded-full bg-plum py-3 text-center text-sm text-ivory"
            >
              Refresh status
            </Link>
          )}
          {order.status === "failed" && (
            <Link href="/checkout" className="rounded-full bg-plum py-3 text-center text-sm text-ivory">
              Try again
            </Link>
          )}
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gold py-3 text-center text-sm text-plum"
          >
            Chat with us on WhatsApp
          </a>
          <Link href="/shop" className="text-center text-sm text-neutral-500 underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
      </div>
    </main>
  );
}