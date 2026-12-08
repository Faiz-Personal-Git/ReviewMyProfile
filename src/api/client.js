import { notifyError } from "../common/notifications.js";

const configuredApiUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1")
  .trim()
  .replace(/\/+$/, "");
const API_BASE_URL = /\/api\/v1$/i.test(configuredApiUrl)
  ? configuredApiUrl
  : `${configuredApiUrl}/api/v1`;
const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin;
const inFlightGetRequests = new Map();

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
    requestOptions.credentials || "same-origin",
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
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      method,
      headers: {
        Accept: "application/json",
        ...(body && !isFormData ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      ...(body ? { body: isFormData ? body : JSON.stringify(body) } : {}),
    });
  } catch {
    const error = new Error("Could not reach the API. Check that the backend is running and the API URL is correct.");
    error.notificationShown = true;
    notifyError(error.message);
    throw error;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.success === false) {
    const error = new Error(payload?.message || `The request failed with status ${response.status}.`);
    error.notificationShown = true;
    if (!(response.status === 401 && error.message === "Authentication required" && !token)) {
      notifyError(error.message);
    }
    throw error;
  }

  return payload;
}

