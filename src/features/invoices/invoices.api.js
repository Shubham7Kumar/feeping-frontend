
import { apiRequest } from "@/lib/api";

// Backend derives organizationId from the authenticated cookie.
// Never send organizationId from the frontend.

export async function getInvoices({
  page = 1,
  limit = 20,
  status,
  studentId,
  dueFrom,
  dueTo,
  signal,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));

  if (status) params.set("status", status);
  if (studentId) params.set("studentId", studentId);
  if (dueFrom) params.set("dueFrom", dueFrom);
  if (dueTo) params.set("dueTo", dueTo);

  const response = await apiRequest(
    `/invoices?${params.toString()}`,
    { signal },
  );

  return response.data;
}

export async function createInvoice(invoiceData) {
  const response = await apiRequest("/invoices", {
    method: "POST",
    body: invoiceData,
  });

  return response.data;
}

export async function getInvoiceById(id, { signal } = {}) {
  const response = await apiRequest(`/invoices/${id}`, {
    signal,
  });

  return response.data;
}

export async function updateInvoice(id, invoiceData) {
  const response = await apiRequest(`/invoices/${id}`, {
    method: "PATCH",
    body: invoiceData,
  });

  return response.data;
}

export async function cancelInvoice(id) {
  const response = await apiRequest(`/invoices/${id}/cancel`, {
    method: "POST",
  });

  return response.data;
}
