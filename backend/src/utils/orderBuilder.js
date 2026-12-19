import { prisma } from '../lib/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { generateOrderCode } from './orderCode.js';

export async function buildLines(items, tx = prisma) {
    const qtyByMenu = new Map();
    for (const item of items) {
        const id = Number(item.menuId);
        if (!Number.isInteger(id)) throw new AppError(400, `Menu ${item.menuId} tidak ditemukan.`);
        qtyByMenu.set(id, (qtyByMenu.get(id) || 0) + item.qty);
    }

    const menus = await tx.menu.findMany({ where: { id: { in: [...qtyByMenu.keys()] } } });

    return [...qtyByMenu].map(([menuId, qty]) => {
        const menu = menus.find((m) => m.id === menuId);
        if (!menu) throw new AppError(400, `Menu ${menuId} tidak ditemukan.`);
        if (!menu.tersedia || !menu.aktif) {
        throw new AppError(400, `${menu.nama} sedang tidak tersedia.`);
        }
        return { menuId, namaMenu: menu.nama, jumlah: qty, hargaSatuan: Number(menu.harga) };
    });
}

export const calcTotal = (lines) => lines.reduce((sum, l) => sum + l.hargaSatuan * l.jumlah, 0);

export async function createOrderRecord({ lines, data, payment, adminId = null }) {
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
        return await prisma.$transaction(async (tx) => {
            const status = payment.status === 'dibayar' ? 'dibayar' : 'menunggu_pembayaran';
            const total = calcTotal(lines);

            const order = await tx.pesanan.create({
                data: {
                    ...data,
                    kode: generateOrderCode(),
                    status,
                    adminId,
                    item: { create: lines },
                    pembayaran: {
                    create: {
                        metode: 'qris',
                        providerQris: payment.providerQris,
                        namaBank: payment.namaBank,
                        jumlahBayar: total,
                        status: payment.status,
                        dikonfirmasiOleh: payment.status === 'dibayar' ? adminId : null,
                        dikonfirmasiAt: payment.status === 'dibayar' ? new Date() : null,
                    },
                    },
                    riwayat: {
                    create:
                        status === 'dibayar'
                        ? [
                            { statusLama: null, statusBaru: 'menunggu_pembayaran', diubahOleh: adminId },
                            { statusLama: 'menunggu_pembayaran', statusBaru: 'dibayar', diubahOleh: adminId },
                            ]
                        : [{ statusLama: null, statusBaru: 'menunggu_pembayaran' }],
                    },
                },
            });
            return { order, total };
        });
        } catch (err) {
            if (err.code === 'P2002' && attempt < 4) continue;
            throw err;
        }
    }
}