import { apiRequest } from "@/lib/api";

// Organization context is derived from the authenticated HTTP-only cookie.
// The frontend must never send organizationId.

export async function getDues({
  page = 1,
  limit = 20,
  status = "all",
  search,
  signal,
} = {}) {
  const params = new URLSearchParams();

  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("status", status);

  if (search?.trim()) {
    params.set("search", search.trim());
  }

  const response = await apiRequest(
    `/dues?${params.toString()}`,
    { signal },
  );

  return response.data;
}