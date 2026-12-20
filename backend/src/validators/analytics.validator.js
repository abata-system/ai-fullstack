import { z } from 'zod';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const optionalDate = z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z
        .string()
        .regex(DATE_RE, 'Format tanggal harus YYYY-MM-DD.')
        .refine((v) => {
            const [y, m, d] = v.split('-').map(Number);
            const dt = new Date(Date.UTC(y, m - 1, d));
            return (
                dt.getUTCFullYear() === y &&
                dt.getUTCMonth() === m - 1 &&
                dt.getUTCDate() === d
            );
        }, 'Tanggal tidak valid.')
        .optional()
);

const optionalEnum = (values, fallback) =>
    z.preprocess(
        (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
        z.enum(values).default(fallback)
    );

const baseAnalyticsFields = {
    startDate: optionalDate,
    endDate: optionalDate,
    source: optionalEnum(['all', 'online', 'offline'], 'all'),
    status: optionalEnum(
        ['all', 'menunggu_pembayaran', 'dibayar', 'diproses', 'siap_kirim', 'selesai', 'dibatalkan', 'kedaluwarsa'],
        'all'
    ),
    paymentStatus: optionalEnum(
        ['all', 'belum_dibayar', 'menunggu_verifikasi', 'dibayar', 'ditolak'],
        'all'
    ),
};

const checkDateRange = (d) => !d.startDate || !d.endDate || d.startDate <= d.endDate;

export const analyticsQuerySchema = z
    .object(baseAnalyticsFields)
    .refine(checkDateRange, {
        message: 'Tanggal awal tidak boleh lebih besar dari tanggal akhir.',
        path: ['startDate'],
    });

export const analyticsExportQuerySchema = z
    .object({
        ...baseAnalyticsFields,
        type: optionalEnum(['orders', 'items'], 'orders'),
    })
    .refine(checkDateRange, {
        message: 'Tanggal awal tidak boleh lebih besar dari tanggal akhir.',
        path: ['startDate'],
    });
