-- CreateEnum
CREATE TYPE "StatusPesanan" AS ENUM ('menunggu_pembayaran', 'dibayar', 'diproses', 'siap_kirim', 'selesai', 'dibatalkan');

-- CreateEnum
CREATE TYPE "MetodePengambilan" AS ENUM ('ambil_sendiri', 'ojek_online');

-- CreateEnum
CREATE TYPE "SumberPesanan" AS ENUM ('online', 'offline');

-- CreateEnum
CREATE TYPE "MetodePembayaran" AS ENUM ('qris', 'transfer_bank', 'tunai');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('belum_dibayar', 'menunggu_verifikasi', 'dibayar', 'ditolak');

-- CreateTable
CREATE TABLE "admin" (
    "id_admin" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admin_pkey" PRIMARY KEY ("id_admin")
);

-- CreateTable
CREATE TABLE "kategori" (
    "id_kategori" SERIAL NOT NULL,
    "nama_kategori" TEXT NOT NULL,
    "urutan" SMALLINT NOT NULL DEFAULT 0,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("id_kategori")
);

-- CreateTable
CREATE TABLE "menu" (
    "id_menu" SERIAL NOT NULL,
    "id_kategori" INTEGER NOT NULL,
    "nama_menu" TEXT NOT NULL,
    "harga" DECIMAL(12,0) NOT NULL,
    "deskripsi" TEXT NOT NULL DEFAULT '',
    "gambar_url" TEXT NOT NULL DEFAULT '',
    "tersedia" BOOLEAN NOT NULL DEFAULT true,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "menu_pkey" PRIMARY KEY ("id_menu")
);

-- CreateTable
CREATE TABLE "pesanan" (
    "id_pesanan" SERIAL NOT NULL,
    "id_admin" INTEGER,
    "kode_pesanan" TEXT NOT NULL,
    "nama_pelanggan" TEXT NOT NULL DEFAULT '',
    "nomor_ponsel" TEXT NOT NULL DEFAULT '',
    "alamat_pengiriman" TEXT NOT NULL DEFAULT '',
    "catatan" TEXT NOT NULL DEFAULT '',
    "metode_pengambilan" "MetodePengambilan",
    "sumber_pesanan" "SumberPesanan" NOT NULL,
    "status_pesanan" "StatusPesanan" NOT NULL DEFAULT 'menunggu_pembayaran',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "pesanan_pkey" PRIMARY KEY ("id_pesanan")
);

-- CreateTable
CREATE TABLE "item_pesanan" (
    "id_item_pesanan" SERIAL NOT NULL,
    "id_pesanan" INTEGER NOT NULL,
    "id_menu" INTEGER NOT NULL,
    "nama_menu" TEXT NOT NULL,
    "jumlah" SMALLINT NOT NULL,
    "harga_satuan" DECIMAL(12,0) NOT NULL,

    CONSTRAINT "item_pesanan_pkey" PRIMARY KEY ("id_item_pesanan")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id_pembayaran" SERIAL NOT NULL,
    "id_pesanan" INTEGER NOT NULL,
    "metode_pembayaran" "MetodePembayaran" NOT NULL DEFAULT 'qris',
    "nama_bank" TEXT,
    "jumlah_bayar" DECIMAL(12,0) NOT NULL,
    "bukti_pembayaran_url" TEXT,
    "bukti_dikirim_at" TIMESTAMP(3),
    "status_pembayaran" "StatusPembayaran" NOT NULL DEFAULT 'belum_dibayar',
    "catatan_verifikasi" TEXT,
    "dikonfirmasi_oleh" INTEGER,
    "dikonfirmasi_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id_pembayaran")
);

-- CreateTable
CREATE TABLE "riwayat_status_pesanan" (
    "id_riwayat_status_pesanan" SERIAL NOT NULL,
    "id_pesanan" INTEGER NOT NULL,
    "status_lama" "StatusPesanan",
    "status_baru" "StatusPesanan" NOT NULL,
    "diubah_oleh" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "riwayat_status_pesanan_pkey" PRIMARY KEY ("id_riwayat_status_pesanan")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_username_key" ON "admin"("username");

-- CreateIndex
CREATE UNIQUE INDEX "kategori_nama_kategori_key" ON "kategori"("nama_kategori");

-- CreateIndex
CREATE UNIQUE INDEX "pesanan_kode_pesanan_key" ON "pesanan"("kode_pesanan");

-- CreateIndex
CREATE UNIQUE INDEX "pembayaran_id_pesanan_key" ON "pembayaran"("id_pesanan");

-- AddForeignKey
ALTER TABLE "menu" ADD CONSTRAINT "menu_id_kategori_fkey" FOREIGN KEY ("id_kategori") REFERENCES "kategori"("id_kategori") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pesanan" ADD CONSTRAINT "pesanan_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_pesanan" ADD CONSTRAINT "item_pesanan_id_pesanan_fkey" FOREIGN KEY ("id_pesanan") REFERENCES "pesanan"("id_pesanan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "item_pesanan" ADD CONSTRAINT "item_pesanan_id_menu_fkey" FOREIGN KEY ("id_menu") REFERENCES "menu"("id_menu") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_id_pesanan_fkey" FOREIGN KEY ("id_pesanan") REFERENCES "pesanan"("id_pesanan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_dikonfirmasi_oleh_fkey" FOREIGN KEY ("dikonfirmasi_oleh") REFERENCES "admin"("id_admin") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "riwayat_status_pesanan" ADD CONSTRAINT "riwayat_status_pesanan_id_pesanan_fkey" FOREIGN KEY ("id_pesanan") REFERENCES "pesanan"("id_pesanan") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "riwayat_status_pesanan" ADD CONSTRAINT "riwayat_status_pesanan_diubah_oleh_fkey" FOREIGN KEY ("diubah_oleh") REFERENCES "admin"("id_admin") ON DELETE SET NULL ON UPDATE CASCADE;
