// Parser & agregator CSV sisi klien untuk fitur pembaruan/analisis file CSV
// Mendukung format orders_clean.csv (baik ekspor dari aplikasi maupun dataset Data Science)
// serta opsional order_items_clean.csv.

const STATUS_LABELS = {
  menunggu_pembayaran: "Menunggu Pembayaran",
  dibayar: "Dibayar",
  diproses: "Diproses",
  siap_kirim: "Siap Kirim",
  selesai: "Selesai",
  dibatalkan: "Dibatalkan",
};

const PAYMENT_STATUS_LABELS = {
  belum_dibayar: "Belum dibayar",
  menunggu_verifikasi: "Menunggu verifikasi",
  dibayar: "Dibayar",
  ditolak: "Ditolak",
};

const VALUE_BUCKETS = [
  { key: "lt_20k", label: "< Rp20rb", min: 0, max: 19999 },
  { key: "20k_35k", label: "Rp20rb - Rp35rb", min: 20000, max: 35000 },
  { key: "35k_50k", label: "Rp35rb - Rp50rb", min: 35001, max: 50000 },
  { key: "50k_75k", label: "Rp50rb - Rp75rb", min: 50001, max: 75000 },
  { key: "gt_75k", label: "> Rp75rb", min: 75001, max: Infinity },
];

const TIME_SLOTS = [
  { key: "pagi", label: "Pagi (06-11)", startHour: 6, endHour: 10 },
  { key: "siang", label: "Siang (11-15)", startHour: 11, endHour: 14 },
  { key: "sore", label: "Sore (15-18)", startHour: 15, endHour: 17 },
  { key: "malam", label: "Malam (18-24)", startHour: 18, endHour: 23 },
  { key: "dini_hari", label: "Dini Hari (00-06)", startHour: 0, endHour: 5 },
];

const DS_CATALOG_NAMES = {
  "KBL-SAYAP": { name: "Paket Nasi Kebuli Sayap", category: "Paket Nasi Kebuli" },
  "KBL-DADA-ATAS": { name: "Paket Nasi Kebuli Dada/Paha Atas", category: "Paket Nasi Kebuli" },
  "KBL-PAHA-BAWAH": { name: "Paket Nasi Kebuli Paha Bawah", category: "Paket Nasi Kebuli" },
  "KBL-NASI": { name: "Nasi Kebuli Saja", category: "Nasi" },
  "KBL-KULIT": { name: "Kulit (Kebuli)", category: "Kulit Ayam" },
  "PUTIH-SAYAP": { name: "Paket Nasi Putih Sayap", category: "Paket Nasi Putih" },
  "PUTIH-DADA-ATAS": { name: "Paket Nasi Putih Dada/Paha Atas", category: "Paket Nasi Putih" },
  "PUTIH-PAHA-BAWAH": { name: "Paket Nasi Putih Paha Bawah", category: "Paket Nasi Putih" },
  "PUTIH-NASI": { name: "Nasi Putih Saja", category: "Nasi" },
  "PUTIH-KULIT": { name: "Kulit (Putih)", category: "Kulit Ayam" },
};

const round1 = (n) => Math.round(n * 10) / 10;
const pct = (part, total) => (total > 0 ? round1((part / total) * 100) : 0);
const rupiah = (n) => `Rp${Math.round(n).toLocaleString("id-ID")}`;

function parseCsvRows(text) {
  const clean = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && clean[i + 1] === "\n") i += 1;
      row.push(cell.trim());
      if (row.some((v) => v !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v !== "")) rows.push(row);
  }

  if (rows.length < 2) return { headers: [], records: [] };
  const headers = rows[0].map((h) => h.trim());
  const records = rows.slice(1).map((vals) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? "";
    });
    return obj;
  });
  return { headers, records };
}

function normalizeSource(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s.includes("online")) return "online";
  if (s.includes("offline")) return "offline";
  return "lainnya";
}

function normalizeStatus(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s.includes("batal")) return "dibatalkan";
  if (s.includes("selesai")) return "selesai";
  if (s.includes("siap")) return "siap_kirim";
  if (s.includes("proses")) return "diproses";
  if (s === "dibayar") return "dibayar";
  return "menunggu_pembayaran";
}

