import { NextResponse } from "next/server";
import { syncOrderPayment } from "@/lib/payments";

// OPay posts here when a payment changes. We don't trust the payload itself;
// we use the reference to ask OPay directly for the real status.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const reference: unknown = body?.payload?.reference ?? body?.reference;

  if (typeof reference !== "string" || !reference) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  await syncOrderPayment(reference);
  return NextResponse.json({ ok: true });
}