// "demo": checkout skips OPay and shows a practice payment screen (no money moves).
// "opay": real payments. Anything other than PAYMENT_MODE=demo means real payments.
export const PAYMENT_MODE: "demo" | "opay" = process.env.PAYMENT_MODE === "demo" ? "demo" : "opay";

export function opayConfigured() {
  return Boolean(process.env.OPAY_MERCHANT_ID && process.env.OPAY_PUBLIC_KEY && process.env.OPAY_SECRET_KEY);
}