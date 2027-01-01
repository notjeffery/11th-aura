import Link from "next/link";
import ConfirmPaymentButton from "@/components/admin/ConfirmPaymentButton";
import DeviceAlertsButton from "@/components/admin/DeviceAlertsButton";
import MarkOrdersSeen from "@/components/admin/MarkOrdersSeen";
import OrderStatusSelect from "@/components/admin/OrderStatusSelect";
import { naira } from "@/lib/format";
import { statusLabel, STATUS_TONES } from "@/lib/order-status";
import { createSupabaseServer } from "@/lib/supabase/server";

type Order = {
  id: string;
  reference: string;
  status: string;
  fulfillment: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: string | null;
  area: string | null;
  notes: string | null;
  total_kobo: number;
  payment_provider: string;
  customer_marked_paid_at: string | null;
  seen_at: string | null;
  created_at: string;
  order_items: { product_name: string; size_ml: number; quantity: number; line_total_kobo: number }[] | null;
};

const FILTERS = [
  { value: "", label: "Needs action" },
  { value: "new", label: "New" },
  { value: "check", label: "Check payment" },
  { value: "pending", label: "Pending payment" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "all", label: "All" },
];

function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
}

// Where the money is, separate from where the parcel is
function paymentState(o: Order) {
  if (o.status === "cancelled") return { label: "Cancelled", tone: "bg-neutral-100 text-neutral-600" };
  if (o.status === "pending" || o.status === "review") {
    return o.customer_marked_paid_at
      ? { label: "Payment: customer says sent", tone: "bg-orange-100 text-orange-800" }
      : { label: "Payment: not received yet", tone: "bg-amber-50 text-amber-800" };
  }
  if (o.status === "failed") return { label: "Payment failed", tone: "bg-red-50 text-red-700" };
  return { label: "Payment: confirmed", tone: "bg-green-100 text-green-800" };
}

// Her payment confirmation message, ready to send to the customer on WhatsApp
function confirmationMessage(o: Order) {
  return [
    "*11th Aura*",
    "",
    `Hello ${o.customer_name} ❤️`,
    "",
    `Your payment for order #${o.reference} has been successfully confirmed!`,
    "",
    "Thank you for shopping with 11th Aura.",
    "",
    "We appreciate your patronage and can't wait for you to experience your fragrance.",
    "",
    "Find your signature. Leave a lasting impression. ✨",
    "",
    "We'll keep you updated on your order.",
    "",
    "With love,",
    "11th Aura",
  ].join("\n");
}

// Statuses that mean she has already received the money
const PAID_STATUSES = ["paid", "processing", "dispatched", "delivered"];

const needsCheck = (o: Order) => o.status === "pending" && !!o.customer_marked_paid_at;

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });
}

