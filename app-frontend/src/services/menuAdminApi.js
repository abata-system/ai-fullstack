import { api } from "./api";

export const getAdminMenus = () => api.get("/admin/menu");

export const createMenu = (values) => api.post("/admin/menu", values);

export const updateMenu = (id, values) => api.put(`/admin/menu/${id}`, values);

export const deleteMenu = async (id) => {
  const data = await api.delete(`/admin/menu/${id}`);
  return { deactivated: !!data?.deactivated };
};