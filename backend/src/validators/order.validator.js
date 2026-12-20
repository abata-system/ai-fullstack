import { z } from 'zod';

export const createOrderSchema = z
    .object({
        customerName: z
            .string({ error: 'Nama wajib diisi.' })
            .trim()
            .min(1, 'Nama wajib diisi.')
            .max(100, 'Nama maksimal 100 karakter.'),
        phone: z
            .string({ error: 'Nomor telepon wajib diisi.' })
            .trim()
            .regex(/^(\+62|62|0)8\d{7,12}$/, 'Nomor telepon tidak valid. Contoh: 081234567890'),
        pickupMethod: z.enum(['ambil_sendiri', 'ojek_online'], {
            error: 'Metode pengambilan tidak valid.',
        }),
        address: z.string().trim().max(300, 'Alamat maksimal 300 karakter.').default(''),
        note: z.string().trim().max(300, 'Catatan maksimal 300 karakter.').default(''),
        providerQris: z.enum(['SHOPEEPAY', 'DANA', 'GOPAY', 'MBANK'], {
            error: 'Pilih e-wallet atau m-banking untuk membayar.',
        }),
        namaBank: z.string().trim().max(50, 'Maksimal 50 karakter.').optional(),
        items: z
            .array(
                z.object({
                    menuId: z.string({ error: 'Menu tidak valid.' }).min(1, 'Menu tidak valid.'),
                    qty: z
                        .number({ error: 'Jumlah harus berupa angka.' })
                        .int('Jumlah harus bilangan bulat.')
                        .min(1, 'Jumlah minimal 1.')
                        .max(99, 'Jumlah maksimal 99.'),
                }),
                { error: 'Keranjang masih kosong.' }
            )
            .min(1, 'Keranjang masih kosong.')
            .max(50, 'Maksimal 50 jenis menu per pesanan.'),

        })
        .refine((d) => d.pickupMethod !== 'ojek_online' || Boolean(d.address?.trim()), {
            message: 'Alamat pengiriman wajib diisi.',
            path: ['address'],
        })
        .refine((d) => d.providerQris !== 'MBANK' || Boolean(d.namaBank?.trim()), {
            message: 'Isi nama bank m-banking kamu.',
            path: ['namaBank'],
        });