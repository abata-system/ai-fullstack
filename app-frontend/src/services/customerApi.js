import { api } from "./api";

const CODES_KEY = "abata_my_order_codes";

const readCodes = () => {
    try {
        return JSON.parse(localStorage.getItem(CODES_KEY)) || [];
    } catch {
        return [];
    }
};

const rememberCode = (code) => {
    const codes = [code, ...readCodes().filter((c) => c !== code)].slice(0, 5);
    localStorage.setItem(CODES_KEY, JSON.stringify(codes));
};

export const getMenu = () => api.get("/menu", { auth: false });

export const createOrder = async (data) => {
    const order = await api.post("/orders", data, { auth: false });
    rememberCode(order.orderCode);
    return order;
};

export const trackOrder = (code) =>
    api.get(`/orders/track/${encodeURIComponent(code.trim().toUpperCase())}`, { auth: false });

export const getOrder = trackOrder;

export const getMyOrders = async () => {
    const results = await Promise.allSettled(readCodes().map((c) => trackOrder(c)));
    return results.filter((r) => r.status === "fulfilled").map((r) => r.value);
};

export const uploadPaymentProof = (code, file) => {
    const form = new FormData();
    form.append('proof', file);
    return api.postForm(`/orders/${encodeURIComponent(code)}/proof`, form, { auth: false });
};