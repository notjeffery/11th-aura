import { naira } from "./format";

// Alerts to the shop owner when an order comes in or a customer says they've paid.
// Email goes through Resend, WhatsApp through CallMeBot. Each one is optional:
// it only runs when its settings are filled in on Vercel. A failed alert never
// stops the customer's order; it's only logged.

export type AlertOrder = {
  reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  fulfillment: string;
  address?: string | null;
  area?: string | null;
  notes?: string | null;
  total_kobo: number;
  items: { product_name: string; size_ml: number; quantity: number; line_total_kobo: number }[];
};

export type AlertKind = "new_order" | "transfer_sent";

const TIMEOUT_MS = 5000;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function headline(kind: AlertKind, o: AlertOrder) {
  return kind === "new_order"
    ? `New order ${o.reference} · ${naira(o.total_kobo)} · ${o.customer_name}`
    : `Payment to check: ${o.reference} · ${naira(o.total_kobo)} · ${o.customer_name}`;
}

function nextStep(kind: AlertKind, o: AlertOrder) {
  return kind === "new_order"
    ? `Waiting for the transfer. Look out for ${naira(o.total_kobo)} with narration ${o.reference}.`
    : `The customer says they've sent ${naira(o.total_kobo)}. Check your bank for narration ${o.reference}, then mark it paid in the admin.`;
}

function whatsappText(kind: AlertKind, o: AlertOrder, adminUrl: string) {
  const lines = [
    kind === "new_order" ? "🛍️ *New order on 11th Aura*" : "💸 *Customer says they've paid*",
    "",
    `*${o.reference}* · ${naira(o.total_kobo)}`,
    `${o.customer_name} · ${o.customer_phone}`,
    o.fulfillment === "pickup" ? "Pickup" : `Delivery: ${[o.address, o.area].filter(Boolean).join(", ")}`,
  ];
  if (kind === "new_order") {
    lines.push("", ...o.items.map((i) => `• ${i.product_name} ${i.size_ml}ml × ${i.quantity}`));
    if (o.notes) lines.push(`Note: ${o.notes}`);
  }
  lines.push("", nextStep(kind, o), adminUrl);
  return lines.join("\n");
}

function emailHtml(kind: AlertKind, o: AlertOrder, adminUrl: string) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0">${escapeHtml(i.product_name)} · ${i.size_ml}ml × ${i.quantity}</td>` +
        `<td style="padding:6px 0;text-align:right">${naira(i.line_total_kobo)}</td></tr>`
    )
    .join("");
  const where =
    o.fulfillment === "pickup"
      ? "Pickup"
      : `Delivery to ${escapeHtml([o.address, o.area].filter(Boolean).join(", "))} (fee to agree on WhatsApp)`;

  return `<div style="font-family:Arial,sans-serif;max-width:520px;color:#2A0F28">
  <h2 style="margin:0 0 4px;color:#3E1A3D">${kind === "new_order" ? "New order" : "Customer says they've paid"}</h2>
  <p style="margin:0 0 16px;color:#666">${escapeHtml(o.reference)} · ${naira(o.total_kobo)}</p>
  <p style="background:#FBF3E4;border-radius:8px;padding:12px;margin:0 0 16px">${escapeHtml(nextStep(kind, o))}</p>
  <table style="width:100%;border-collapse:collapse;font-size:14px">${rows}
    <tr><td style="padding:8px 0;border-top:1px solid #eee"><b>Total</b></td>
    <td style="padding:8px 0;border-top:1px solid #eee;text-align:right"><b>${naira(o.total_kobo)}</b></td></tr>
  </table>
  <p style="font-size:14px;margin:16px 0 0"><b>${escapeHtml(o.customer_name)}</b><br>
    ${escapeHtml(o.customer_phone)}${o.customer_email ? `<br>${escapeHtml(o.customer_email)}` : ""}<br>
    ${where}${o.notes ? `<br>Note: ${escapeHtml(o.notes)}` : ""}</p>
  <p style="margin:24px 0 0"><a href="${adminUrl}" style="background:#3E1A3D;color:#FAF7F2;padding:12px 20px;border-radius:999px;text-decoration:none">Open orders</a></p>
</div>`;
}

async function sendEmail(kind: AlertKind, o: AlertOrder, adminUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_ALERT_EMAIL;
  if (!apiKey || !to) return;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ORDER_ALERT_FROM || "11th Aura Orders <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      subject: headline(kind, o),
      html: emailHtml(kind, o, adminUrl),
      text: whatsappText(kind, o, adminUrl).replace(/\*/g, ""),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Email alert failed: ${res.status} ${await res.text()}`);
}

async function sendWhatsApp(kind: AlertKind, o: AlertOrder, adminUrl: string) {
  const phone = process.env.CALLMEBOT_PHONE;
  const apiKey = process.env.CALLMEBOT_APIKEY;
  if (!phone || !apiKey) return;

  const url = new URL("https://api.callmebot.com/whatsapp.php");
  url.searchParams.set("phone", phone);
  url.searchParams.set("apikey", apiKey);
  url.searchParams.set("text", whatsappText(kind, o, adminUrl));

  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`WhatsApp alert failed: ${res.status}`);
}

export async function sendOrderAlert(kind: AlertKind, order: AlertOrder, siteOrigin: string) {
  const adminUrl = `${process.env.NEXT_PUBLIC_SITE_URL || siteOrigin}/admin/orders`;
  const results = await Promise.allSettled([
    sendEmail(kind, order, adminUrl),
    sendWhatsApp(kind, order, adminUrl),
  ]);
  for (const r of results) if (r.status === "rejected") console.error(r.reason);
}