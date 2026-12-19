import { api } from "./api";

export const login = ({ username, password }) =>
  api.post("/admin/login", { username, password }, { auth: false });

export const getOrders = () => api.get("/admin/orders");

export const getOrderDetail = (id) => api.get(`/admin/orders/${id}`);

export const confirmPayment = (id) => api.patch(`/admin/orders/${id}/payment`, {});

export const updateOrderStatus = (id, status) =>
  api.patch(`/admin/orders/${id}/status`, { status });

export const deleteOrders = (ids) => api.delete("/admin/orders", { ids });

export const createOfflineOrder = ({ customerName, phone, note, items }) =>
  api.post("/admin/orders", { customerName, phone, note, items });