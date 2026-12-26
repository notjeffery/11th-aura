import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

// The customer taps "I've made the transfer". This only adds a note for her to check
// her bank account. It never marks the order as paid; only she can do that in the admin.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const reference = typeof body?.reference === "string" ? body.reference.slice(0, 40) : "";
  if (!reference) return NextResponse.json({ error: "Missing order number" }, { status: 400 });

  await supabaseAdmin
    .from("orders")
    .update({ customer_marked_paid_at: new Date().toISOString() })
    .eq("reference", reference)
    .eq("status", "pending")
    .is("customer_marked_paid_at", null);

  return NextResponse.json({ ok: true });
}