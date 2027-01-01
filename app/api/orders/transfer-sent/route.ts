import { NextResponse } from "next/server";
import { sendOrderAlert } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Row = {
  reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  fulfillment: string;
  address: string | null;
  area: string | null;
  notes: string | null;
  total_kobo: number;
  order_items: { product_name: string; size_ml: number; quantity: number; line_total_kobo: number }[] | null;
};

// The customer taps "I've made the transfer". This only adds a note for her to check
// her bank account and sends her an alert. It never marks the order as paid;
// only she can do that in the admin.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const reference = typeof body?.reference === "string" ? body.reference.slice(0, 40) : "";
  if (!reference) return NextResponse.json({ error: "Missing order number" }, { status: 400 });

  // Only the first tap counts, so a customer can't send her repeated alerts
  const { data } = await supabaseAdmin
    .from("orders")
    .update({ customer_marked_paid_at: new Date().toISOString(), seen_at: null })
    .eq("reference", reference)
    .eq("status", "pending")
    .is("customer_marked_paid_at", null)
    .select(
      "reference, customer_name, customer_phone, customer_email, fulfillment, address, area, notes, total_kobo, order_items(product_name, size_ml, quantity, line_total_kobo)"
    )
    .maybeSingle();

  if (data) {
    const row = data as unknown as Row;
    await sendOrderAlert("transfer_sent", { ...row, items: row.order_items ?? [] }, new URL(req.url).origin);
  }

  return NextResponse.json({ ok: true });
}