export const ORDER_STATUS = {
  MENUNGGU_PEMBAYARAN: "menunggu_pembayaran",
  DIBAYAR: "dibayar",
  DIPROSES: "diproses",
  SIAP_KIRIM: "siap_kirim",
  SELESAI: "selesai",
  DIBATALKAN: "dibatalkan",
  KEDALUWARSA: "kedaluwarsa",
};

export const STATUS_LABEL = {
  menunggu_pembayaran: "Menunggu",
  belum_dibayar: "Belum dibayar",
  dibayar: "Dibayar",
  diproses: "Diproses",
  siap_kirim: "Siap Kirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
  kedaluwarsa: "Kedaluwarsa",
};

export const STATUS_FLOW = [
  "menunggu_pembayaran",
  "dibayar",
  "diproses",
  "siap_kirim",
  "selesai",
];

export const ORDER_SOURCE = {
  ONLINE: "online",
  OFFLINE: "offline",
};

export const ORDER_TABS = [
  { key: "semua", label: "Semua" },
  { key: "online", label: "Online" },
  { key: "offline", label: "Offline" },
];

export const PAYMENT_STATUS = {
  BELUM_DIBAYAR: "belum_dibayar",
  DIBAYAR: "dibayar",
};

export const NEXT_STATUS = {
  dibayar: "diproses",
  diproses: "siap_kirim",
  siap_kirim: "selesai",
};

export const UPDATE_STEPS = [
  { key: "dibayar", label: "Dibayar" },
  { key: "diproses", label: "Diproses" },
  { key: "siap_kirim", label: "Siap diambil / dikirim" },
  { key: "selesai", label: "Selesai" },
];

export const DELETABLE_STATUSES = [
  ORDER_STATUS.SELESAI,
  ORDER_STATUS.DIBATALKAN,
  ORDER_STATUS.KEDALUWARSA,
];

// Online: hanya Selesai atau Dibatalkan. Offline, kedaluwarsa: tidak punya update status, jadi selalu boleh dihapus.
export const canDeleteOrder = (order) =>
  order.source === ORDER_SOURCE.OFFLINE || DELETABLE_STATUSES.includes(order.status);

export const QRIS_PROVIDERS = [
  { value: 'SHOPEEPAY', label: 'ShopeePay' },
  { value: 'DANA', label: 'DANA' },
  { value: 'GOPAY', label: 'GoPay' },
  { value: 'MBANK', label: 'm-Banking' },
];
