import { z } from "zod";
export const MENU_LIMITS = { nameMax: 60, priceMax: 1000000, descMax: 300 };

export const menuSchema = z.object({
  name: z
  .string()
  .trim()
  .min(1, "Nama menu wajib diisi.")
  .max(MENU_LIMITS.nameMax, `Nama menu maksimal ${MENU_LIMITS.nameMax} karakter.`),
  price: z
    .string()
    .trim()
    .min(1, "Harga wajib diisi.")
    .refine((v) => /^\d+$/.test(v) && Number(v) > 0, "Harga harus bilangan bulat lebih dari 0.")
    .refine((v) => Number(v) <= MENU_LIMITS.priceMax, "Harga terlalu besar."),
  category: z
    .string()
    .trim()
    .min(1, "Kategori wajib diisi."),
  description: z
    .string()
    .trim()
    .max(MENU_LIMITS.descMax, `Deskripsi maksimal ${MENU_LIMITS.descMax} karakter.`),
});

export function validateMenu({ name, price, category, description }) {
  const errors = {};

  if (!name.trim()) {
    errors.name = "Nama menu wajib diisi.";
  } else if (name.trim().length > MENU_LIMITS.nameMax) {
    errors.name = `Nama menu maksimal ${MENU_LIMITS.nameMax} karakter.`;
  }

  if (!description.trim()) {
    errors.description = "Deskripsi wajib diisi.";
  } else if (description.trim().length > MENU_LIMITS.descMax) {
    errors.description = `Deskripsi maksimal ${MENU_LIMITS.descMax} karakter.`;
  }

  const harga = Number(price);
  if (String(price).trim() === "" || Number.isNaN(harga)) {
    errors.price = "Harga wajib diisi.";
  } else if (!Number.isInteger(harga) || harga <= 0) {
    errors.price = "Harga harus bilangan bulat lebih dari 0.";
  } else if (harga > MENU_LIMITS.priceMax) {
    errors.price = "Harga terlalu besar.";
  }

  if (!category.trim()) errors.category = "Kategori wajib diisi.";

  return errors;
}