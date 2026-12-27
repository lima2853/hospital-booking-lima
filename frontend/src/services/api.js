class ApiClientError extends Error {
  status;
  errors;
  constructor(status, message, errors = []) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}
function resolveApiBaseUrl() {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (!raw) return "/api/v1";
  const cleaned = raw.replace(/\/+$/, "");
  return cleaned.endsWith("/api/v1") ? cleaned : `${cleaned}/api/v1`;
}
const API_BASE_URL = resolveApiBaseUrl();
async function apiRequest(endpoint, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("X-Requested-With", "XMLHttpRequest");
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include"
  });
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : null;
  if (!response.ok) {
    const message = payload && typeof payload.message === "string" ? payload.message : `Request failed (${response.status})`;
    const errors = Array.isArray(payload?.errors) ? payload.errors : [];
    throw new ApiClientError(response.status, message, errors);
  }
  return payload;
}
export {
  API_BASE_URL,
  ApiClientError,
  apiRequest
};
