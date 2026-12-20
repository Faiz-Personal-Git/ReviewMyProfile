import { notifyError } from "../common/notifications.js";

const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1")
  .trim()
  .replace(/\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;
const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin;
const inFlightGetRequests = new Map();
let refreshInFlight = null;

async function requestNewAccessSession() {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false || !payload?.data?.accessToken) return null;
  window.dispatchEvent(new CustomEvent("blinq:session-refreshed", { detail: payload.data }));
  return payload.data;
}

export function refreshAuthSession() {
  if (refreshInFlight) return refreshInFlight;
  const refresh = () => requestNewAccessSession().catch(() => null);
  const request = typeof navigator !== "undefined" && navigator.locks?.request
    ? navigator.locks.request("blinq-auth-refresh", refresh).catch(refresh)
    : refresh();
  refreshInFlight = Promise.resolve(request).finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

export function clearRefreshSession() {
  return fetch(`${API_BASE_URL}/auth/signout`, {
    method: "POST",
    credentials: "include",
    keepalive: true,
    headers: { Accept: "application/json" },
  }).catch(() => null);
}

export function apiAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("data:")) return path;
  if (/^https?:\/\//i.test(path)) {
    try {
      const asset = new URL(path);
      if (asset.pathname.startsWith("/uploads/")) {
        const origin = import.meta.env.DEV ? window.location.origin : API_ORIGIN;
        return `${origin}${asset.pathname}${asset.search}`;
      }
      return path;
    } catch {
      return path;
    }
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const origin = import.meta.env.DEV && normalizedPath.startsWith("/uploads/") ? window.location.origin : API_ORIGIN;
  return `${origin}${normalizedPath}`;
}

export function apiRequest(path, requestOptions = {}) {
  const method = String(requestOptions.method || "GET").toUpperCase();
  if (method !== "GET" || requestOptions.signal) {
    return performApiRequest(path, requestOptions);
  }

  const requestKey = JSON.stringify([
    path,
    requestOptions.token || "",
    requestOptions.headers || {},
    requestOptions.cache || "default",
    requestOptions.credentials || "include",
  ]);
  const existingRequest = inFlightGetRequests.get(requestKey);
  if (existingRequest) return existingRequest;

  const request = performApiRequest(path, requestOptions);
  const trackedRequest = request.finally(() => {
    if (inFlightGetRequests.get(requestKey) === trackedRequest) {
      inFlightGetRequests.delete(requestKey);
    }
  });
  inFlightGetRequests.set(requestKey, trackedRequest);
  return trackedRequest;
}

async function performApiRequest(path, { method = "GET", body, token, ...options } = {}) {
  let response;
  let activeToken = token;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  try {
    const send = (authToken) => fetch(`${API_BASE_URL}${path}`, {
        ...options,
        credentials: options.credentials || "include",
        method,
        headers: {
          Accept: "application/json",
          ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          ...options.headers,
        },
        ...(body ? { body: isFormData ? body : JSON.stringify(body) } : {}),
      });
    response = await send(activeToken);
    if (response.status === 401 && activeToken && path !== "/auth/refresh" && path !== "/auth/signout") {
      const renewedSession = await refreshAuthSession();
      if (renewedSession?.accessToken) {
        activeToken = renewedSession.accessToken;
        response = await send(activeToken);
      }
    }
  } catch {
    const error = new Error("Could not reach the API. Check that the backend is running and the API URL is correct.");
    error.notificationShown = true;
    if (window.location.pathname.startsWith("/dashboard")) {
      window.dispatchEvent(new CustomEvent("blinq:route-error", { detail: { code: "500" } }));
    } else {
      notifyError(error.message);
    }
    throw error;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.success === false) {
    const error = new Error(payload?.message || `The request failed with status ${response.status}.`);
    error.status = response.status;
    error.notificationShown = true;
    const dashboardRequest = window.location.pathname.startsWith("/dashboard");
    if (response.status === 401 && activeToken) {
      window.dispatchEvent(new Event("blinq:session-expired"));
    } else if (response.status === 403 && dashboardRequest) {
      window.dispatchEvent(new CustomEvent("blinq:route-error", { detail: { code: "403" } }));
    } else if (response.status >= 500 && dashboardRequest) {
      window.dispatchEvent(new CustomEvent("blinq:route-error", { detail: { code: "500" } }));
    } else if (!(response.status === 401 && error.message === "Authentication required" && !token)) {
      notifyError(error.message);
    }
    throw error;
  }

  return payload;
}

