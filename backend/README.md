# Backend Abata Order App

API untuk aplikasi pemesanan Abata Saudi Fried Chicken, dibuat dengan Node.js, Express, Prisma, PostgreSQL (Neon), dan Cloudinary.

## Cara Menjalankan

```bash
npm install
```

Buat file `.env` di folder `backend`:

```
DATABASE_URL=
DIRECT_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

```bash
npx prisma migrate dev
npm run dev
```

Server berjalan di `http://localhost:5000`.

## Database

| Perintah | Kegunaan |
|---|---|
| `npx prisma migrate dev --name nama` | Setelah mengubah `schema.prisma` (lokal) |
| `npx prisma migrate deploy` | Menerapkan migrasi di production |
| `npx prisma generate` | Memperbarui Prisma Client |
| `npx prisma db seed` | Mengisi data awal, hanya untuk database kosong |

## Gambar

Bukti pembayaran dan foto menu disimpan di Cloudinary. Database hanya menyimpan URL-nya.

## Analitik & Laporan UMKM

Endpoint khusus admin (memerlukan header `Authorization: Bearer <token>`):

- `GET /api/admin/analytics` — ringkasan KPI, tren harian (WIB), distribusi kanal/status/pembayaran, distribusi nilai pesanan, jam sibuk (WIB), performa menu & add-on, pratinjau pesanan, dan rekomendasi operasional. Mendukung filter query: `startDate`, `endDate` (`YYYY-MM-DD`), `source` (`all|online|offline`), `status`, dan `paymentStatus`.
- `GET /api/admin/analytics/export?type=orders|items` — mengunduh laporan CSV terstandar (`orders_clean.csv` / `order_items_clean.csv`) tanpa menyertakan nomor ponsel atau alamat pelanggan.

## Catatan

- Jangan commit file `.env`.
- Belum tersedia: penolakan bukti pembayaran.