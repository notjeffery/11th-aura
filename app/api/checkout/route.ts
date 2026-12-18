import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { createCashier, type CashierProduct } from "@/lib/opay";
import { DELIVERY_FEE_KOBO } from "@/lib/delivery";
import { PAYMENT_MODE, opayConfigured } from "@/lib/payment-mode";

type CartLine = { variantId: string; quantity: number };

type VariantRow = {
  id: string;
  size_ml: number;
  price_kobo: number;
  in_stock: boolean;
  product: { id: string; name: string; is_active: boolean; image_url: string | null } | null;
};

function bad(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function makeReference() {
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `11A-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export async function POST(req: Request) {
  let body: { items?: CartLine[]; customer?: Record<string, unknown> };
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

  // 2. Validate the customer
  const c = body.customer ?? {};
  const customer = {
    name: clean(c.name, 100),
    phone: clean(c.phone, 20),
    email: clean(c.email, 120),
    address: clean(c.address, 300),
    area: clean(c.area, 100),
    notes: clean(c.notes, 500),
  };
  if (!customer.name || !customer.phone || !customer.address || !customer.area) {
    return bad("Please fill in your name, phone number and delivery address.");
  }
  if (!/^\+?[0-9\s-]{10,16}$/.test(customer.phone)) {
    return bad("Please enter a valid phone number.");
  }

  if (PAYMENT_MODE === "opay" && !opayConfigured()) {
    return bad("Online payment isn't switched on yet. Please order on WhatsApp for now.", 503);
  }

  // 3. Load real prices from the database (never trust prices from the browser)
  const qtyById = new Map<string, number>();
  for (const line of items) {
    qtyById.set(line.variantId, Math.min(20, (qtyById.get(line.variantId) ?? 0) + line.quantity));
  }
  const ids = Array.from(qtyById.keys());

  const { data, error } = await supabaseAdmin
    .from("product_variants")
    .select("id, size_ml, price_kobo, in_stock, product:products(id, name, is_active, image_url)")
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
      image_url: v.product!.image_url,
    };
  });

  const subtotal = lines.reduce((sum, l) => sum + l.line_total_kobo, 0);
  const total = subtotal + DELIVERY_FEE_KOBO;
  const reference = makeReference();

  // 4. Save the order as "pending"
  const { data: order, error: orderErr } = await supabaseAdmin
    .from("orders")
    .insert({
      reference,
      customer_name: customer.name,
      customer_phone: customer.phone,
      customer_email: customer.email || null,
      address: customer.address,
      area: customer.area,
      notes: customer.notes || null,
      subtotal_kobo: subtotal,
      delivery_fee_kobo: DELIVERY_FEE_KOBO,
      total_kobo: total,
      payment_provider: PAYMENT_MODE,
    })
    .select("id")
    .single();

  if (orderErr || !order) return bad("Could not create your order. Please try again.", 500);

  const { error: itemsErr } = await supabaseAdmin
    .from("order_items")
    .insert(
      lines.map((l) => ({
        order_id: order.id,
        variant_id: l.variant_id,
        product_name: l.product_name,
        size_ml: l.size_ml,
        unit_price_kobo: l.unit_price_kobo,
        quantity: l.quantity,
        line_total_kobo: l.line_total_kobo,
      }))
    );

  if (itemsErr) {
    await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", order.id);
    return bad("Could not create your order. Please try again.", 500);
  }

  // 5a. Demo mode: practice payment screen, no money moves
  if (PAYMENT_MODE === "demo") {
    return NextResponse.json({ redirectUrl: `/pay/demo/${reference}`, reference });
  }

  // 5b. Live: create the OPay checkout with the exact total
  const products: CashierProduct[] = lines.map((l) => ({
    productId: l.variant_id,
    name: l.product_name,
    description: `${l.size_ml}ml`,
    price: l.unit_price_kobo,
    quantity: l.quantity,
    ...(l.image_url ? { imageUrl: l.image_url } : {}),
  }));
  if (DELIVERY_FEE_KOBO > 0) {
    products.push({
      productId: "delivery",
      name: "Delivery",
      description: customer.area,
      price: DELIVERY_FEE_KOBO,
      quantity: 1,
    });
  }

  const site = process.env.NEXT_PUBLIC_SITE_URL!;

  try {
    const cashier = await createCashier({
      reference,
      amountKobo: total,
      returnUrl: `${site}/order/${reference}`,
      cancelUrl: `${site}/cart`,
      callbackUrl: `${site}/api/opay/callback`,
      customer: { name: customer.name, phone: customer.phone, email: customer.email },
      products,
      userClientIP: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    });

    await supabaseAdmin.from("orders").update({ opay_order_no: cashier.orderNo }).eq("id", order.id);

    return NextResponse.json({ redirectUrl: cashier.cashierUrl, reference });
  } catch (err) {
    console.error(err);
    await supabaseAdmin.from("orders").update({ status: "failed" }).eq("id", order.id);
    return bad("We couldn't connect to OPay. Please try again or order on WhatsApp.", 502);
  }
}