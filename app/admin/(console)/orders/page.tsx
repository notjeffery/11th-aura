import Link from "next/link";
import OrderStatusSelect, { ORDER_STATUSES } from "@/components/admin/OrderStatusSelect";
import { naira } from "@/lib/format";
import { createSupabaseServer } from "@/lib/supabase/server";

type Order = {
  id: string;
  reference: string;
  status: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: string;
  area: string;
  notes: string | null;
  total_kobo: number;
  delivery_fee_kobo: number;
  payment_provider: string;
  created_at: string;
  order_items: { product_name: string; size_ml: number; quantity: number; line_total_kobo: number }[] | null;
};

const FILTERS = [
  { value: "", label: "Needs action" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "delivered", label: "Delivered" },
  { value: "pending", label: "Awaiting payment" },
  { value: "all", label: "All" },
];

const TONES: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  processing: "bg-blue-100 text-blue-800",
  delivered: "bg-neutral-200 text-neutral-700",
  review: "bg-amber-100 text-amber-800",
  pending: "bg-neutral-100 text-neutral-600",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-red-50 text-red-700",
};

function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
}

export default async function AdminOrders({ searchParams }: { searchParams: { status?: string } }) {
  const filter = FILTERS.some((f) => f.value === searchParams.status) ? searchParams.status ?? "" : "";
  const supabase = createSupabaseServer();

  let query = supabase
    .from("orders")
    .select(
      "id, reference, status, customer_name, customer_phone, customer_email, address, area, notes, total_kobo, delivery_fee_kobo, payment_provider, created_at, order_items(product_name, size_ml, quantity, line_total_kobo)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  // Default view: paid orders to pack, plus payments to check
  if (filter === "") query = query.in("status", ["paid", "processing", "review"]);
  else if (filter !== "all") query = query.eq("status", filter);

  const { data, error } = await query;
  const orders = (data ?? []) as unknown as Order[];
  const statusLabel = (s: string) => ORDER_STATUSES.find((o) => o.value === s)?.label ?? s;

  return (
    <div>
      <h1 className="font-display text-3xl text-plum">Orders</h1>
      <p className="text-sm text-neutral-500">Update the status as you pack and deliver each order.</p>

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
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${TONES[o.status] ?? TONES.pending}`}>
                      {statusLabel(o.status)}
                    </span>
                    {o.payment_provider === "demo" && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-800">Demo</span>
                    )}
                  </div>
                  <p className="mt-2 font-display text-xl text-plum">{naira(o.total_kobo)}</p>
                  <p className="text-xs text-neutral-500">
                    {o.reference} ·{" "}
                    {new Date(o.created_at).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <OrderStatusSelect id={o.id} status={o.status} />
              </div>

              <ul className="mt-4 space-y-1 border-t border-neutral-100 pt-3 text-sm text-neutral-800">
                {(o.order_items ?? []).map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.product_name} · {item.size_ml}ml × {item.quantity}
                    </span>
                    <span className="shrink-0 text-neutral-500">{naira(item.line_total_kobo)}</span>
                  </li>
                ))}
                {o.delivery_fee_kobo > 0 && (
                  <li className="flex justify-between gap-4 text-neutral-500">
                    <span>Delivery</span>
                    <span>{naira(o.delivery_fee_kobo)}</span>
                  </li>
                )}
              </ul>

              <div className="mt-4 grid gap-1 border-t border-neutral-100 pt-3 text-sm">
                <p className="font-medium text-neutral-800">{o.customer_name}</p>
                <p className="text-neutral-600">
                  {o.address}, {o.area}
                </p>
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
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}