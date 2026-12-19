export const TOKEN_KEY = "abata_admin_token";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function request(path, options = {}) {
  const { auth = true, ...fetchOptions } = options;

  const token = sessionStorage.getItem(TOKEN_KEY);

  const isFormData = fetchOptions.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(fetchOptions.headers || {}),
  };

  if (auth && token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...fetchOptions,
    headers,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth && token) {
      sessionStorage.removeItem(TOKEN_KEY);
      window.location.assign("/admin/login");
    }

    const error = new Error(json.message || "Terjadi kesalahan pada server");
    error.errors = json.errors;
    error.status = response.status;
    throw error;
  }

  return json.data ?? json;
}

export const api = {
  get: (path, options = {}) =>
    request(path, { ...options, method: "GET" }),

  post: (path, body, options = {}) =>
    request(path, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),

  postForm: (path, formData, options = {}) =>
    request(path, { ...options, method: "POST", body: formData }),

  put: (path, body, options = {}) =>
    request(path, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),

  patch: (path, body, options = {}) =>
    request(path, {
      ...options,
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  delete: (path, body, options = {}) =>
    request(path, {
      ...options,
      method: "DELETE",
      body: body ? JSON.stringify(body) : undefined,
    }),
};
