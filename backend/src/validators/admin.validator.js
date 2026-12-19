import { z } from 'zod';

export const loginSchema = z.object({
    username: z.string().trim().min(1, 'Username wajib diisi.'),
    password: z.string().min(1, 'Password wajib diisi.'),
});

export const updateStatusSchema = z.object({
    status: z.string().min(1, 'Status wajib diisi.'),
});

export const deleteOrdersSchema = z.object({
    ids: z.array(z.string().min(1)).min(1, 'Pilih minimal satu pesanan.').max(100),
});

export const offlineOrderSchema = z
    .object({
        customerName: z.string().trim().default(''),
        phone: z
        .string()
        .trim()
        .default('')
        .refine((v) => v === '' || /^[0-9+\-\s]{8,20}$/.test(v), 'Nomor telepon tidak valid.'),
        note: z.string().trim().default(''),
        items: z
        .array(
            z.object({
            menuId: z.string().min(1),
            qty: z.number().int().min(1, 'Jumlah minimal 1.').max(99, 'Jumlah maksimal 99.'),
            })
        )
        .min(1, 'Pilih minimal satu menu.')
        .max(50),
    })
    .refine((d) => d.customerName || d.phone, {
        message: 'Isi nama atau nomor telepon.',
        path: ['contact'],
    });