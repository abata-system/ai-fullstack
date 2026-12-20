import { prisma } from '../lib/prisma.js';
import {
    buildAnalyticsReport,
    buildOrderItemsCsv,
    buildOrdersCsv,
    wibDateRangeToUtc,
} from '../utils/analytics.js';

function buildOrderWhere(filters) {
    const where = { deletedAt: null };
    const createdAt = wibDateRangeToUtc(filters);
    if (createdAt) where.createdAt = createdAt;
    if (filters.source && filters.source !== 'all') where.sumber = filters.source;
    if (filters.status && filters.status !== 'all') where.status = filters.status;
    if (filters.paymentStatus && filters.paymentStatus !== 'all') {
        where.pembayaran = { is: { status: filters.paymentStatus } };
    }
    return where;
}

async function fetchOrdersForAnalytics(filters) {
    return prisma.pesanan.findMany({
        where: buildOrderWhere(filters),
        include: {
            item: {
                include: {
                    menu: {
                        include: { kategori: true },
                    },
                },
            },
            pembayaran: true,
        },
        orderBy: { createdAt: 'desc' },
    });
}

export const getAnalytics = async (req, res) => {
    const filters = req.validated;
    const orders = await fetchOrdersForAnalytics(filters);
    const report = buildAnalyticsReport(orders, filters);
    res.json({ data: report });
};

export const exportAnalyticsCsv = async (req, res) => {
    const filters = req.validated;
    const orders = await fetchOrdersForAnalytics(filters);

    const isItems = filters.type === 'items';
    const csv = isItems ? buildOrderItemsCsv(orders) : buildOrdersCsv(orders);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = isItems
        ? `abata-order_items_clean-${dateStamp}.csv`
        : `abata-orders_clean-${dateStamp}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
};
