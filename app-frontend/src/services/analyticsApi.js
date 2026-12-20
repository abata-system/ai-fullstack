import { api, apiClient, TOKEN_KEY } from "./api";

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

  let response;
  try {
    response = await apiClient.get(`/admin/analytics/export?${params.toString()}`, {
      responseType: "blob",
      skipAuth: false,
    });
  } catch (err) {
    const status = err.response?.status;
    if (status === 401 && sessionStorage.getItem(TOKEN_KEY)) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.assign("/admin/login");
    }
    if (err.response?.data instanceof Blob) {
      const text = await err.response.data.text().catch(() => "");
      let serverMessage = "";
      try {
        const json = JSON.parse(text);
        if (typeof json?.message === "string") serverMessage = json.message;
      } catch {
        serverMessage = "";
      }
      throw new Error(serverMessage || "Gagal mengunduh laporan CSV.");
    }
    throw new Error("Gagal mengunduh laporan CSV.");
  }

  const blob = response.data;
  const disposition = response.headers["content-disposition"] || "";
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
