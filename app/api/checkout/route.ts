import { NextResponse } from "next/server";
import { sendOrderAlert } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase-admin";

type CartLine = { variantId: string; quantity: number };

type VariantRow = {
  id: string;
  size_ml: number;
  price_kobo: number;
  in_stock: boolean;
  product: { id: string; name: string; is_active: boolean } | null;
};

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Short, easy-to-type order number for the bank transfer narration, e.g. 11A-7KQ2PX
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I to avoid mix-ups
function makeReference() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return `11A-${Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

export async function POST(req: Request) {
  let body: { items?: CartLine[]; customer?: Record<string, unknown>; fulfillment?: unknown };
  try {
    body = await req.json();
  } catch {
    return bad("Invalid request.");
  }

  // 1. Validate the bag
  const items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0 || items.length > 50) return bad("Your bag is empty.");
  for (const line of items) {
    if (
      typeof line?.variantId !== "string" ||
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 20
    ) {
      return bad("Something in your bag isn't valid. Please refresh and try again.");
    }
  }

  // 2. Validate the customer and delivery choice
  const fulfillment = body.fulfillment === "pickup" ? "pickup" : "delivery";
  const c = body.customer ?? {};
  const customer = {
    name: clean(c.name, 100),
    phone: clean(c.phone, 20),
    email: clean(c.email, 120),
    address: clean(c.address, 300),
    area: clean(c.area, 100),
    notes: clean(c.notes, 500),
  };
  if (!customer.name || !customer.phone) return bad("Please fill in your name and phone number.");
  if (!/^\+?[0-9\s-]{10,16}$/.test(customer.phone)) return bad("Please enter a valid phone number.");
  if (fulfillment === "delivery" && (!customer.area || !customer.address)) {
    return bad("Please add your delivery area and address, or choose pickup.");
  }

  // 3. Load real prices from the database (never trust prices from the browser)
  const qtyById = new Map<string, number>();
  for (const line of items) {
    qtyById.set(line.variantId, Math.min(20, (qtyById.get(line.variantId) ?? 0) + line.quantity));
  }
  const ids = Array.from(qtyById.keys());

  const { data, error } = await supabaseAdmin
    .from("product_variants")
    .select("id, size_ml, price_kobo, in_stock, product:products(id, name, is_active)")
    .in("id", ids);

  if (error) return bad("Could not load products. Please try again.", 500);

  const variants = (data ?? []) as unknown as VariantRow[];
  if (variants.length !== ids.length) {
    return bad("Some items in your bag are no longer available. Please remove them and try again.");
  }
  for (const v of variants) {
    if (!v.in_stock || !v.product?.is_active) {
      return bad(`${v.product?.name ?? "An item"} (${v.size_ml}ml) is out of stock. Please remove it from your bag.`);
    }
  }

  const lines = variants.map((v) => {
    const quantity = qtyById.get(v.id)!;
    return {
      variant_id: v.id,
      product_name: v.product!.name,
      size_ml: v.size_ml,
      unit_price_kobo: v.price_kobo,
      quantity,
      line_total_kobo: v.price_kobo * quantity,
    };
  });

  // Delivery fee isn't fixed yet: she confirms it on WhatsApp, so the order total is the items only
  const subtotal = lines.reduce((sum, l) => sum + l.line_total_kobo, 0);

  // 4. Save the order as "pending payment" (retry if the short order number is already taken)
  let order: { id: string; reference: string } | null = null;
  for (let attempt = 0; attempt < 3 && !order; attempt++) {
    const { data: inserted, error: orderErr } = await supabaseAdmin
      .from("orders")
      .insert({
        reference: makeReference(),
        customer_name: customer.name,
        customer_phone: customer.phone,
        customer_email: customer.email || null,
        fulfillment,
        address: fulfillment === "delivery" ? customer.address : null,
        area: fulfillment === "delivery" ? customer.area : null,
        notes: customer.notes || null,
        subtotal_kobo: subtotal,
        delivery_fee_kobo: 0,
        total_kobo: subtotal,
        payment_provider: "bank_transfer",
      })
      .select("id, reference")
      .single();

    if (inserted) order = inserted;
    else if (orderErr?.code !== "23505") break; // stop unless it was a duplicate order number
  }

  if (!order) return bad("Could not create your order. Please try again.", 500);

  const { error: itemsErr } = await supabaseAdmin.from("order_items").insert(
    lines.map((l) => ({
      order_id: order!.id,
      variant_id: l.variant_id,
      product_name: l.product_name,
      size_ml: l.size_ml,
      unit_price_kobo: l.unit_price_kobo,
      quantity: l.quantity,
      line_total_kobo: l.line_total_kobo,
    }))
  );

  if (itemsErr) {
    await supabaseAdmin.from("orders").delete().eq("id", order.id);
    return bad("Could not create your order. Please try again.", 500);
  }

  // 5. Tell her straight away (email and/or WhatsApp). A failed alert doesn't stop the order.
  await sendOrderAlert(
    "new_order",
    {
      reference: order.reference,
      customer_name: customer.name,
      customer_phone: customer.phone,
      customer_email: customer.email || null,
      fulfillment,
      address: fulfillment === "delivery" ? customer.address : null,
      area: fulfillment === "delivery" ? customer.area : null,
      notes: customer.notes || null,
      total_kobo: subtotal,
      items: lines,
    },
    new URL(req.url).origin
  );

  // 6. Next page shows the bank details and the order number
  return NextResponse.json({ redirectUrl: `/order/${order.reference}`, reference: order.reference });
}