function normalizePaymentStatus(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s === "dibayar") return "dibayar";
  if (s.includes("verifikasi")) return "menunggu_verifikasi";
  if (s.includes("tolak")) return "ditolak";
  return "belum_dibayar";
}

function extractDateAndHour(rawDateTime) {
  const str = String(rawDateTime || "").trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}))?/);
  if (match) {
    return {
      dateKey: match[1],
      hour: match[2] !== undefined ? Number(match[2]) : null,
      iso: str.includes("T") ? str : str.replace(" ", "T"),
    };
  }
  const dt = new Date(str);
  if (Number.isNaN(dt.getTime())) return { dateKey: null, hour: null, iso: "" };
  return {
    dateKey: dt.toISOString().slice(0, 10),
    hour: dt.getHours(),
    iso: dt.toISOString(),
  };
}

function calcMedian(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 0 ? Math.round((sorted[mid - 1] + sorted[mid]) / 2) : sorted[mid];
}

export function parseUploadedAnalyticsCsv(ordersCsvText, itemsCsvText = "") {
  const { headers, records } = parseCsvRows(ordersCsvText);
  const required = [
    "order_id",
    "order_datetime",
    "order_source",
    "payment_status",
    "order_status",
    "total_amount",
  ];
  const missing = required.filter((col) => !headers.includes(col));
  if (missing.length > 0) {
    throw new Error(
      `Kolom wajib tidak ditemukan pada file CSV pesanan: ${missing.join(", ")}.`
    );
  }

  let parsedItems = [];
  if (itemsCsvText && itemsCsvText.trim()) {
    const itemsParsed = parseCsvRows(itemsCsvText);
    const reqItems = ["order_id", "menu_id", "quantity", "line_total"];
    const missingItems = reqItems.filter((c) => !itemsParsed.headers.includes(c));
    if (missingItems.length > 0) {
      throw new Error(
        `Kolom wajib tidak ditemukan pada file CSV item: ${missingItems.join(", ")}.`
      );
    }
    parsedItems = itemsParsed.records;
  }

  const normalizedOrders = records
    .map((r, idx) => {
      const { dateKey, hour, iso } = extractDateAndHour(r.order_datetime);
      return {
        id: `csv-${idx + 1}`,
        code: r.order_id,
        dateKey,
        hour,
        createdAt: iso || new Date().toISOString(),
        source: normalizeSource(r.order_source),
        sourceLabel: r.order_source || "Tidak diketahui",
        status: normalizeStatus(r.order_status),
        paymentStatus: normalizePaymentStatus(r.payment_status),
        paymentMethod: r.payment_method || "QRIS",
        pickupMethod: r.fulfillment_method || r.pickup_method || "-",
        totalItems: Math.max(0, Number(r.total_items) || 0),
        totalAmount: Math.max(0, Number(r.total_amount) || 0),
        dataOrigin: String(r.data_origin || "").trim().toLowerCase(),
      };
    })
    .filter((o) => Boolean(o.dateKey));

  const isSynthetic = normalizedOrders.some((o) => o.dataOrigin.includes("synthetic"));

  return {
    orders: normalizedOrders,
    items: parsedItems,
    isSynthetic,
  };
}

