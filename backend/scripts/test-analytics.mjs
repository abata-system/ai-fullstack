import test from 'node:test';
import assert from 'node:assert/strict';
import {
    buildAnalyticsReport,
    buildOrderItemsCsv,
    buildOrdersCsv,
    toWibDateKey,
    wibDateRangeToUtc,
} from '../src/utils/analytics.js';
import {
    analyticsExportQuerySchema,
    analyticsQuerySchema,
} from '../src/validators/analytics.validator.js';

const sampleOrders = [
    {
        id: 1,
        kode: 'ABT-1812-100001',
        namaPelanggan: 'Budi Santoso',
        nomorPonsel: '081234567890',
        alamatPengiriman: 'Jl. Rungkut No. 1',
        catatan: '',
        metodePengambilan: 'ojek_online',
        sumber: 'online',
        status: 'selesai',
        // 2026-12-17 18:30 UTC -> 2026-12-18 01:30 WIB
        createdAt: new Date('2026-12-17T18:30:00.000Z'),
        pembayaran: {
            metode: 'qris',
            providerQris: 'SHOPEEPAY',
            namaBank: null,
            status: 'dibayar',
        },
        item: [
            {
                menuId: 1,
                namaMenu: 'Nasi Kebuli Dada',
                jumlah: 2,
                hargaSatuan: 23000,
                menu: { tersedia: true, kategori: { nama: 'Paket Nasi Kebuli' } },
            },
            {
                menuId: 11,
                namaMenu: 'Sambal Hijau',
                jumlah: 1,
                hargaSatuan: 5000,
                menu: { tersedia: true, kategori: { nama: 'Add On' } },
            },
        ],
    },
    {
        id: 2,
        kode: 'ABT-1812-100002',
        namaPelanggan: 'Sari',
        nomorPonsel: '',
        alamatPengiriman: '',
        catatan: '',
        metodePengambilan: null,
        sumber: 'offline',
        status: 'dibayar',
        // 2026-12-18 05:00 UTC -> 2026-12-18 12:00 WIB
        createdAt: new Date('2026-12-18T05:00:00.000Z'),
        pembayaran: {
            metode: 'qris',
            providerQris: null,
            namaBank: null,
            status: 'dibayar',
        },
        item: [
            {
                menuId: 1,
                namaMenu: 'Nasi Kebuli Dada',
                jumlah: 1,
                hargaSatuan: 23000,
                menu: { tersedia: true, kategori: { nama: 'Paket Nasi Kebuli' } },
            },
        ],
    },
    {
        id: 3,
        kode: 'ABT-1712-100003',
        namaPelanggan: 'Rina',
        nomorPonsel: '081299998888',
        alamatPengiriman: '',
        catatan: '',
        metodePengambilan: 'ambil_sendiri',
        sumber: 'online',
        status: 'menunggu_pembayaran',
        // 2026-12-17 04:00 UTC -> 2026-12-17 11:00 WIB
        createdAt: new Date('2026-12-17T04:00:00.000Z'),
        pembayaran: {
            metode: 'qris',
            providerQris: 'MBANK',
            namaBank: 'BCA',
            status: 'menunggu_verifikasi',
        },
        item: [
            {
                menuId: 6,
                namaMenu: 'Nasi Putih Sayap',
                jumlah: 2,
                hargaSatuan: 14000,
                menu: { tersedia: false, kategori: { nama: 'Paket Nasi Putih' } },
            },
        ],
    },
];

test('toWibDateKey shifts UTC to Asia/Jakarta (UTC+7)', () => {
    assert.equal(toWibDateKey('2026-12-17T18:30:00.000Z'), '2026-12-18');
    assert.equal(toWibDateKey('2026-12-17T16:59:59.000Z'), '2026-12-17');
});

test('wibDateRangeToUtc converts WIB day boundaries accurately', () => {
    const range = wibDateRangeToUtc({ startDate: '2026-12-18', endDate: '2026-12-18' });
    assert.equal(range.gte.toISOString(), '2026-12-17T17:00:00.000Z');
    assert.equal(range.lte.toISOString(), '2026-12-18T16:59:59.999Z');
});

test('buildAnalyticsReport aggregates KPI, daily trend, channels, products, and insights', () => {
    const report = buildAnalyticsReport(sampleOrders, { source: 'all' });

    assert.equal(report.summary.totalOrders, 3);
    assert.equal(report.summary.paidOrders, 2);
    assert.equal(report.summary.pendingVerificationOrders, 1);
    assert.equal(report.summary.grossOrderValue, 51000 + 23000 + 28000);
    assert.equal(report.summary.paidOrderValue, 51000 + 23000);
    assert.equal(report.summary.averagePaidOrderValue, 37000);
    assert.equal(report.summary.totalItemsSold, 6);
    assert.equal(report.summary.onlineOrders, 2);
    assert.equal(report.summary.offlineOrders, 1);

    // Daily trend sorted ascending in WIB
    assert.equal(report.dailyTrend.length, 2);
    assert.equal(report.dailyTrend[0].date, '2026-12-17');
    assert.equal(report.dailyTrend[0].orderCount, 1);
    assert.equal(report.dailyTrend[1].date, '2026-12-18');
    assert.equal(report.dailyTrend[1].orderCount, 2);

    // Top products sorted by quantity
    assert.equal(report.topProducts[0].name, 'Nasi Kebuli Dada');
    assert.equal(report.topProducts[0].quantity, 3);
    assert.equal(report.topProducts[0].grossValue, 69000);
    assert.equal(report.topProducts[0].orderCount, 2);

    // Order value distribution & median/min/max
    assert.equal(report.summary.minOrderValue, 23000);
    assert.equal(report.summary.medianOrderValue, 28000);
    assert.equal(report.summary.maxOrderValue, 51000);
    assert.equal(
        report.orderValueDistribution.reduce((s, b) => s + b.orderCount, 0),
        3
    );

    // Time slots (WIB)
    const siangSlot = report.timeSlots.find((s) => s.key === 'siang');
    assert.equal(siangSlot.orderCount, 2);
    const diniSlot = report.timeSlots.find((s) => s.key === 'dini_hari');
    assert.equal(diniSlot.orderCount, 1);

    // Add-on summary
    assert.equal(report.addonSummary.ordersWithAddon, 1);
    assert.equal(report.addonSummary.totalAddonQty, 1);
    assert.equal(report.addonSummary.topAddons[0].name, 'Sambal Hijau');

    // Operational insight flags pending payment verification
    assert.ok(
        report.insights.some((i) => i.type === 'warning' && i.title.includes('menunggu verifikasi'))
    );
});

