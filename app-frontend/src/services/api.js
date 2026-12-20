import axios from "axios";

export const TOKEN_KEY = "abata_admin_token";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "");

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  // Jangan memakai nama `config.auth` karena di Axios opsi tersebut dipakai untuk HTTP Basic Auth
  const attachBearer = !config.skipAuth;
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (config.data instanceof FormData) {
    if (config.headers && typeof config.headers.delete === "function") {
      config.headers.delete("Content-Type");
    } else if (config.headers) {
      delete config.headers["Content-Type"];
    }
  }

  if (attachBearer && token) {
    if (config.headers && typeof config.headers.set === "function") {
      config.headers.set("Authorization", `Bearer ${token}`);
    } else {
      config.headers = { ...(config.headers || {}), Authorization: `Bearer ${token}` };
    }
  }
  return config;
});

function toAppError(err, useAuth) {
  const status = err.response?.status;
  const payload = err.response?.data;
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (status === 401 && useAuth && token) {
    sessionStorage.removeItem(TOKEN_KEY);
    window.location.assign("/admin/login");
  }

  let message;
  if (payload && typeof payload === "object" && typeof payload.message === "string") {
    message = payload.message;
  } else if (err.code === "ECONNABORTED") {
    message = "Permintaan memakan waktu terlalu lama. Silakan coba kembali.";
  } else if (!err.response) {
    message = "Tidak dapat terhubung ke server. Periksa koneksi internet atau status backend.";
  } else {
    message = "Terjadi kesalahan pada server.";
  }

  const normalized = new Error(message);
  normalized.status = status;
  normalized.errors = payload?.errors;
  return normalized;
}

async function request(method, path, data, options = {}) {
  const { auth = true, headers, ...rest } = options;
  try {
    const response = await apiClient.request({
      method,
      url: path,
      data,
      headers,
      // Gunakan flag kustom `skipAuth` agar Axios tidak menimpa header Bearer menjadi Basic Auth
      skipAuth: !auth,
      ...rest,
    });
    const json = response.data;
    return json && typeof json === "object" && "data" in json ? json.data : json;
  } catch (err) {
    throw toAppError(err, auth);
  }
}

export const api = {
  get: (path, options = {}) => request("GET", path, undefined, options),
  post: (path, body, options = {}) => request("POST", path, body, options),
  postForm: (path, formData, options = {}) => request("POST", path, formData, options),
  put: (path, body, options = {}) => request("PUT", path, body, options),
  patch: (path, body, options = {}) => request("PATCH", path, body, options),
  delete: (path, body, options = {}) => request("DELETE", path, body, options),
};