export default async function AdminOrders({ searchParams }: { searchParams: { status?: string } }) {
  const filter = FILTERS.some((f) => f.value === searchParams.status) ? searchParams.status ?? "" : "";
  const supabase = createSupabaseServer();

  let query = supabase
    .from("orders")
    .select(
      "id, reference, status, fulfillment, customer_name, customer_phone, customer_email, address, area, notes, total_kobo, payment_provider, customer_marked_paid_at, seen_at, created_at, order_items(product_name, size_ml, quantity, line_total_kobo)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  // Needs action: payments to check, and paid orders to pack
  if (filter === "") query = query.in("status", ["pending", "paid", "processing", "review"]);
  else if (filter === "new") query = query.is("seen_at", null);
  else if (filter === "check") query = query.eq("status", "pending").not("customer_marked_paid_at", "is", null);
  else if (filter !== "all") query = query.eq("status", filter);

  const head = () => supabase.from("orders").select("id", { count: "exact", head: true });
  const [{ data, error }, newCount, checkCount, waitingCount, paidCount] = await Promise.all([
    query,
    head().is("seen_at", null),
    head().eq("status", "pending").not("customer_marked_paid_at", "is", null),
    head().eq("status", "pending").is("customer_marked_paid_at", null),
    head().eq("status", "paid"),
  ]);

  // Payments to check go to the top, then new orders, then the rest by date
  const rank = (o: Order) => (needsCheck(o) ? 0 : o.seen_at ? 2 : 1);
  const orders = ((data ?? []) as unknown as Order[]).sort((a, b) => rank(a) - rank(b));
  const unseenIds = orders.filter((o) => !o.seen_at).map((o) => o.id);

  const summary = [
    { label: "New", sub: "not opened yet", count: newCount.count ?? 0, href: "/admin/orders?status=new", tone: "text-plum" },
    { label: "Check payment", sub: "customer says they paid", count: checkCount.count ?? 0, href: "/admin/orders?status=check", tone: "text-orange-700" },
    { label: "Awaiting transfer", sub: "no payment yet", count: waitingCount.count ?? 0, href: "/admin/orders?status=pending", tone: "text-amber-700" },
    { label: "Paid", sub: "ready to pack", count: paidCount.count ?? 0, href: "/admin/orders?status=paid", tone: "text-green-700" },
  ];

  return (
    <div>
      <MarkOrdersSeen ids={unseenIds} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-plum">Orders</h1>
          <p className="text-sm text-neutral-500">
            Check your bank account before marking an order as paid. Then update the status as you pack and send it.
          </p>
        </div>
        <DeviceAlertsButton />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {summary.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-plum/40"
          >
            <p className={`font-display text-3xl ${c.count ? c.tone : "text-neutral-300"}`}>{c.count}</p>
            <p className="mt-1 text-sm font-medium text-neutral-800">{c.label}</p>
            <p className="text-xs text-neutral-500">{c.sub}</p>
          </Link>
        ))}
      </div>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {FILTERS.map((f) => (
          <Link
            key={f.value || "action"}
            href={f.value ? `/admin/orders?status=${f.value}` : "/admin/orders"}
            className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm ${
              filter === f.value ? "border-plum bg-plum text-ivory" : "border-neutral-300 bg-white text-plum"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {error && <p className="mt-6 text-sm text-red-600">Couldn&apos;t load orders: {error.message}</p>}

      {orders.length === 0 && !error ? (
        <p className="mt-8 rounded-2xl border border-dashed border-neutral-300 p-8 text-center text-neutral-500">
          No orders here yet.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((o) => {
            const pickup = o.fulfillment === "pickup";
            const payment = paymentState(o);
            return (
              <li
                key={o.id}
                className={`rounded-2xl border bg-white p-5 ${!o.seen_at ? "border-gold ring-1 ring-gold/40" : "border-neutral-200"}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      {!o.seen_at && (
                        <span className="rounded-full bg-gold px-2 py-0.5 text-[11px] font-semibold text-plum-deep">New</span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${payment.tone}`}>{payment.label}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${STATUS_TONES[o.status] ?? STATUS_TONES.pending}`}>
                        {statusLabel(o.status)}
                      </span>
                      <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] text-neutral-700">
                        {pickup ? "Pickup" : "Delivery"}
                      </span>
                      {o.payment_provider === "demo" && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800">Demo</span>
                      )}
                    </div>
                    <p className="mt-2 font-display text-xl text-plum">{naira(o.total_kobo)}</p>
                    <p className="text-xs text-neutral-500">
                      <span className="font-medium text-neutral-700">{o.reference}</span> · {formatDate(o.created_at)}
                    </p>
                  </div>
                  <OrderStatusSelect id={o.id} status={o.status} />
                </div>

                {o.status === "pending" && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3">
                    <p className="text-sm text-amber-900">
                      {o.customer_marked_paid_at
                        ? `Customer says they paid (${formatDate(o.customer_marked_paid_at)}). Check your bank for ${naira(o.total_kobo)} with narration ${o.reference}.`
                        : "Waiting for the customer's transfer."}
                    </p>
                    <ConfirmPaymentButton id={o.id} totalKobo={o.total_kobo} />
                  </div>
                )}

                {PAID_STATUSES.includes(o.status) && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 px-4 py-3">
                    <p className="text-sm text-green-900">Payment confirmed. Let {o.customer_name} know.</p>
                    <a
                      href={`https://wa.me/${whatsappNumber(o.customer_phone)}?text=${encodeURIComponent(confirmationMessage(o))}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center rounded-full bg-[#25D366] px-4 text-sm font-medium text-white"
                    >
                      Send confirmation on WhatsApp
                    </a>
                  </div>
                )}

                <ul className="mt-4 space-y-1 border-t border-neutral-100 pt-3 text-sm text-neutral-800">
                  {(o.order_items ?? []).map((item, i) => (
                    <li key={i} className="flex justify-between gap-4">
                      <span>
                        {item.product_name} · {item.size_ml}ml × {item.quantity}
                      </span>
                      <span className="shrink-0 text-neutral-500">{naira(item.line_total_kobo)}</span>
                    </li>
                  ))}
                  {!pickup && (
                    <li className="flex justify-between gap-4 text-neutral-500">
                      <span>Delivery fee</span>
                      <span>Agree on WhatsApp</span>
                    </li>
                  )}
                </ul>

                <div className="mt-4 grid gap-1 border-t border-neutral-100 pt-3 text-sm">
                  <p className="font-medium text-neutral-800">{o.customer_name}</p>
                  <p className="text-neutral-600">{pickup ? "Picking up" : `${o.address}, ${o.area}`}</p>
                  {o.notes && <p className="text-neutral-500">Note: {o.notes}</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/${whatsappNumber(o.customer_phone)}?text=${encodeURIComponent(
                        `Hi ${o.customer_name}, this is 11th Aura about your order ${o.reference}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center rounded-full bg-[#25D366] px-4 text-sm text-white"
                    >
                      WhatsApp {o.customer_phone}
                    </a>
                    <a
                      href={`tel:${o.customer_phone.replace(/\s/g, "")}`}
                      className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm text-neutral-700"
                    >
                      Call
                    </a>
                    {o.customer_email && (
                      <a
                        href={`mailto:${o.customer_email}`}
                        className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm text-neutral-700"
                      >
                        Email
                      </a>
                    )}
                    <Link
                      href={`/order/${o.reference}`}
                      target="_blank"
                      className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm text-neutral-700"
                    >
                      Customer&apos;s view
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}