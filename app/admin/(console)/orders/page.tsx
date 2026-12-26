import Link from "next/link";
import ConfirmPaymentButton from "@/components/admin/ConfirmPaymentButton";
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
  created_at: string;
  order_items: { product_name: string; size_ml: number; quantity: number; line_total_kobo: number }[] | null;
};

const FILTERS = [
  { value: "", label: "Needs action" },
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

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });
}

export default async function AdminOrders({ searchParams }: { searchParams: { status?: string } }) {
  const filter = FILTERS.some((f) => f.value === searchParams.status) ? searchParams.status ?? "" : "";
  const supabase = createSupabaseServer();

  let query = supabase
    .from("orders")
    .select(
      "id, reference, status, fulfillment, customer_name, customer_phone, customer_email, address, area, notes, total_kobo, payment_provider, customer_marked_paid_at, created_at, order_items(product_name, size_ml, quantity, line_total_kobo)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  // Needs action: payments to check, and paid orders to pack
  if (filter === "") query = query.in("status", ["pending", "paid", "processing", "review"]);
  else if (filter !== "all") query = query.eq("status", filter);

  const { data, error } = await query;
  const orders = (data ?? []) as unknown as Order[];

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Orders</h1>
      <p className="text-sm text-neutral-500">
        Check your bank account before marking an order as paid. Then update the status as you pack and send it.
      </p>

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
            return (
              <li key={o.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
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