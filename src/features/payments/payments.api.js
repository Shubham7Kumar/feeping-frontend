import { apiRequest } from "@/lib/api";

// Record a payment against an invoice.
//
// Idempotency-Key prevents duplicate payments if the same
// request is retried after a network failure.
export async function createPayment(paymentData, idempotencyKey) {
  if (!idempotencyKey) {
    throw new Error("Payment idempotency key is required.");
  }

  const response = await apiRequest("/payments", {
    method: "POST",
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
    body: paymentData,
  });

  return response.data;
}

// Retrieve a receipt belonging to the authenticated organization.
// The backend checks tenant ownership using the HTTP-only auth cookie.
export async function getPaymentReceipt(paymentId, { signal } = {}) {
  if (!paymentId) {
    throw new Error("Payment ID is required.");
  }

  const response = await apiRequest(
    `/payments/${encodeURIComponent(paymentId)}/receipt`,
    {
      method: "GET",
      signal,
    },
  );

  // Backend service returns { receipt }, wrapped inside response.data.
  return response.data.receipt;
}

export async function getPayments({
  page = 1,
  limit = 20,
  search,
  paymentMethod,
  from,
  to,
  signal,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (search) params.set("search", search);
  if (paymentMethod) params.set("paymentMethod", paymentMethod);
  if (from) params.set("from", from);
  if (to) params.set("to", to);

  const response = await apiRequest(`/payments?${params.toString()}`, {
    signal,
  });

  return response.data;
}

// Why this implementation?
// - encodeURIComponent() safely encodes the dynamic payment ID.
// - apiRequest() automatically sends the authentication cookie.
// - Backend checks whether the payment belongs to the authenticated organization.
// - We return only response.data.receipt, so the UI gets a clean receipt object.