test('buildAnalyticsReport handles empty orders cleanly', () => {
    const report = buildAnalyticsReport([]);
    assert.equal(report.summary.totalOrders, 0);
    assert.equal(report.summary.averagePaidOrderValue, 0);
    assert.equal(report.summary.medianOrderValue, 0);
    assert.equal(report.dailyTrend.length, 0);
    assert.equal(report.topProducts.length, 0);
    assert.equal(report.addonSummary.ordersWithAddon, 0);
    assert.equal(report.insights.length, 1);
});

test('CSV exports match Data Science schema and omit customer phone/address', () => {
    const ordersCsv = buildOrdersCsv(sampleOrders);
    const [headerLine, ...dataLines] = ordersCsv.trim().split('\r\n');
    const headers = headerLine.split(',');

    for (const reqCol of [
        'order_id',
        'order_datetime',
        'order_source',
        'payment_status',
        'order_status',
        'total_amount',
    ]) {
        assert.ok(headers.includes(reqCol), `missing required column ${reqCol}`);
    }
    assert.equal(ordersCsv.startsWith('\uFEFF'), false, 'must not contain UTF-8 BOM for pandas');
    assert.equal(dataLines.length, 3);
    assert.equal(ordersCsv.includes('081234567890'), false, 'must not leak customer phone');
    assert.equal(ordersCsv.includes('Jl. Rungkut'), false, 'must not leak customer address');

    const itemsCsv = buildOrderItemsCsv(sampleOrders);
    const [itemHeaderLine, ...itemLines] = itemsCsv.trim().split('\r\n');
    const itemHeaders = itemHeaderLine.split(',');
    for (const reqCol of ['order_id', 'menu_id', 'quantity', 'line_total']) {
        assert.ok(itemHeaders.includes(reqCol), `missing required item column ${reqCol}`);
    }
    assert.equal(
        itemHeaders.includes('menu_name'),
        false,
        'must not include menu_name so pandas catalog merge does not collide'
    );
    assert.ok(itemLines[0].includes('KBL-DADA-ATAS'), 'should map known menu to DS catalog menu_id');
    assert.equal(itemLines.length, 4);
});

test('analyticsQuerySchema validates date ranges and enums', () => {
    const ok = analyticsQuerySchema.safeParse({
        startDate: '2026-12-01',
        endDate: '2026-12-18',
        source: 'online',
        status: '',
        paymentStatus: '',
    });
    assert.equal(ok.success, true);
    assert.equal(ok.data.status, 'all');
    assert.equal(ok.data.paymentStatus, 'all');

    const badRange = analyticsQuerySchema.safeParse({
        startDate: '2026-12-20',
        endDate: '2026-12-10',
    });
    assert.equal(badRange.success, false);

    const badDate = analyticsQuerySchema.safeParse({
        startDate: '2026-02-30',
    });
    assert.equal(badDate.success, false);

    const exp = analyticsExportQuerySchema.safeParse({ type: 'items' });
    assert.equal(exp.success, true);
    assert.equal(exp.data.type, 'items');
});

test('Express analytics routes enforce admin JWT auth and query validation', async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-abata';
    const { default: jwt } = await import('jsonwebtoken');
    const { default: app } = await import('../src/app.js');

    const server = await new Promise((resolve) => {
        const s = app.listen(0, () => resolve(s));
    });

    try {
        const { port } = server.address();
        const base = `http://127.0.0.1:${port}`;

        // 1. Tanpa token -> 401
        const unauth = await fetch(`${base}/api/admin/analytics`);
        assert.equal(unauth.status, 401);

        const unauthExport = await fetch(`${base}/api/admin/analytics/export?type=orders`);
        assert.equal(unauthExport.status, 401);

        // 2. Token valid + tanggal invalid -> 400 dari Zod middleware
        const token = jwt.sign({ sub: 'admin', adminId: 1, role: 'admin' }, process.env.JWT_SECRET);
        const badReq = await fetch(
            `${base}/api/admin/analytics?startDate=2026-12-20&endDate=2026-12-01`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        assert.equal(badReq.status, 400);
        const badJson = await badReq.json();
        assert.equal(badJson.message, 'Data tidak valid');

        const badExport = await fetch(
            `${base}/api/admin/analytics/export?type=invalid_type`,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        assert.equal(badExport.status, 400);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});
