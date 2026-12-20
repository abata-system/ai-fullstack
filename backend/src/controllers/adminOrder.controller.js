import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { buildLines, createOrderRecord } from '../utils/orderBuilder.js';
import { parseId, buildHistory, orderTotal } from '../utils/mappers.js';
import { expireOverdueOrders, isOrderOverdue } from '../utils/orderExpiry.js';
import {
    ORDER_STATUS,
    PAYMENT_STATUS,
    ORDER_SOURCE,
    checkStatusChange,
    canDeleteOrder,
} from '../utils/orderStatus.js';

const include = { item: true, pembayaran: true, riwayat: true };

const isPaid = (o) => o.pembayaran?.status === 'dibayar';

const forRules = (o) => ({
    status: o.status,
    source: o.sumber,
    paymentStatus: isPaid(o) ? PAYMENT_STATUS.DIBAYAR : PAYMENT_STATUS.BELUM_DIBAYAR,
});

const toListItem = (o) => ({
    id: String(o.id),
    code: o.kode,
    source: o.sumber,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
});

const PROVIDER_LABEL = {
    SHOPEEPAY: 'ShopeePay',
    DANA: 'DANA',
    GOPAY: 'GoPay',
    MBANK: 'M-Banking',
};

const paymentLabel = (p) => {
    if (!p?.providerQris) return null;
    const label = PROVIDER_LABEL[p.providerQris] ?? p.providerQris;
    return p.providerQris === 'MBANK' && p.namaBank
        ? `QRIS (${label} - ${p.namaBank})`
        : `QRIS (${label})`;
};

const toDetail = (o) => ({
    id: String(o.id),
    code: o.kode,
    source: o.sumber,
    status: o.status,
    paymentStatus: isPaid(o) ? PAYMENT_STATUS.DIBAYAR : PAYMENT_STATUS.BELUM_DIBAYAR,
    paymentProofStatus: o.pembayaran?.status ?? PAYMENT_STATUS.BELUM_DIBAYAR,
    paymentNote: o.pembayaran?.catatanVerifikasi ?? null,
    paymentMethod: paymentLabel(o.pembayaran),
    paymentProof: o.pembayaran?.buktiUrl ?? null,
    paymentProofSentAt: o.pembayaran?.buktiDikirimAt?.toISOString() ?? null,
    createdAt: o.createdAt.toISOString(),
    customer: { name: o.namaPelanggan || '-', phone: o.nomorPonsel || '-' },
    pickupMethod: o.metodePengambilan,
    address: o.alamatPengiriman,
    note: o.catatan,
    history: buildHistory(o),
    items: o.item.map((i) => ({
        id: String(i.menuId),
        name: i.namaMenu,
        qty: i.jumlah,
        price: Number(i.hargaSatuan),
    })),
    total: orderTotal(o),
});

const findOrder = async (idParam) => {
    const id = parseId(idParam, 'Pesanan');
    let order = await prisma.pesanan.findFirst({ where: { id, deletedAt: null }, include });
    if (!order) throw new AppError(404, 'Pesanan tidak ditemukan.');
    if (isOrderOverdue(order)) {
        await expireOverdueOrders([order.id]);
        order = await prisma.pesanan.findFirst({ where: { id, deletedAt: null }, include });
    }
    return order;
};

export const listOrders = async (req, res) => {
    await expireOverdueOrders();
    const orders = await prisma.pesanan.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
    });
    const aktif = orders.filter((o) => o.status !== ORDER_STATUS.KEDALUWARSA);
    const kedaluwarsa = orders.filter((o) => o.status === ORDER_STATUS.KEDALUWARSA);
    res.json({ data: [...aktif, ...kedaluwarsa].map(toListItem) });
};

export const getOrderDetail = async (req, res) => {
    res.json({ data: toDetail(await findOrder(req.params.id)) });
};

export const confirmPayment = async (req, res) => {
    const order = await findOrder(req.params.id);
    if (order.status === ORDER_STATUS.DIBATALKAN) {
        throw new AppError(400, 'Pesanan yang sudah dibatalkan tidak bisa diubah.');
    }
    if (order.status === ORDER_STATUS.KEDALUWARSA) {
        throw new AppError(400, 'Pesanan sudah kedaluwarsa, pembayaran tidak bisa dikonfirmasi.');
    }

    if (!isPaid(order)) {
        const adminId = req.admin.adminId ?? null;
        const moveStatus = order.status === ORDER_STATUS.MENUNGGU_PEMBAYARAN;

        await prisma.$transaction([
        prisma.pembayaran.update({
            where: { pesananId: order.id },
            data: {
            status: 'dibayar',
            dikonfirmasiAt: new Date(),
            ...(adminId !== null && { dikonfirmasiOleh: adminId }),
            },
        }),
        ...(moveStatus
            ? [
                prisma.pesanan.update({
                where: { id: order.id },
                data: { status: ORDER_STATUS.DIBAYAR },
                }),
                prisma.riwayatStatusPesanan.create({
                data: {
                    pesananId: order.id,
                    statusLama: order.status,
                    statusBaru: ORDER_STATUS.DIBAYAR,
                    ...(adminId !== null && { diubahOleh: adminId }),
                },
                }),
            ]
            : []),
        ]);
    }

    res.json({ data: toDetail(await findOrder(req.params.id)) });
};

export const updateStatus = async (req, res) => {
    const order = await findOrder(req.params.id);
    const { status } = req.validated;

    if (order.sumber === ORDER_SOURCE.OFFLINE && status !== ORDER_STATUS.DIBATALKAN) {
        throw new AppError(400, 'Pesanan offline hanya dapat dibatalkan.');
    }

    const problem = checkStatusChange(forRules(order), status);
    if (problem) throw new AppError(400, problem);

    const adminId = req.admin.adminId ?? null;
    await prisma.$transaction([
        prisma.pesanan.update({ where: { id: order.id }, data: { status } }),
        prisma.riwayatStatusPesanan.create({
        data: {
            pesananId: order.id,
            statusLama: order.status,
            statusBaru: status,
            ...(adminId !== null && { diubahOleh: adminId }),
        },
        }),
    ]);

    res.json({ data: toDetail(await findOrder(req.params.id)) });
};

export const deleteOrders = async (req, res) => {
    const ids = req.validated.ids.filter((v) => /^\d+$/.test(v)).map(Number);
    const found = await prisma.pesanan.findMany({
        where: { id: { in: ids }, deletedAt: null },
        include: { pembayaran: true },
    });
    const targets = found.filter((o) => canDeleteOrder(forRules(o)));

    if (targets.length === 0) {
        throw new AppError(400, 'Hanya pesanan selesai, dibatalkan, atau kedaluwarsa yang bisa dihapus.');
    }

    await prisma.pesanan.updateMany({
        where: { id: { in: targets.map((o) => o.id) } },
        data: { deletedAt: new Date() },
    });
    res.json({ data: { deletedCount: targets.length } });
};

export const createOfflineOrder = async (req, res) => {
    const { items, customerName, phone, note } = req.validated;
    const lines = await buildLines(items);
    const adminId = req.admin.adminId ?? null;

    const { order } = await createOrderRecord({
        lines,
        adminId,
        payment: { status: 'dibayar' },
        data: {
        sumber: 'offline',
        namaPelanggan: customerName,
        nomorPonsel: phone,
        catatan: note,
        },
    });

    res.status(201).json({ data: { id: String(order.id), code: order.kode } });
};