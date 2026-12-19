import { z } from "zod";

export const checkoutSchema = z.object({
    customerName: z.string().trim().min(1, "Nama wajib diisi."),
    phone: z
        .string()
        .trim()
        .regex(/^(\+62|62|0)8\d{7,12}$/, "Nomor telepon tidak valid. Contoh: 081234567890"),
    pickupMethod: z.enum(["ambil_sendiri", "ojek_online"]),
    address: z.string().trim(),
    note: z.string().trim(),
    providerQris: z.enum(['SHOPEEPAY', 'DANA', 'GOPAY', 'MBANK'], {
        message: 'Pilih e-wallet atau m-banking untuk membayar',
    }),
    namaBank: z.string().trim().max(50, 'Maksimal 50 karakter').optional(),

}).refine((d) => d.pickupMethod !== "ojek_online" || d.address?.trim(), {
    message: "Alamat pengiriman wajib diisi.",
    path: ["address"],
}).superRefine((data, ctx) => {
    if (data.providerQris === 'MBANK' && !data.namaBank?.trim()) {
        ctx.addIssue({
            code: 'custom',
            path: ['namaBank'],
            message: 'Isi nama bank m-banking kamu',
        });
    }
});