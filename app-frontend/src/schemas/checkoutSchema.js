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
})

.refine((d) => d.pickupMethod !== "ojek_online" || d.address?.trim(), {
    message: "Alamat pengiriman wajib diisi.",
    path: ["address"],
    when: () => true,
});