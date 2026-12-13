import { z } from 'zod';

const DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const fields = {
    name: z.string().trim().min(1, 'Nama menu wajib diisi.').max(60, 'Nama menu maksimal 60 karakter.'),
    price: z
        .number('Harga harus berupa angka.')
        .int('Harga harus bilangan bulat.')
        .min(1, 'Harga harus lebih dari 0.')
        .max(1000000, 'Harga terlalu besar.'),
    category: z.string().trim().min(1, 'Kategori wajib diisi.'),
    description: z.string().trim().max(300, 'Deskripsi maksimal 300 karakter.'),
    image: z
        .string()
        .max(400000, 'Ukuran foto terlalu besar.')
        .refine(
        (v) => v === '' || v.startsWith('/images/') || DATA_URL.test(v),
        'Format gambar tidak valid.'
        ),
    isAvailable: z.boolean(),
};

export const createMenuSchema = z.object({
    ...fields,
    description: fields.description.default(''),
    image: fields.image.default(''),
    isAvailable: fields.isAvailable.default(true),
});

// PUT: semua field opsional, hanya yang dikirim yang diubah
export const updateMenuSchema = z.object(fields).partial();

export const chatSchema = z.object({
  message: z.string().min(1),
  sessionId: z.string().min(1),
  conversationId: z.string().nullish(),
});