export function buildCsvAnalyticsReport(parsedData, filters = {}) {
  const { orders: allOrders, items: allItems, isSynthetic } = parsedData;

  const filtered = allOrders.filter((o) => {
    if (filters.startDate && o.dateKey < filters.startDate) return false;
    if (filters.endDate && o.dateKey > filters.endDate) return false;
    if (filters.source && filters.source !== "all" && o.source !== filters.source) return false;
    if (filters.status && filters.status !== "all" && o.status !== filters.status) return false;
    if (
      filters.paymentStatus &&
      filters.paymentStatus !== "all" &&
      o.paymentStatus !== filters.paymentStatus
    ) {
      return false;
    }
    return true;
  });

  const relevantIds = new Set(filtered.map((o) => o.code));

  let grossOrderValue = 0;
  let paidOrderValue = 0;
  let paidOrders = 0;
  let unpaidOrders = 0;
  let pendingVerificationOrders = 0;
  let completedOrders = 0;
  let cancelledOrders = 0;
  let totalItemsSold = 0;
  const orderTotals = [];

  const valueBuckets = VALUE_BUCKETS.map((b) => ({
    key: b.key,
    label: b.label,
    orderCount: 0,
    grossValue: 0,
  }));
  const timeSlotMap = new Map(
    TIME_SLOTS.map((s) => [s.key, { key: s.key, label: s.label, orderCount: 0, grossValue: 0 }])
  );
  const dailyMap = new Map();
  const sourceMap = new Map([
    ["online", { source: "online", label: "Online", orderCount: 0, paidOrderCount: 0, grossValue: 0, paidValue: 0 }],
    ["offline", { source: "offline", label: "Offline", orderCount: 0, paidOrderCount: 0, grossValue: 0, paidValue: 0 }],
  ]);
  const statusMap = new Map(
    Object.entries(STATUS_LABELS).map(([status, label]) => [
      status,
      { status, label, orderCount: 0, grossValue: 0 },
    ])
  );
  const paymentStatusMap = new Map(
    Object.entries(PAYMENT_STATUS_LABELS).map(([status, label]) => [
      status,
      { status, label, orderCount: 0, grossValue: 0 },
    ])
  );
  const paymentMethodMap = new Map();
  const pickupMap = new Map();

  for (const o of filtered) {
    const isPaid = o.paymentStatus === "dibayar";
    orderTotals.push(o.totalAmount);
    grossOrderValue += o.totalAmount;
    totalItemsSold += o.totalItems;

    if (isPaid) {
      paidOrders += 1;
      paidOrderValue += o.totalAmount;
    } else {
      unpaidOrders += 1;
      if (o.paymentStatus === "menunggu_verifikasi") pendingVerificationOrders += 1;
    }

    if (o.status === "selesai") completedOrders += 1;
    else if (o.status === "dibatalkan") cancelledOrders += 1;

    const bIdx = VALUE_BUCKETS.findIndex((b) => o.totalAmount >= b.min && o.totalAmount <= b.max);
    if (bIdx >= 0) {
      valueBuckets[bIdx].orderCount += 1;
      valueBuckets[bIdx].grossValue += o.totalAmount;
    }

    if (o.hour !== null) {
      const slot = TIME_SLOTS.find((s) => o.hour >= s.startHour && o.hour <= s.endHour);
      if (slot) {
        const entry = timeSlotMap.get(slot.key);
        entry.orderCount += 1;
        entry.grossValue += o.totalAmount;
      }
    }

    if (!dailyMap.has(o.dateKey)) {
      dailyMap.set(o.dateKey, {
        date: o.dateKey,
        orderCount: 0,
        paidOrderCount: 0,
        grossValue: 0,
        paidValue: 0,
        itemsSold: 0,
      });
    }
    const day = dailyMap.get(o.dateKey);
    day.orderCount += 1;
    day.grossValue += o.totalAmount;
    day.itemsSold += o.totalItems;
    if (isPaid) {
      day.paidOrderCount += 1;
      day.paidValue += o.totalAmount;
    }

    const srcKey = o.source === "online" || o.source === "offline" ? o.source : "lainnya";
    if (!sourceMap.has(srcKey)) {
      sourceMap.set(srcKey, {
        source: srcKey,
        label: o.sourceLabel || "Lainnya",
        orderCount: 0,
        paidOrderCount: 0,
        grossValue: 0,
        paidValue: 0,
      });
    }
    const src = sourceMap.get(srcKey);
    src.orderCount += 1;
    src.grossValue += o.totalAmount;
    if (isPaid) {
      src.paidOrderCount += 1;
      src.paidValue += o.totalAmount;
    }

    const st = statusMap.get(o.status);
    if (st) {
      st.orderCount += 1;
      st.grossValue += o.totalAmount;
    }

    const ps = paymentStatusMap.get(o.paymentStatus);
    if (ps) {
      ps.orderCount += 1;
      ps.grossValue += o.totalAmount;
    }

    const pmKey = o.paymentMethod;
    if (!paymentMethodMap.has(pmKey)) {
      paymentMethodMap.set(pmKey, { method: pmKey, label: pmKey, orderCount: 0, grossValue: 0 });
    }
    paymentMethodMap.get(pmKey).orderCount += 1;
    paymentMethodMap.get(pmKey).grossValue += o.totalAmount;

    const pkKey = o.pickupMethod;
    if (!pickupMap.has(pkKey)) {
      pickupMap.set(pkKey, { method: pkKey, label: pkKey, orderCount: 0, grossValue: 0 });
    }
    pickupMap.get(pkKey).orderCount += 1;
    pickupMap.get(pkKey).grossValue += o.totalAmount;
  }

  // Produk & Add-on dari CSV item (jika diunggah)
  const productMap = new Map();
  const categoryMap = new Map();
  const addonMap = new Map();
  const ordersWithAddonSet = new Set();

  for (const row of allItems) {
    if (!relevantIds.has(row.order_id)) continue;
    const menuId = String(row.menu_id || "").trim();
    const qty = Math.max(0, Number(row.quantity) || 0);
    const lineTotal = Math.max(0, Number(row.line_total) || 0);
    const catalogHit = DS_CATALOG_NAMES[menuId];
    const name = row.item_name || row.menu_name || catalogHit?.name || menuId;
    const category = row.category || catalogHit?.category || "Menu";

    if (!productMap.has(menuId)) {
      productMap.set(menuId, {
        menuId,
        name,
        category,
        isAvailable: true,
        quantity: 0,
        grossValue: 0,
        orderCount: 0,
      });
    }
    const p = productMap.get(menuId);
    p.quantity += qty;
    p.grossValue += lineTotal;
    p.orderCount += 1;

    if (!categoryMap.has(category)) {
      categoryMap.set(category, { category, quantity: 0, grossValue: 0 });
    }
    categoryMap.get(category).quantity += qty;
    categoryMap.get(category).grossValue += lineTotal;

    if (/(add[\s-]*on|saus|topping|sambal|minuman)/i.test(category)) {
      ordersWithAddonSet.add(row.order_id);
      if (!addonMap.has(menuId)) {
        addonMap.set(menuId, { menuId, name, category, quantity: 0, grossValue: 0 });
      }
      addonMap.get(menuId).quantity += qty;
      addonMap.get(menuId).grossValue += lineTotal;
    }
  }

  const totalOrders = filtered.length;
  const sortedTotals = [...orderTotals].sort((a, b) => a - b);
  const averagePaidOrderValue = paidOrders > 0 ? Math.round(paidOrderValue / paidOrders) : 0;
  const itemQtyTotal = [...productMap.values()].reduce((s, p) => s + p.quantity, 0) || totalItemsSold;

  const onlineStat = sourceMap.get("online");
  const offlineStat = sourceMap.get("offline");

  const summary = {
    totalOrders,
    paidOrders,
    unpaidOrders,
    pendingVerificationOrders,
    completedOrders,
    cancelledOrders,
    totalItemsSold,
    grossOrderValue,
    paidOrderValue,
    averagePaidOrderValue,
    averageItemsPerOrder: totalOrders > 0 ? round1(totalItemsSold / totalOrders) : 0,
    minOrderValue: sortedTotals[0] ?? 0,
    medianOrderValue: calcMedian(sortedTotals),
    maxOrderValue: sortedTotals[sortedTotals.length - 1] ?? 0,
    paidRate: pct(paidOrders, totalOrders),
    completionRate: pct(completedOrders, totalOrders),
    cancelledRate: pct(cancelledOrders, totalOrders),
    onlineOrders: onlineStat?.orderCount ?? 0,
    offlineOrders: offlineStat?.orderCount ?? 0,
    onlineValue: onlineStat?.grossValue ?? 0,
    offlineValue: offlineStat?.grossValue ?? 0,
  };

  const dailyTrend = [...dailyMap.values()].sort((a, b) => a.date.localeCompare(b.date));
  const bySource = [...sourceMap.values()].map((s) => ({
    ...s,
    sharePercent: pct(s.orderCount, totalOrders),
  }));
  const byStatus = [...statusMap.values()].map((s) => ({
    ...s,
    sharePercent: pct(s.orderCount, totalOrders),
  }));
  const byPaymentStatus = [...paymentStatusMap.values()].map((s) => ({
    ...s,
    sharePercent: pct(s.orderCount, totalOrders),
  }));
  const byPaymentMethod = [...paymentMethodMap.values()]
    .map((m) => ({ ...m, sharePercent: pct(m.orderCount, totalOrders) }))
    .sort((a, b) => b.orderCount - a.orderCount);
  const byPickupMethod = [...pickupMap.values()]
    .map((p) => ({ ...p, sharePercent: pct(p.orderCount, totalOrders) }))
    .sort((a, b) => b.orderCount - a.orderCount);
  const topProducts = [...productMap.values()]
    .map((p) => ({
      ...p,
      sharePercent: pct(p.quantity, itemQtyTotal),
      valueSharePercent: pct(p.grossValue, grossOrderValue),
    }))
    .sort((a, b) => b.quantity - a.quantity || b.grossValue - a.grossValue);
  const byCategory = [...categoryMap.values()]
    .map((c) => ({
      ...c,
      sharePercent: pct(c.quantity, itemQtyTotal),
      valueSharePercent: pct(c.grossValue, grossOrderValue),
    }))
    .sort((a, b) => b.quantity - a.quantity);
  const orderValueDistribution = valueBuckets.map((b) => ({
    ...b,
    sharePercent: pct(b.orderCount, totalOrders),
  }));
  const timeSlots = [...timeSlotMap.values()].map((s) => ({
    ...s,
    sharePercent: pct(s.orderCount, totalOrders),
  }));
  const totalAddonQty = [...addonMap.values()].reduce((s, a) => s + a.quantity, 0);
  const totalAddonValue = [...addonMap.values()].reduce((s, a) => s + a.grossValue, 0);
  const addonSummary = {
    ordersWithAddon: ordersWithAddonSet.size,
    addonAttachRate: pct(ordersWithAddonSet.size, totalOrders),
    totalAddonQty,
    totalAddonValue,
    topAddons: [...addonMap.values()]
      .map((a) => ({ ...a, sharePercent: pct(a.quantity, totalAddonQty) }))
      .sort((a, b) => b.quantity - a.quantity),
  };

  const insights = [];
  if (totalOrders === 0) {
    insights.push({
      type: "info",
      title: "Tidak ada baris CSV yang cocok dengan filter",
      description: "Ubah rentang tanggal atau reset filter untuk melihat seluruh data file CSV.",
    });
  } else {
    const dom = [...bySource].sort((a, b) => b.orderCount - a.orderCount)[0];
    if (dom) {
      insights.push({
        type: "info",
        title: `Kanal dominan pada CSV: ${dom.label} (${dom.sharePercent}%)`,
        description: `${dom.orderCount} dari ${totalOrders} pesanan bernilai ${rupiah(dom.grossValue)}.`,
      });
    }
    const peak = [...timeSlots].sort((a, b) => b.orderCount - a.orderCount)[0];
    if (peak && peak.orderCount > 0) {
      insights.push({
        type: "info",
        title: `Rentang waktu tersibuk: ${peak.label}`,
        description: `${peak.orderCount} pesanan (${peak.sharePercent}%) tercatat pada slot waktu ini.`,
      });
    }
    if (topProducts.length > 0) {
      insights.push({
        type: "success",
        title: `Menu tertinggi pada CSV: ${topProducts[0].name}`,
        description: `Tercatat ${topProducts[0].quantity} porsi (${rupiah(topProducts[0].grossValue)}).`,
      });
    }
    insights.push({
      type: "success",
      title: `Rasio pembayaran dibayar ${summary.paidRate}%`,
      description: `Rata-rata nilai pesanan terbayar ${rupiah(summary.averagePaidOrderValue)} dengan median ${rupiah(summary.medianOrderValue)}.`,
    });
  }

  const recentOrders = [...filtered]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50)
    .map((o) => ({
      id: o.id,
      code: o.code,
      createdAt: o.createdAt,
      source: o.source,
      status: o.status,
      paymentStatus: o.paymentStatus,
      paymentMethod: o.paymentMethod,
      pickupMethod: o.pickupMethod,
      totalItems: o.totalItems,
      totalAmount: o.totalAmount,
      customerName: isSynthetic ? "Data Simulasi CSV" : "Impor CSV",
      isCsvRow: true,
    }));

  return {
    generatedAt: new Date().toISOString(),
    dataSource: "uploaded_csv",
    isSynthetic,
    summary,
    dailyTrend,
    bySource,
    byStatus,
    byPaymentStatus,
    byPaymentMethod,
    byPickupMethod,
    topProducts,
    byCategory,
    orderValueDistribution,
    timeSlots,
    addonSummary,
    recentOrders,
    insights,
  };
}
