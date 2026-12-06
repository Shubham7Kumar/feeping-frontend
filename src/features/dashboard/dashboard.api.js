
import { apiRequest } from "@/lib/api";

// Fetch the authenticated organization's dashboard summary.
// Backend determines organization context from the HTTP-only cookie.
export async function getDashboardSummary({ signal } = {}) {
  const response = await apiRequest("/dashboard/summary", {
    method: "GET",
    signal,
  });

  return response.data;
}
