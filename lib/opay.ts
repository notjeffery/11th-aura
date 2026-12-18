import crypto from "crypto";

const BASE_URL =
  process.env.OPAY_ENV === "production"
    ? "https://api.opaycheckout.com/api/v1/international"
    : "https://sandboxapi.opaycheckout.com/api/v1/international";

export type OpayStatus = "INITIAL" | "PENDING" | "SUCCESS" | "FAIL" | "CLOSE";

type OpayResponse<T> = { code: string; message: string; data?: T };

// OPay's docs show both "00000" and "00" as success codes
function isOk(code: string | undefined) {
  return code === "00000" || code === "00";
}

export type CashierProduct = {
  productId: string;
  name: string;
  description: string;
  price: number; // kobo
  quantity: number;
  imageUrl?: string;
};

export async function createCashier(input: {
  reference: string;
  amountKobo: number;
  returnUrl: string;
  cancelUrl: string;
  callbackUrl: string;
  customer: { name: string; phone: string; email?: string };
  products: CashierProduct[];
  userClientIP?: string;
}) {
  const body = {
    country: "NG",
    reference: input.reference,
    amount: { total: input.amountKobo, currency: "NGN" },
    returnUrl: input.returnUrl,
    cancelUrl: input.cancelUrl,
    callbackUrl: input.callbackUrl,
    expireAt: 30,
    userClientIP: input.userClientIP,
    userInfo: {
      userId: input.customer.phone,
      userName: input.customer.name,
      userMobile: input.customer.phone,
      userEmail: input.customer.email || undefined,
    },
    productList: input.products,
    // No payMethod: OPay shows every method enabled on the merchant account,
    // including paying from the customer's OPay balance.
  };

  const res = await fetch(`${BASE_URL}/cashier/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPAY_PUBLIC_KEY}`,
      MerchantId: process.env.OPAY_MERCHANT_ID!,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const json = (await res.json()) as OpayResponse<{
    reference: string;
    orderNo: string;
    cashierUrl: string;
    status: OpayStatus;
  }>;

  if (!isOk(json.code) || !json.data?.cashierUrl) {
    throw new Error(`OPay create failed: ${json.code} ${json.message}`);
  }
  return json.data;
}

export async function queryStatus(reference: string) {
  const body = JSON.stringify({ reference, country: "NG" });

  // Status calls are signed: HMAC-SHA512 of the exact JSON body, keyed with the secret key
  const signature = crypto.createHmac("sha512", process.env.OPAY_SECRET_KEY!).update(body).digest("hex");

  const res = await fetch(`${BASE_URL}/cashier/status`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${signature}`,
      MerchantId: process.env.OPAY_MERCHANT_ID!,
    },
    body,
    cache: "no-store",
  });

  const json = (await res.json()) as OpayResponse<{
    reference: string;
    orderNo: string;
    status: OpayStatus;
    amount: { total: number | string; currency: string };
    failureReason?: string;
  }>;

  if (!isOk(json.code) || !json.data) {
    throw new Error(`OPay status failed: ${json.code} ${json.message}`);
  }
  return json.data;
}