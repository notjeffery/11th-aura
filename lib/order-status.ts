// Order statuses, in the order an order moves through them
export const ORDER_STATUSES = [
  { value: "pending", label: "Pending payment" },
  { value: "paid", label: "Paid" },
  { value: "processing", label: "Processing" },
  { value: "dispatched", label: "Dispatched / ready for pickup" },
  { value: "delivered", label: "Delivered / collected" },
  { value: "cancelled", label: "Cancelled" },
];

// Older statuses from the earlier payment setup, shown only if an order still has one
const LEGACY: Record<string, string> = { review: "Check payment", failed: "Payment failed" };

export function statusLabel(status: string) {
  return ORDER_STATUSES.find((s) => s.value === status)?.label ?? LEGACY[status] ?? status;
}

export const STATUS_TONES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-green-100 text-green-800",
  processing: "bg-blue-100 text-blue-800",
  dispatched: "bg-indigo-100 text-indigo-800",
  delivered: "bg-neutral-200 text-neutral-700",
  cancelled: "bg-red-50 text-red-700",
  review: "bg-amber-100 text-amber-800",
  failed: "bg-red-50 text-red-700",
};