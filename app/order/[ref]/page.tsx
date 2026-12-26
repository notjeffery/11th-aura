import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PaymentPanel from "@/components/checkout/PaymentPanel";
import { naira } from "@/lib/format";
import { statusLabel, STATUS_TONES } from "@/lib/order-status";
import { getStoreSettings, hasBankDetails } from "@/lib/store-settings";
import { whatsappLink } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

type Order = {
  id: string;
  reference: string;
  status: string;
  fulfillment: string;
  area: string | null;
  address: string | null;
  subtotal_kobo: number;
  total_kobo: number;
  customer_marked_paid_at: string | null;
  created_at: string;
};

function message(status: string, pickup: boolean) {
  switch (status) {
    case "pending":
      return {
        title: "Your order has been placed",
        body: "Complete your payment by bank transfer below. We'll confirm your order once the money reflects in our account.",
      };
    case "paid":
      return {
        title: "Payment confirmed, thank you",
        body: "We've received your payment and are getting your order ready.",
      };
    case "processing":
      return { title: "Your order is being prepared", body: "We'll update you on WhatsApp when it's ready." };
    case "dispatched":
      return pickup
        ? { title: "Your order is ready for pickup", body: "We'll send the pickup details on WhatsApp if you don't have them yet." }
        : { title: "Your order is on its way", body: "Our delivery partner will contact you." };
    case "delivered":
      return {
        title: pickup ? "Order collected" : "Order delivered",
        body: "We hope you love it. Tell us what you think on WhatsApp.",
      };
    case "cancelled":
      return { title: "This order was cancelled", body: "If this is a mistake, message us on WhatsApp." };
    default:
      return { title: "We're checking your order", body: "We'll contact you on WhatsApp shortly." };
  }
}

export default async function OrderPage({ params }: { params: { ref: string } }) {
  const { data } = await supabaseAdmin
    .from("orders")
    .select(
      "id, reference, status, fulfillment, area, address, subtotal_kobo, total_kobo, customer_marked_paid_at, created_at"
    )
    .eq("reference", params.ref)
    .maybeSingle();

  const order = data as Order | null;
  if (!order) notFound();

  const [{ data: items }, settings] = await Promise.all([
    supabaseAdmin
      .from("order_items")
      .select("product_name, size_ml, quantity, line_total_kobo")
      .eq("order_id", order.id),
    getStoreSettings(),
  ]);

  const pickup = order.fulfillment === "pickup";
  const msg = message(order.status, pickup);
  const whatsapp = whatsappLink(`Hi 11th Aura, I need help with order ${order.reference}`);

  return (
    <main className="min-h-screen bg-ivory px-4 pb-20 pt-28">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs uppercase tracking-[0.2em] text-gold-dark">Order number</p>
          <span className={`rounded-full px-3 py-1 text-xs ${STATUS_TONES[order.status] ?? STATUS_TONES.pending}`}>
            {statusLabel(order.status)}
          </span>
        </div>
        <p className="mt-1 font-display text-3xl tracking-wide text-plum">{order.reference}</p>

        <h1 className="mt-6 font-display text-2xl text-plum">{msg.title}</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">{msg.body}</p>

        {order.status === "pending" &&
          (hasBankDetails(settings) ? (
            <PaymentPanel
              reference={order.reference}
              totalKobo={order.total_kobo}
              bankName={settings.bank_name!}
              accountName={settings.account_name!}
              accountNumber={settings.account_number!}
              alreadyMarked={Boolean(order.customer_marked_paid_at)}
              isDelivery={!pickup}
            />
          ) : (
            <div className="mt-8 rounded-2xl border-2 border-gold/50 bg-ivory p-5 text-sm text-neutral-700">
              We&apos;ll send our bank details on WhatsApp.{" "}
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="text-plum underline">
                Message us now
              </a>{" "}
              with your order number.
            </div>
          ))}

        <h2 className="mt-8 font-display text-xl text-plum">Order summary</h2>
        <ul className="mt-3 divide-y divide-neutral-100 border-y border-neutral-100">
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
          <div className="flex justify-between gap-4 text-neutral-600">
            <dt>{pickup ? "Pickup" : "Delivery"}</dt>
            <dd className="text-right">{pickup ? "Free" : "Confirmed on WhatsApp"}</dd>
          </div>
          <div className="flex justify-between pt-2 text-base font-medium text-plum">
            <dt>Total{pickup ? "" : " (excl. delivery)"}</dt>
            <dd>{naira(order.total_kobo)}</dd>
          </div>
        </dl>

        <div className="mt-6 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
          {pickup ? (
            <>
              <span className="font-medium text-plum">Pickup.</span>{" "}
              {settings.pickup_note ?? "We'll send the pickup details on WhatsApp."}
            </>
          ) : (
            <>
              <span className="font-medium text-plum">Delivering to:</span> {order.address}, {order.area}
            </>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3">
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gold py-3 text-center text-sm text-plum"
          >
            Questions? Chat with us on WhatsApp
          </a>
          <Link href="/shop" className="text-center text-sm text-neutral-500 underline underline-offset-4">
            Continue shopping
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-neutral-400">Save this page to check your order status later.</p>
      </div>
    </main>
  );
}