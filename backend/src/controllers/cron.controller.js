import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';

import { EXPIRE_MINUTES } from '../utils/orderExpiry.js';

export const expireOrders = async (req, res) => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
        throw new AppError(401, 'Tidak diizinkan.');
    }

    const batas = new Date(Date.now() - EXPIRE_MINUTES * 60 * 1000);

    const expired = await prisma.$transaction(async (tx) => {
        const targets = await tx.pesanan.findMany({
            where: {
                sumber: 'online',
                status: 'menunggu_pembayaran',
                createdAt: { lt: batas },
                pembayaran: { is: { status: 'belum_dibayar', buktiDikirimAt: null } },
            },
            select: { id: true },
        });
        const ids = targets.map((t) => t.id);
        if (ids.length === 0) return 0;

        // Cek ulang status saat update, supaya pesanan yang baru dibayar tidak ikut
        const updated = await tx.pesanan.updateMany({
            where: { id: { in: ids }, status: 'menunggu_pembayaran' },
            data: { status: 'kedaluwarsa' },
        });
        await tx.riwayatStatusPesanan.createMany({
            data: ids.map((id) => ({
                pesananId: id,
                statusLama: 'menunggu_pembayaran',
                statusBaru: 'kedaluwarsa',
            })),
        });
        return updated.count;
    });

    res.json({ data: { expired } });
};