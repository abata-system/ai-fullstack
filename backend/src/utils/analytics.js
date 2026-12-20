const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export const STATUS_LABELS = {
    menunggu_pembayaran: 'Menunggu Pembayaran',
    dibayar: 'Dibayar',
    diproses: 'Diproses',
    siap_kirim: 'Siap Kirim',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
    kedaluwarsa: 'Kedaluwarsa',
};

export const PAYMENT_STATUS_LABELS = {
    belum_dibayar: 'Belum dibayar',
    menunggu_verifikasi: 'Menunggu verifikasi',
    dibayar: 'Dibayar',
    ditolak: 'Ditolak',
};

export const SOURCE_LABELS = {
    online: 'Online',
    offline: 'Offline',
};

export const PICKUP_LABELS = {
    ambil_sendiri: 'Ambil Sendiri',
    ojek_online: 'Ojek Online',
    langsung_outlet: 'Langsung di Outlet',
};

const PROVIDER_LABELS = {
    SHOPEEPAY: 'ShopeePay',
    DANA: 'DANA',
    GOPAY: 'GoPay',
    MBANK: 'M-Banking',
};

const VALUE_BUCKETS = [
    { key: 'lt_20k', label: '< Rp20rb', min: 0, max: 19999 },
    { key: '20k_35k', label: 'Rp20rb - Rp35rb', min: 20000, max: 35000 },
    { key: '35k_50k', label: 'Rp35rb - Rp50rb', min: 35001, max: 50000 },
    { key: '50k_75k', label: 'Rp50rb - Rp75rb', min: 50001, max: 75000 },
    { key: 'gt_75k', label: '> Rp75rb', min: 75001, max: Infinity },
];

const TIME_SLOTS = [
    { key: 'pagi', label: 'Pagi (06-11)', startHour: 6, endHour: 10 },
    { key: 'siang', label: 'Siang (11-15)', startHour: 11, endHour: 14 },
    { key: 'sore', label: 'Sore (15-18)', startHour: 15, endHour: 17 },
    { key: 'malam', label: 'Malam (18-24)', startHour: 18, endHour: 23 },
    { key: 'dini_hari', label: 'Dini Hari (00-06)', startHour: 0, endHour: 5 },
];

function isAddonCategory(categoryName) {
    return /(add[\s-]*on|saus|topping|sambal|minuman)/i.test(String(categoryName || ''));
}

