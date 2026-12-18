import { api, TOKEN_KEY } from "./api";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export const DEFAULT_STREAMLIT_URL =
  "https://appapppy-vlfd3uefnzxeklezwakvnz.streamlit.app/";

export const STREAMLIT_DASHBOARD_URL =
  import.meta.env.VITE_STREAMLIT_DASHBOARD_URL || DEFAULT_STREAMLIT_URL;

export function getStreamlitEmbedUrl(baseUrl = STREAMLIT_DASHBOARD_URL) {
  try {
    const url = new URL(baseUrl);
    if (!url.searchParams.has("embed")) {
      url.searchParams.set("embed", "true");
    }
    return url.toString();
  } catch {
    return baseUrl;
  }
}

function buildQueryParams(filters = {}) {
  const params = new URLSearchParams();
  if (filters.startDate) params.set("startDate", filters.startDate);
  if (filters.endDate) params.set("endDate", filters.endDate);
  if (filters.source && filters.source !== "all") params.set("source", filters.source);
  if (filters.status && filters.status !== "all") params.set("status", filters.status);
  if (filters.paymentStatus && filters.paymentStatus !== "all") {
    params.set("paymentStatus", filters.paymentStatus);
  }
  return params;
}

export function getOrderAnalytics(filters = {}) {
  const qs = buildQueryParams(filters).toString();
  return api.get(`/admin/analytics${qs ? `?${qs}` : ""}`);
}

export async function downloadAnalyticsCsv(type = "orders", filters = {}) {
  const params = buildQueryParams(filters);
  params.set("type", type);

  const token = sessionStorage.getItem(TOKEN_KEY);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(
    `${BASE_URL}/admin/analytics/export?${params.toString()}`,
    { method: "GET", headers }
  );

  if (!response.ok) {
    if (response.status === 401 && token) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.assign("/admin/login");
    }
    const json = await response.json().catch(() => ({}));
    throw new Error(json.message || "Gagal mengunduh laporan CSV.");
  }

  const blob = await response.blob();
  const disposition = response.headers.get("Content-Disposition") || "";
  const match = disposition.match(/filename="([^"]+)"/i);
  const fallbackName =
    type === "items" ? "abata-order_items_clean.csv" : "abata-orders_clean.csv";
  const filename = match?.[1] || fallbackName;

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  return filename;
}
