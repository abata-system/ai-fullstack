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

## Catatan

- Jangan commit file `.env`.
- Belum tersedia: analitik pesanan dan penolakan bukti pembayaran.