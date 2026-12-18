import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { PAYMENT_MODE } from "@/lib/payment-mode";

// Practice payments only. Does nothing unless PAYMENT_MODE=demo.
export async function POST(req: Request) {
  if (PAYMENT_MODE !== "demo") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const reference = typeof body?.reference === "string" ? body.reference : "";
  const outcome = body?.outcome === "success" ? "paid" : "failed";
  if (!reference) return NextResponse.json({ error: "Missing reference" }, { status: 400 });

  await supabaseAdmin
    .from("orders")
    .update({ status: outcome, ...(outcome === "paid" ? { paid_at: new Date().toISOString() } : {}) })
    .eq("reference", reference)
    .eq("payment_provider", "demo")
    .eq("status", "pending");

  return NextResponse.json({ ok: true });
}