export function toWibDateKey(dateInput) {
    const dt = new Date(dateInput);
    if (Number.isNaN(dt.getTime())) return null;
    const shifted = new Date(dt.getTime() + WIB_OFFSET_MS);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function toWibHour(dateInput) {
    const dt = new Date(dateInput);
    if (Number.isNaN(dt.getTime())) return null;
    const shifted = new Date(dt.getTime() + WIB_OFFSET_MS);
    return shifted.getUTCHours();
}

export function toWibDateTimeString(dateInput) {
    const dt = new Date(dateInput);
    if (Number.isNaN(dt.getTime())) return '';
    const shifted = new Date(dt.getTime() + WIB_OFFSET_MS);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    const hh = String(shifted.getUTCHours()).padStart(2, '0');
    const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
    const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}:${ss}`;
}

export function wibDateRangeToUtc({ startDate, endDate }) {
    const range = {};
    if (startDate) {
        const [y, m, d] = startDate.split('-').map(Number);
        range.gte = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0) - WIB_OFFSET_MS);
    }
    if (endDate) {
        const [y, m, d] = endDate.split('-').map(Number);
        range.lte = new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999) - WIB_OFFSET_MS);
    }
    return Object.keys(range).length > 0 ? range : undefined;
}

export function calcOrderTotal(order) {
    return (order.item ?? []).reduce(
        (sum, line) => sum + Number(line.hargaSatuan) * Number(line.jumlah),
        0
    );
}

export function calcOrderItemsCount(order) {
    return (order.item ?? []).reduce((sum, line) => sum + Number(line.jumlah), 0);
}

export function formatPaymentMethodGroup(order) {
    const p = order.pembayaran;
    if (p?.providerQris) {
        const label = PROVIDER_LABELS[p.providerQris] ?? p.providerQris;
        return { key: `qris_${p.providerQris.toLowerCase()}`, label: `QRIS (${label})` };
    }
    if (p?.metode === 'tunai') return { key: 'tunai', label: 'Tunai' };
    if (p?.metode === 'transfer_bank') return { key: 'transfer_bank', label: 'Transfer Bank' };
    if (order.sumber === 'offline') return { key: 'outlet', label: 'Pembayaran Outlet' };
    return { key: 'qris', label: 'QRIS' };
}

export function formatPaymentMethodDetail(order) {
    const p = order.pembayaran;
    if (p?.providerQris) {
        const label = PROVIDER_LABELS[p.providerQris] ?? p.providerQris;
        return p.providerQris === 'MBANK' && p.namaBank
            ? `QRIS (${label} - ${p.namaBank})`
            : `QRIS (${label})`;
    }
    return formatPaymentMethodGroup(order).label;
}

const round1 = (n) => Math.round(n * 10) / 10;

const pct = (part, total) => (total > 0 ? round1((part / total) * 100) : 0);

const rupiah = (n) => `Rp${Math.round(n).toLocaleString('id-ID')}`;

function calcMedian(sortedNumbers) {
    const n = sortedNumbers.length;
    if (n === 0) return 0;
    const mid = Math.floor(n / 2);
    return n % 2 === 0
        ? Math.round((sortedNumbers[mid - 1] + sortedNumbers[mid]) / 2)
        : sortedNumbers[mid];
}

export function buildOperationalInsights({
    summary,
    bySource,
    topProducts,
    dailyTrend,
    timeSlots,
    addonSummary,
}) {
    const insights = [];

    if (summary.totalOrders === 0) {
        insights.push({
            type: 'info',
            title: 'Belum ada transaksi pada filter ini',
            description:
                'Ubah rentang tanggal atau filter untuk melihat ringkasan, atau gunakan fitur Impor CSV untuk menganalisis file laporan pesanan.',
        });
        return insights;
    }

    if (summary.pendingVerificationOrders > 0) {
        insights.push({
            type: 'warning',
            title: `${summary.pendingVerificationOrders} pesanan menunggu verifikasi pembayaran`,
            description:
                'Pelanggan sudah mengunggah bukti bayar. Periksa dan konfirmasi di menu Daftar Pesanan agar pesanan segera diproses.',
        });
    }

    const activeSources = bySource.filter((s) => s.orderCount > 0);
    if (activeSources.length > 0) {
        const dominant = [...activeSources].sort((a, b) => b.orderCount - a.orderCount)[0];
        insights.push({
            type: 'info',
            title: `Kanal dominan: ${dominant.label} (${dominant.sharePercent}%)`,
            description: `${dominant.orderCount} dari ${summary.totalOrders} pesanan berasal dari kanal ${dominant.label.toLowerCase()} dengan nilai ${rupiah(dominant.grossValue)}.`,
        });
    }

    if (topProducts.length > 0) {
        const best = topProducts[0];
        insights.push({
            type: 'success',
            title: `Menu terlaris: ${best.name}`,
            description: `Terjual ${best.quantity} porsi (${best.sharePercent}% dari total porsi) dengan nilai ${rupiah(best.grossValue)}. Pastikan ketersediaan bahan baku menu ini selalu siap.`,
        });
    }

    if (timeSlots && timeSlots.length > 0) {
        const peakSlot = [...timeSlots].sort((a, b) => b.orderCount - a.orderCount)[0];
        if (peakSlot && peakSlot.orderCount > 0) {
            insights.push({
                type: 'info',
                title: `Waktu tersibuk: ${peakSlot.label}`,
                description: `${peakSlot.orderCount} pesanan (${peakSlot.sharePercent}%) masuk pada rentang waktu ini dengan nilai ${rupiah(peakSlot.grossValue)}. Siapkan stok gorengan dan kemasan sebelum jam puncak.`,
            });
        }
    }

    if (addonSummary && addonSummary.ordersWithAddon > 0 && addonSummary.topAddons.length > 0) {
        const favAddon = addonSummary.topAddons[0];
        insights.push({
            type: 'success',
            title: `Add-on menyertai ${addonSummary.addonAttachRate}% pesanan`,
            description: `Tambahan terpopuler adalah ${favAddon.name} (${favAddon.quantity} porsi, ${rupiah(favAddon.grossValue)}). Peluang paket bundling untuk menaikkan nilai transaksi rata-rata.`,
        });
    }

    if (dailyTrend.length >= 2) {
        const busiest = [...dailyTrend].sort((a, b) => b.orderCount - a.orderCount)[0];
        if (busiest.orderCount > 0) {
            insights.push({
                type: 'info',
                title: `Hari tersibuk: ${busiest.date} (${busiest.orderCount} pesanan)`,
                description: `Total nilai pesanan pada hari tersebut mencapai ${rupiah(busiest.grossValue)} (${busiest.itemsSold} porsi terjual).`,
            });
        }
    }

    if (summary.totalOrders >= 3 && summary.cancelledRate >= 15) {
        insights.push({
            type: 'warning',
            title: `Tingkat pembatalan cukup tinggi (${summary.cancelledRate}%)`,
            description: `${summary.cancelledOrders} dari ${summary.totalOrders} pesanan dibatalkan. Evaluasi waktu konfirmasi pembayaran atau ketersediaan stok menu.`,
        });
    } else if (summary.paidOrders > 0) {
        insights.push({
            type: 'success',
            title: `Rasio pembayaran terkonfirmasi ${summary.paidRate}%`,
            description: `Rata-rata nilai pesanan terbayar sebesar ${rupiah(summary.averagePaidOrderValue)} dari ${summary.paidOrders} pesanan dibayar.`,
        });
    }

    return insights;
}

export function buildAnalyticsReport(orders, filters = {}) {
    let grossOrderValue = 0;
    let paidOrderValue = 0;
    let paidOrders = 0;
    let unpaidOrders = 0;
    let pendingVerificationOrders = 0;
    let rejectedPaymentOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;
    let activeOrders = 0;
    let totalItemsSold = 0;
    let paidItemsSold = 0;
    let ordersWithAddon = 0;

    const orderTotals = [];
    const valueBucketCounts = VALUE_BUCKETS.map((b) => ({
        key: b.key,
        label: b.label,
        orderCount: 0,
        grossValue: 0,
    }));
    const timeSlotMap = new Map(
        TIME_SLOTS.map((slot) => [
            slot.key,
            { key: slot.key, label: slot.label, orderCount: 0, grossValue: 0 },
        ])
    );

    const dailyMap = new Map();
    const sourceMap = new Map([
        ['online', { source: 'online', label: SOURCE_LABELS.online, orderCount: 0, paidOrderCount: 0, grossValue: 0, paidValue: 0 }],
        ['offline', { source: 'offline', label: SOURCE_LABELS.offline, orderCount: 0, paidOrderCount: 0, grossValue: 0, paidValue: 0 }],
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
    const productMap = new Map();
    const addonMap = new Map();
    const categoryMap = new Map();

    const recentOrders = [];

    for (const order of orders) {
        const total = calcOrderTotal(order);
        const itemCount = calcOrderItemsCount(order);
        const paymentStatus = order.pembayaran?.status ?? 'belum_dibayar';
        const isPaid = paymentStatus === 'dibayar';

        orderTotals.push(total);
        grossOrderValue += total;
        totalItemsSold += itemCount;

        const bucketIdx = VALUE_BUCKETS.findIndex((b) => total >= b.min && total <= b.max);
        if (bucketIdx >= 0) {
            valueBucketCounts[bucketIdx].orderCount += 1;
            valueBucketCounts[bucketIdx].grossValue += total;
        }

        const wibHour = toWibHour(order.createdAt);
        if (wibHour !== null) {
            const slotDef = TIME_SLOTS.find((s) => wibHour >= s.startHour && wibHour <= s.endHour);
            if (slotDef) {
                const slot = timeSlotMap.get(slotDef.key);
                slot.orderCount += 1;
                slot.grossValue += total;
            }
        }

        if (isPaid) {
            paidOrders += 1;
            paidOrderValue += total;
            paidItemsSold += itemCount;
        } else {
            unpaidOrders += 1;
            if (paymentStatus === 'menunggu_verifikasi') pendingVerificationOrders += 1;
            if (paymentStatus === 'ditolak') rejectedPaymentOrders += 1;
        }

        if (order.status === 'selesai') completedOrders += 1;
        else if (order.status === 'dibatalkan') cancelledOrders += 1;
        else activeOrders += 1;

        const dateKey = toWibDateKey(order.createdAt);
        if (dateKey) {
            if (!dailyMap.has(dateKey)) {
                dailyMap.set(dateKey, {
                    date: dateKey,
                    orderCount: 0,
                    paidOrderCount: 0,
                    grossValue: 0,
                    paidValue: 0,
                    itemsSold: 0,
                });
            }
            const day = dailyMap.get(dateKey);
            day.orderCount += 1;
            day.grossValue += total;
            day.itemsSold += itemCount;
            if (isPaid) {
                day.paidOrderCount += 1;
                day.paidValue += total;
            }
        }

        const srcEntry = sourceMap.get(order.sumber) ?? {
            source: order.sumber,
            label: SOURCE_LABELS[order.sumber] ?? order.sumber,
            orderCount: 0,
            paidOrderCount: 0,
            grossValue: 0,
            paidValue: 0,
        };
        srcEntry.orderCount += 1;
        srcEntry.grossValue += total;
        if (isPaid) {
            srcEntry.paidOrderCount += 1;
            srcEntry.paidValue += total;
        }
        sourceMap.set(order.sumber, srcEntry);

        if (!statusMap.has(order.status)) {
            statusMap.set(order.status, {
                status: order.status,
                label: STATUS_LABELS[order.status] ?? order.status,
                orderCount: 0,
                grossValue: 0,
            });
        }
        const stEntry = statusMap.get(order.status);
        stEntry.orderCount += 1;
        stEntry.grossValue += total;

        if (!paymentStatusMap.has(paymentStatus)) {
            paymentStatusMap.set(paymentStatus, {
                status: paymentStatus,
                label: PAYMENT_STATUS_LABELS[paymentStatus] ?? paymentStatus,
                orderCount: 0,
                grossValue: 0,
            });
        }
        const psEntry = paymentStatusMap.get(paymentStatus);
        psEntry.orderCount += 1;
        psEntry.grossValue += total;

        const pm = formatPaymentMethodGroup(order);
        if (!paymentMethodMap.has(pm.key)) {
            paymentMethodMap.set(pm.key, {
                method: pm.key,
                label: pm.label,
                orderCount: 0,
                grossValue: 0,
            });
        }
        const pmEntry = paymentMethodMap.get(pm.key);
        pmEntry.orderCount += 1;
        pmEntry.grossValue += total;

        const pickupKey =
            order.metodePengambilan ?? (order.sumber === 'offline' ? 'langsung_outlet' : 'ambil_sendiri');
        if (!pickupMap.has(pickupKey)) {
            pickupMap.set(pickupKey, {
                method: pickupKey,
                label: PICKUP_LABELS[pickupKey] ?? pickupKey,
                orderCount: 0,
                grossValue: 0,
            });
        }
        const pkEntry = pickupMap.get(pickupKey);
        pkEntry.orderCount += 1;
        pkEntry.grossValue += total;

        const seenMenusInOrder = new Set();
        let hasAddonInOrder = false;
        for (const line of order.item ?? []) {
            const qty = Number(line.jumlah);
            const price = Number(line.hargaSatuan);
            const lineTotal = qty * price;
            const category = line.menu?.kategori?.nama ?? 'Lainnya';
            const menuKey = String(line.menuId);

            if (!productMap.has(menuKey)) {
                productMap.set(menuKey, {
                    menuId: menuKey,
                    name: line.namaMenu,
                    category,
                    isAvailable: line.menu?.tersedia ?? true,
                    quantity: 0,
                    grossValue: 0,
                    paidQuantity: 0,
                    paidValue: 0,
                    orderCount: 0,
                });
            }
            const prod = productMap.get(menuKey);
            prod.quantity += qty;
            prod.grossValue += lineTotal;
            if (isPaid) {
                prod.paidQuantity += qty;
                prod.paidValue += lineTotal;
            }
            if (!seenMenusInOrder.has(menuKey)) {
                prod.orderCount += 1;
                seenMenusInOrder.add(menuKey);
            }

            if (isAddonCategory(category)) {
                hasAddonInOrder = true;
                if (!addonMap.has(menuKey)) {
                    addonMap.set(menuKey, {
                        menuId: menuKey,
                        name: line.namaMenu,
                        category,
                        quantity: 0,
                        grossValue: 0,
                    });
                }
                const addon = addonMap.get(menuKey);
                addon.quantity += qty;
                addon.grossValue += lineTotal;
            }

            if (!categoryMap.has(category)) {
                categoryMap.set(category, { category, quantity: 0, grossValue: 0 });
            }
            const cat = categoryMap.get(category);
            cat.quantity += qty;
            cat.grossValue += lineTotal;
        }
        if (hasAddonInOrder) ordersWithAddon += 1;

        if (recentOrders.length < 50) {
            recentOrders.push({
                id: String(order.id),
                code: order.kode,
                createdAt: new Date(order.createdAt).toISOString(),
                source: order.sumber,
                status: order.status,
                paymentStatus,
                paymentMethod: formatPaymentMethodDetail(order),
                pickupMethod: pickupKey,
                totalItems: itemCount,
                totalAmount: total,
                customerName: order.namaPelanggan || '-',
            });
        }
    }

    const totalOrders = orders.length;
    const averagePaidOrderValue = paidOrders > 0 ? Math.round(paidOrderValue / paidOrders) : 0;
    const averageItemsPerOrder = totalOrders > 0 ? round1(totalItemsSold / totalOrders) : 0;

    const sortedTotals = [...orderTotals].sort((a, b) => a - b);
    const minOrderValue = sortedTotals.length > 0 ? sortedTotals[0] : 0;
    const maxOrderValue = sortedTotals.length > 0 ? sortedTotals[sortedTotals.length - 1] : 0;
    const medianOrderValue = calcMedian(sortedTotals);

    const onlineStat = sourceMap.get('online');
    const offlineStat = sourceMap.get('offline');

    const summary = {
        totalOrders,
        paidOrders,
        unpaidOrders,
        pendingVerificationOrders,
        rejectedPaymentOrders,
        activeOrders,
        completedOrders,
        cancelledOrders,
        totalItemsSold,
        paidItemsSold,
        grossOrderValue,
        paidOrderValue,
        averagePaidOrderValue,
        averageItemsPerOrder,
        minOrderValue,
        medianOrderValue,
        maxOrderValue,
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
        valueSharePercent: pct(s.grossValue, grossOrderValue),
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
            sharePercent: pct(p.quantity, totalItemsSold),
            valueSharePercent: pct(p.grossValue, grossOrderValue),
        }))
        .sort((a, b) => b.quantity - a.quantity || b.grossValue - a.grossValue);

    const byCategory = [...categoryMap.values()]
        .map((c) => ({
            ...c,
            sharePercent: pct(c.quantity, totalItemsSold),
            valueSharePercent: pct(c.grossValue, grossOrderValue),
        }))
        .sort((a, b) => b.quantity - a.quantity || b.grossValue - a.grossValue);

    const orderValueDistribution = valueBucketCounts.map((b) => ({
        ...b,
        sharePercent: pct(b.orderCount, totalOrders),
    }));

    const timeSlots = [...timeSlotMap.values()].map((s) => ({
        ...s,
        sharePercent: pct(s.orderCount, totalOrders),
    }));

    const totalAddonQty = [...addonMap.values()].reduce((sum, a) => sum + a.quantity, 0);
    const totalAddonValue = [...addonMap.values()].reduce((sum, a) => sum + a.grossValue, 0);
    const addonSummary = {
        ordersWithAddon,
        addonAttachRate: pct(ordersWithAddon, totalOrders),
        totalAddonQty,
        totalAddonValue,
        topAddons: [...addonMap.values()]
            .map((a) => ({ ...a, sharePercent: pct(a.quantity, totalAddonQty) }))
            .sort((a, b) => b.quantity - a.quantity || b.grossValue - a.grossValue),
    };

    const insights = buildOperationalInsights({
        summary,
        bySource,
        topProducts,
        dailyTrend,
        timeSlots,
        addonSummary,
    });

    return {
        generatedAt: new Date().toISOString(),
        dataSource: 'application_database',
        filters: {
            startDate: filters.startDate ?? null,
            endDate: filters.endDate ?? null,
            source: filters.source ?? 'all',
            status: filters.status ?? 'all',
            paymentStatus: filters.paymentStatus ?? 'all',
        },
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

function escapeCsvCell(value) {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

function toCsv(headers, rows) {
    const lines = [headers.map(escapeCsvCell).join(',')];
    for (const row of rows) {
        lines.push(row.map(escapeCsvCell).join(','));
    }
    return `${lines.join('\r\n')}\r\n`;
}

// Pemetaan nama menu aplikasi ke kode menu standar katalog tim Data Science
const DS_MENU_ID_BY_NAME = {
    'nasi kebuli sayap': 'KBL-SAYAP',
    'paket nasi kebuli sayap': 'KBL-SAYAP',
    'nasi kebuli dada': 'KBL-DADA-ATAS',
    'paket nasi kebuli dada/paha atas': 'KBL-DADA-ATAS',
    'nasi kebuli paha': 'KBL-PAHA-BAWAH',
    'paket nasi kebuli paha bawah': 'KBL-PAHA-BAWAH',
    'nasi kebuli': 'KBL-NASI',
    'nasi kebuli saja': 'KBL-NASI',
    'nasi kebuli kulit': 'KBL-KULIT',
    'nasi putih sayap': 'PUTIH-SAYAP',
    'paket nasi putih sayap': 'PUTIH-SAYAP',
    'nasi putih dada': 'PUTIH-DADA-ATAS',
    'paket nasi putih dada/paha atas': 'PUTIH-DADA-ATAS',
    'nasi putih paha': 'PUTIH-PAHA-BAWAH',
    'paket nasi putih paha bawah': 'PUTIH-PAHA-BAWAH',
    'nasi putih': 'PUTIH-NASI',
    'nasi putih saja': 'PUTIH-NASI',
    'nasi putih kulit': 'PUTIH-KULIT',
};

function resolveDsMenuId(line) {
    const normalized = String(line.namaMenu || '').trim().toLowerCase();
    return DS_MENU_ID_BY_NAME[normalized] ?? String(line.menuId);
}

// Skema ekspor CSV terstandar tanpa data pribadi sensitif pelanggan (nomor ponsel / alamat)
export function buildOrdersCsv(orders) {
    const headers = [
        'order_id',
        'order_datetime',
        'order_source',
        'payment_method',
        'payment_status',
        'order_status',
        'fulfillment_method',
        'total_items',
        'total_amount',
        'data_origin',
    ];
    const rows = orders.map((order) => {
        const paymentStatus = order.pembayaran?.status ?? 'belum_dibayar';
        const pickupKey =
            order.metodePengambilan ?? (order.sumber === 'offline' ? 'langsung_outlet' : 'ambil_sendiri');
        return [
            order.kode,
            toWibDateTimeString(order.createdAt),
            SOURCE_LABELS[order.sumber] ?? order.sumber,
            formatPaymentMethodDetail(order),
            PAYMENT_STATUS_LABELS[paymentStatus] ?? paymentStatus,
            STATUS_LABELS[order.status] ?? order.status,
            PICKUP_LABELS[pickupKey] ?? pickupKey,
            calcOrderItemsCount(order),
            calcOrderTotal(order),
            'application_database',
        ];
    });
    return toCsv(headers, rows);
}

export function buildOrderItemsCsv(orders) {
    const headers = [
        'order_item_id',
        'order_id',
        'menu_id',
        'item_name',
        'category',
        'quantity',
        'unit_price',
        'line_total',
        'data_origin',
    ];
    const rows = [];
    for (const order of orders) {
        (order.item ?? []).forEach((line, idx) => {
            const qty = Number(line.jumlah);
            const price = Number(line.hargaSatuan);
            rows.push([
                `${order.kode}-ITM-${String(idx + 1).padStart(2, '0')}`,
                order.kode,
                resolveDsMenuId(line),
                line.namaMenu,
                line.menu?.kategori?.nama ?? 'Lainnya',
                qty,
                price,
                qty * price,
                'application_database',
            ]);
        });
    }
    return toCsv(headers, rows);
}
