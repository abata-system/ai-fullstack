import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { uploadImage } from '../lib/cloudinary.js';
import { buildLines, createOrderRecord } from '../utils/orderBuilder.js';
import { buildHistory, maskAddress, maskCustomerName, maskPhone, orderTotal } from '../utils/mappers.js';
import { expiresAtOf, expireOverdueOrders, isOrderOverdue } from '../utils/orderExpiry.js';

export const createOrder = async (req, res) => {
    const { items, ...form } = req.validated;
    const lines = await buildLines(items);

    const { order, total } = await createOrderRecord({
        lines,
        payment: {
            status: 'belum_dibayar',
            providerQris: form.providerQris,
            namaBank: form.providerQris === 'MBANK' ? form.namaBank : null,
        },
        data: {
        sumber: 'online',
        namaPelanggan: form.customerName,
        nomorPonsel: form.phone,
        metodePengambilan: form.pickupMethod,
        alamatPengiriman: form.pickupMethod === 'ojek_online' ? form.address : '',
        catatan: form.note,
        },
    });

    res.status(201).json({
        data: { id: String(order.id), orderCode: order.kode, status: order.status, total },
    });
};

export const trackOrder = async (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    let order = await prisma.pesanan.findUnique({
        where: { kode: code },
        include: { item: true, pembayaran: true, riwayat: true },
    });
    if (!order || order.deletedAt) throw new AppError(404, 'Kode pesanan tidak ditemukan.');

    if (isOrderOverdue(order)) {
        await expireOverdueOrders([order.id]);
        order = await prisma.pesanan.findUnique({
            where: { kode: code },
            include: { item: true, pembayaran: true, riwayat: true },
        });
    }

    res.json({
        data: {
        id: String(order.id),
        orderCode: order.kode,
        status: order.status,
        paymentStatus: order.pembayaran?.status ?? 'belum_dibayar',
        providerQris: order.pembayaran?.providerQris ?? null,
        namaBank: order.pembayaran?.namaBank ?? null,
        proofSentAt: order.pembayaran?.buktiDikirimAt ?? null,
        expiresAt: order.status === 'menunggu_pembayaran' && order.pembayaran?.status === 'belum_dibayar' && !order.pembayaran?.buktiDikirimAt ? expiresAtOf(order.createdAt): null,
        paymentNote: order.pembayaran?.catatanVerifikasi ?? null,
        total: orderTotal(order),
        pickupMethod: order.metodePengambilan,
        note: order.catatan || '',
        createdAt: order.createdAt.toISOString(),
        customer: {
            name: maskCustomerName(order.namaPelanggan),
            phone: maskPhone(order.nomorPonsel),
            address: order.metodePengambilan === 'ojek_online' ? maskAddress(order.alamatPengiriman) : '',
        },
        items: order.item.map((i) => ({
            menuId: String(i.menuId),
            name: i.namaMenu,
            qty: i.jumlah,
            price: Number(i.hargaSatuan),
        })),
        history: buildHistory(order),
        },
    });
};

export const uploadProof = async (req, res) => {
    const code = req.params.code.trim().toUpperCase();
    const order = await prisma.pesanan.findUnique({
        where: { kode: code },
        include: { pembayaran: true },
    });

    if (!order || order.deletedAt || !order.pembayaran) throw new AppError(404, 'Pesanan tidak ditemukan.');
    if (order.status === 'dibatalkan') throw new AppError(409, 'Pesanan sudah dibatalkan.');
    if (order.status === 'kedaluwarsa') throw new AppError(409, 'Pesanan sudah kedaluwarsa. Silakan buat pesanan baru.');
    if (isOrderOverdue(order)) {
        await expireOverdueOrders([order.id]);
        throw new AppError(409, 'Waktu pembayaran sudah habis. Silakan buat pesanan baru.');
    }
    if (order.pembayaran.status === 'dibayar') throw new AppError(409, 'Pesanan sudah dibayar.');
    if (!req.file) throw new AppError(400, 'Bukti pembayaran wajib diunggah.');

    const buktiUrl = await uploadImage(req.file.buffer, 'bukti-bayar', req.file.mimetype);

    await prisma.pembayaran.update({
        where: { pesananId: order.id },
        data: {
            buktiUrl,
            buktiDikirimAt: new Date(),
            status: 'menunggu_verifikasi',
            catatanVerifikasi: null,
        },
    });

    res.json({ data: { orderCode: order.kode, paymentStatus: 'menunggu_verifikasi' } });
};