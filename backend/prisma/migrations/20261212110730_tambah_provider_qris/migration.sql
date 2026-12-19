/*
  Warnings:

  - You are about to drop the column `nama_bank` on the `pembayaran` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "pembayaran" DROP COLUMN "nama_bank",
ADD COLUMN     "provider_qris" TEXT;
