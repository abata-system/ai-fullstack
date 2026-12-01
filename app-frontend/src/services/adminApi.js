import { getMenu } from "./customerApi";
import { api } from "./api";
import { ORDER_STATUS, UPDATE_STEPS, canDeleteOrder } from "@/utils/constants.js";

// true = pakai data dari local storage (backend belum jadi). Atur lewat file .env
const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const hitungTotal = (items) =>
  items.reduce((sum, item) => sum + item.price * item.qty, 0);

const salinDetail = (order) => ({
  ...structuredClone(order),
  total: hitungTotal(order.items),
});

// Buat kode unik yang belum dipakai pesanan lain (sementara, sampai backend jadi)
const buatKode = (dipakai) => {
  let kode;
  do {
    kode = `JW${Math.floor(100000 + Math.random() * 900000)}`;
  } while (dipakai.has(kode));
  return kode;
};

// Pesanan dari bagian user, sementara di local storage.
// Pesanan yang belum punya kode langsung diberi kode, dan status bayar
const readStored = () => {
  try {
    const list = (JSON.parse(localStorage.getItem("orders")) || []).filter((o) => o.id);
    const dipakai = new Set(list.map((o) => o.orderCode).filter(Boolean));
    let berubah = false;

    const hasil = list.map((o) => {
      let next = o;

      if (o.paid === undefined) {
        next = { ...next, paid: !!o.orderCode };
        berubah = true;
      }

      if (!o.orderCode) {
        const kode = buatKode(dipakai);
        dipakai.add(kode);
        next = { ...next, orderCode: kode };
        berubah = true;
      }

      return next;
    });

    if (berubah) localStorage.setItem("orders", JSON.stringify(hasil));
    return hasil;
  } catch {
    return [];
  }
};

const toAdmin = (o, menus) => ({
  id: o.id,
  code: o.orderCode,
  source: o.source ?? "online",
  status: o.status,
  paymentStatus: o.paid ? "dibayar" : "belum_dibayar",
  createdAt: o.history?.diterima,
  customer: { name: o.customerName || "-", phone: o.phone || "-" },
  pickupMethod: o.pickupMethod,
  address: o.address,
  note: o.note,
  items: o.items.map((i) => {
    const menu = menus.find((m) => m.id === i.menuId);
    return { id: i.menuId, name: menu?.name ?? i.menuId, qty: i.qty, price: menu?.price ?? 0 };
  }),
});

// Pesanan yang sudah dihapus admin (deletedByAdmin) tidak ditampilkan lagi.
// Datanya tetap ada di local storage
const allOrders = async () => {
  const menus = await getMenu();
  return readStored()
    .filter((o) => !o.deletedByAdmin)
    .reverse()
    .map((o) => toAdmin(o, menus));
};

const findOrder = async (id) => {
  const order = (await allOrders()).find((o) => String(o.id) === String(id));
  if (!order) throw new Error("Pesanan tidak ditemukan.");
  return order;
};

const simpan = (order) => {
  const updated = readStored().map((o) =>
    o.id === order.id
      ? {
          ...o,
          status: order.status,
          paid: o.paid || order.paymentStatus === "dibayar",
          history: { ...o.history, [order.status]: new Date().toISOString() },
        }
      : o
  );
  localStorage.setItem("orders", JSON.stringify(updated));
};

export async function login({ username, password }) {
  if (USE_MOCK) {
    await wait(500);
    // Akun contoh (hanya untuk mode mock): admin / admin123
    if (username.trim() === "admin" && password === "admin123") {
      return { token: "mock-token" };
    }
    throw new Error("Username atau password salah.");
  }

  return api.post("/admin/login", { username, password }, { auth: false });
}

export async function getOrders() {
  if (USE_MOCK) {
    await wait(400);
    return (await allOrders()).map(({ id, code, source, status, createdAt }) => ({
      id,
      code,
      source,
      status,
      createdAt,
    }));
  }

  const data = await api.get("/admin/orders");
  return data.orders ?? data;
}

export async function getOrderDetail(id) {
  if (USE_MOCK) {
    await wait(400);
    return salinDetail(await findOrder(id));
  }

  const data = await api.get(`/admin/orders/${id}`);
  return data.order ?? data;
}

export async function confirmPayment(id) {
  if (USE_MOCK) {
    await wait(400);
    const order = await findOrder(id);
    order.paymentStatus = "dibayar";
    if (order.status === "menunggu_pembayaran") order.status = "dibayar";
    simpan(order);
    const hasil = await findOrder(id);
    return salinDetail(hasil);
  }

  const data = await api.patch(`/admin/orders/${id}/payment`, {});
  return data.order ?? data;
}

export async function updateOrderStatus(id, status) {
  if (USE_MOCK) {
    await wait(400);
    const order = await findOrder(id);

    const statusDikenal =
      status === ORDER_STATUS.DIBATALKAN ||
      UPDATE_STEPS.some((step) => step.key === status);

    if (!statusDikenal) {
      throw new Error("Status tidak dikenal.");
    }
    if (order.status === ORDER_STATUS.DIBATALKAN) {
      throw new Error("Pesanan yang sudah dibatalkan tidak bisa diubah.");
    }
    if (order.status === status) {
      throw new Error("Status pesanan sudah sama.");
    }
    if (status !== ORDER_STATUS.DIBATALKAN && order.paymentStatus !== "dibayar") {
      throw new Error("Konfirmasi pembayaran dulu sebelum mengubah status.");
    }

    order.status = status;
    simpan(order);
    return salinDetail(await findOrder(id));
  }

  const data = await api.patch(`/admin/orders/${id}/status`, { status });
  return data.order ?? data;
}

// Hapus pesanan: online hanya selesai/dibatalkan, offline semua status
export async function deleteOrders(ids) {
  if (USE_MOCK) {
    await wait(400);
    const list = readStored();

    const target = list.filter(
      (o) =>
        !o.deletedByAdmin &&
        canDeleteOrder(o) &&
        ids.some((id) => String(id) === String(o.id))
    );

    if (target.length === 0) {
      throw new Error("Hanya pesanan selesai atau dibatalkan yang bisa dihapus.");
    }

    const idDihapus = new Set(target.map((o) => o.id));
    const updated = list.map((o) =>
      idDihapus.has(o.id) ? { ...o, deletedByAdmin: true } : o
    );
    localStorage.setItem("orders", JSON.stringify(updated));

    return { deletedCount: target.length };
  }

  return api.delete("/admin/orders", { ids });
}

// Pesanan offline otomatis berstatus "dibayar" (pembeli bayar di tempat).
export async function createOfflineOrder({ customerName, phone, note, items }) {
  if (USE_MOCK) {
    await wait(400);
    const list = readStored();
    const dipakai = new Set(list.map((o) => o.orderCode).filter(Boolean));
    const sekarang = new Date().toISOString();

    const order = {
      id: `off-${Date.now()}`,
      orderCode: buatKode(dipakai),
      source: "offline",
      status: "dibayar",
      paid: true,
      customerName,
      phone,
      note,
      items,
      history: { diterima: sekarang, dibayar: sekarang },
    };

    localStorage.setItem("orders", JSON.stringify([...list, order]));
    return { id: order.id, code: order.orderCode };
  }

  const data = await api.post("/admin/orders", { customerName, phone, note, items });
  return data.order ?? data;
}