import { prisma } from '../lib/prisma.js';

export const EXPIRE_MINUTES = Number(process.env.ORDER_EXPIRE_MINUTES) || 10;
export const expiresAtOf = (createdAt) => new Date(createdAt.getTime() + EXPIRE_MINUTES * 60 * 1000);

export const isOrderOverdue = (order) =>
    Boolean(
        order &&
        order.sumber === 'online' &&
        order.status === 'menunggu_pembayaran' &&
        order.pembayaran?.status === 'belum_dibayar' &&
        !order.pembayaran?.buktiDikirimAt &&
        Date.now() > expiresAtOf(order.createdAt).getTime()
    );

export async function expireOverdueOrders(orderIds = null) {
    const batas = new Date(Date.now() - EXPIRE_MINUTES * 60 * 1000);

    return prisma.$transaction(async (tx) => {
        const targets = await tx.pesanan.findMany({
            where: {
                ...(Array.isArray(orderIds) && orderIds.length > 0 ? { id: { in: orderIds } } : {}),
                deletedAt: null,
                sumber: 'online',
                status: 'menunggu_pembayaran',
                createdAt: { lt: batas },
                pembayaran: { is: { status: 'belum_dibayar', buktiDikirimAt: null } },
            },
            select: { id: true },
        });
        const ids = targets.map((t) => t.id);
        if (ids.length === 0) return 0;

        // Cek ulang status saat update, supaya pesanan yang baru dibayar tidak ikut kedaluwarsa
        const updated = await tx.pesanan.updateMany({
            where: { id: { in: ids }, status: 'menunggu_pembayaran' },
            data: { status: 'kedaluwarsa' },
        });
        if (updated.count > 0) {
            await tx.riwayatStatusPesanan.createMany({
                data: ids.map((id) => ({
                    pesananId: id,
                    statusLama: 'menunggu_pembayaran',
                    statusBaru: 'kedaluwarsa',
                })),
            });
        }
        return updated.count;
    });
}