import { getMenu } from "./customerApi";
import { api } from "./api";

// true = pakai local storage (backend belum jadi). Atur lewat file .env
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const KEY = "adminMenus";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const readSaved = () => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
};

const writeSaved = (list) => localStorage.setItem(KEY, JSON.stringify(list));

// Pertama kali dibuka: salin menu bawaan ke local storage supaya bisa diubah
const loadAll = async () => {
  const saved = readSaved();
  if (saved) return saved;
  const base = await getMenu();
  writeSaved(base);
  return base;
};

// Menu yang pernah dipesan tidak boleh dihapus permanen (riwayat pesanan bisa rusak)
const pernahDipesan = (menuId) => {
  try {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    return orders.some((o) => o.items?.some((i) => String(i.menuId) === String(menuId)));
  } catch {
    return false;
  }
};

export async function getAdminMenus() {
  if (USE_MOCK) {
    await wait(300);
    return loadAll();
  }

  const data = await api.get("/admin/menu");
  return data.menus ?? data;
}

export async function createMenu(values) {
  if (USE_MOCK) {
    await wait(400);
    const list = await loadAll();
    const menu = { id: `menu-${Date.now()}`, ...values };
    writeSaved([...list, menu]);
    return menu;
  }

  const data = await api.post("/admin/menu", values);
  return data.menu ?? data;
}

export async function updateMenu(id, values) {
  if (USE_MOCK) {
    await wait(400);
    const list = await loadAll();
    const ada = list.some((m) => String(m.id) === String(id));
    if (!ada) throw new Error("Menu tidak ditemukan.");

    const updated = list.map((m) => (String(m.id) === String(id) ? { ...m, ...values } : m));
    writeSaved(updated);
    return updated.find((m) => String(m.id) === String(id));
  }

  const data = await api.put(`/admin/menu/${id}`, values);
  return data.menu ?? data;
}

// Hasil: { deactivated: true } kalau menu pernah dipesan (hanya dinonaktifkan),
// atau { deactivated: false } kalau benar-benar dihapus.
export async function deleteMenu(id) {
  if (USE_MOCK) {
    await wait(400);
    const list = await loadAll();
    const menu = list.find((m) => String(m.id) === String(id));
    if (!menu) throw new Error("Menu tidak ditemukan.");

    if (pernahDipesan(id)) {
      writeSaved(list.map((m) => (String(m.id) === String(id) ? { ...m, isAvailable: false } : m)));
      return { deactivated: true };
    }

    writeSaved(list.filter((m) => String(m.id) !== String(id)));
    return { deactivated: false };
  }

  const data = await api.delete(`/admin/menu/${id}`);
  return { deactivated: !!data?.deactivated };
}