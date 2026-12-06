import { apiRequest } from "./api";

// Registration creates the organization and its owner.
// Backend does NOT automatically log the owner in.

export function registerUser(payload) {
  return apiRequest("/auth/register", {
    method: "POST",
    body: payload,
  });
}

// Login sets the HTTP-only accessToken cookie.
// The JWT is never stored in frontend JavaScript.

export function loginUser(payload) {
  return apiRequest("/auth/login", {
    method: "POST",
    body: payload,
  });
}

// Fetch the currently authenticated user using the cookie.
export function getCurrentUser() {
  return apiRequest("/auth/me");
}

// Logout asks the backend to clear the authentication cookie.
export function logoutUser() {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
}