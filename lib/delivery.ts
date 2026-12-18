// Flat delivery fee in kobo (e.g. 300000 = ₦3,000). Set NEXT_PUBLIC_DELIVERY_FEE_KOBO in .env.local.
// Replace with delivery zones once she confirms her delivery terms.
export const DELIVERY_FEE_KOBO = Number(process.env.NEXT_PUBLIC_DELIVERY_FEE_KOBO ?? 0) || 0;