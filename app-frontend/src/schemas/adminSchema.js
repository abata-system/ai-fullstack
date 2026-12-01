import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

export const offlineOrderSchema = z
  .object({
    customerName: z.string().trim(),
    phone: z
      .string()
      .trim()
      .refine((v) => v === "" || /^[0-9+\-\s]{8,20}$/.test(v), "Nomor telepon tidak valid."),
    note: z.string().trim(),
    items: z
      .array(z.object({ menuId: z.string(), qty: z.number().int().min(1).max(99) }))
      .min(1, "Pilih minimal satu menu."),
  })

  .refine((d) => d.customerName?.trim() || d.phone?.trim(), {
    message: "Isi nama atau nomor telepon.",
    path: ["contact"],
    when: () => true, 
  });