import { supabaseAdmin } from "./supabase-admin";
import { queryStatus } from "./opay";

export type OrderSummary = {
  id: string;
  reference: string;
  status: string;
  subtotal_kobo: number;
  delivery_fee_kobo: number;
  total_kobo: number;
  customer_name: string;
  payment_provider: string;
  created_at: string;
};

const ORDER_FIELDS =
  "id, reference, status, subtotal_kobo, delivery_fee_kobo, total_kobo, customer_name, payment_provider, created_at";

// Asks OPay for the real payment status and updates the order.
// Safe to call many times (from the callback and from the order page).
export async function syncOrderPayment(reference: string): Promise<OrderSummary | null> {
  const { data: order } = await supabaseAdmin
    .from("orders")
    .select(ORDER_FIELDS)
    .eq("reference", reference)
    .maybeSingle<OrderSummary>();

  if (!order) return null;
  if (order.status !== "pending" || order.payment_provider !== "opay") return order;

  let opay;
  try {
    opay = await queryStatus(reference);
  } catch (err) {
    console.error(err);
    return order;
  }

  let next: string | null = null;
  const extra: Record<string, unknown> = { opay_order_no: opay.orderNo ?? null };

  if (opay.status === "SUCCESS") {
    const paidKobo = Number(opay.amount?.total);
    const amountMatches = paidKobo === order.total_kobo && opay.amount?.currency === "NGN";
    next = amountMatches ? "paid" : "review"; // "review" = paid but amount doesn't match; check manually
    extra.paid_at = new Date().toISOString();
  } else if (opay.status === "FAIL" || opay.status === "CLOSE") {
    next = "failed";
  }

  if (!next) return order;

  const { data: updated } = await supabaseAdmin
    .from("orders")
    .update({ status: next, ...extra })
    .eq("id", order.id)
    .eq("status", "pending") // only the first update wins
    .select(ORDER_FIELDS)
    .maybeSingle<OrderSummary>();

  return updated ?? { ...order, status: next };
}