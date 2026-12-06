
import { apiRequest } from "@/lib/api";

// Profile belongs to the authenticated user.
// Backend identifies the user from the HTTP-only cookie.
export async function updateProfile(payload) {
  const response = await apiRequest("/auth/me", {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}

// Fetch organization settings.
// Backend derives organizationId from the authenticated session.
export async function getOrganizationSettings({ signal } = {}) {
  const response = await apiRequest("/organizations/me", {
    method: "GET",
    signal,
  });

  return response.data;
}

// Only an organization owner can update these settings.
// Backend enforces this authorization independently.
export async function updateOrganizationSettings(payload) {
  const response = await apiRequest("/organizations/me", {
    method: "PATCH",
    body: payload,
  });

  return response.data;
}
