
// Shared FeePing API client.
//
// Authentication uses HTTP-only cookies.
// Access and refresh tokens are never read or stored in JavaScript.
//
// Automatic refresh:
// 1. Protected request receives 401.
// 2. Client calls /auth/refresh once.
// 3. Original request is retried once.
// 4. Concurrent requests share the same refresh operation.

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, "")}/api/v1`
  : null;

export class ApiError extends Error {
  constructor(message, status, code = "API_ERROR") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

// Shared across requests in this browser tab.
let refreshPromise = null;

// Tracks successful refreshes to prevent unnecessary token rotation
// when another request receives a delayed 401.
let refreshVersion = 0;

const AUTH_PATHS_WITHOUT_AUTO_REFRESH = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
]);

function isFormData(body) {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function prepareRequestBody(body, headers) {
  if (body === undefined) {
    return undefined;
  }

  if (isFormData(body) || typeof body === "string") {
    return body;
  }

  headers.set("Content-Type", "application/json");
  return JSON.stringify(body);
}

function createHeaders(headers) {
  const result = new Headers(headers);
  result.set("Accept", "application/json");
  return result;
}

async function parseResponse(response) {
  const responseText = await response.text();

  let result = null;

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new ApiError(
        "The server returned an invalid response.",
        response.status,
        "INVALID_RESPONSE",
      );
    }
  }

  if (!response.ok) {
    throw new ApiError(
      result?.message || "Something went wrong. Please try again.",
      response.status,
      result?.code || "API_ERROR",
    );
  }

  return result;
}

async function performRefresh() {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: {
      Accept: "application/json",
    },
    credentials: "include",
    cache: "no-store",
  });

  return parseResponse(response);
}

function refreshAuthentication() {
  if (!refreshPromise) {
    refreshPromise = performRefresh()
      .then((result) => {
        refreshVersion += 1;
        return result;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, signal } = {},
) {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const requestHeaders = createHeaders(headers);
  const requestBody = prepareRequestBody(body, requestHeaders);

  const requestOptions = {
    method,
    headers: requestHeaders,
    body: requestBody,
    credentials: "include",
    cache: "no-store",
    signal,
  };

  // Remember the refresh state when this request starts.
  const startingRefreshVersion = refreshVersion;

  const response = await fetch(`${API_BASE_URL}${path}`, requestOptions);

  try {
    return await parseResponse(response);
  } catch (error) {
    const isUnauthorized = error instanceof ApiError && error.status === 401;
    const isExcludedPath = AUTH_PATHS_WITHOUT_AUTO_REFRESH.has(path);

    if (!isUnauthorized || isExcludedPath) {
      throw error;
    }

    // Another request may already have refreshed the session.
    // In that case, reuse the refreshed cookies without rotating again.
    if (startingRefreshVersion === refreshVersion) {
      try {
        await refreshAuthentication();
      } catch (refreshError) {
        // An expired/invalid refresh session means the user must sign in.
        if (
          refreshError instanceof ApiError &&
          refreshError.status === 401
        ) {
          throw error;
        }

        // Preserve network errors and server failures.
        throw refreshError;
      }
    }

    // Retry the original request exactly once.
    const retryResponse = await fetch(
      `${API_BASE_URL}${path}`,
      requestOptions,
    );

    return parseResponse(retryResponse);
  }
}
