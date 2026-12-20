# Order App — Backend API (`backend`)

Server REST API untuk aplikasi pemesanan **Abata Saudi Fried Chicken Surabaya** (Capstone Asah 2026 — Tim A26-CS162). Dibangun dengan arsitektur *decoupled* memakai **Node.js + Express 5 + Prisma + PostgreSQL**, sekaligus menjadi penghubung aman antara frontend dan layanan AI FastAPI (`next-gen-ai`).

> **Live Production:** https://abata-backend.vercel.app (`/api/v1/health`, terhubung ke NeonDB PostgreSQL & AI Service https://abata-ai-service.vercel.app)  
> Lihat gambaran keseluruhan proyek, arsitektur, dan checklist lengkap Full-Stack pada [README.md root](../README.md).

---

## 1. Teknologi yang Digunakan

| Teknologi | Versi / Jenis | Kegunaan |
|---|---|---|
| **Node.js** | ≥ 20 LTS (ESM) | Runtime server JavaScript |
| **Express** | 5.x | Framework REST API dengan prefix standar `/api/v1` |
| **Prisma ORM** | 6.x | Skema database, migrasi, query aman, dan seeding |
| **PostgreSQL** | Lokal / NeonDB | Penyimpanan persisten menu, kategori, pesanan, pembayaran, riwayat status, admin, dan chat |
| **Zod** | 4.x | *Schema validation* untuk seluruh payload request & query string |
| **JWT (`jsonwebtoken`)** | 9.x | Autentikasi admin (token Bearer berlaku 8 jam) |
| **`bcryptjs`** | 3.x | Hashing password admin |
| **Multer** | 2.x | Penerimaan upload gambar bukti pembayaran (maks. 2 MB, JPG/PNG/WEBP) |
| **Cloudinary** | 2.x | Penyimpanan gambar produksi (otomatis *fallback* ke disk lokal `uploads/` bila kredensial kosong) |
| **CORS** | 2.x | Pembatasan origin frontend lewat `CORS_ORIGIN` (mendukung multi-origin dipisah koma) |
| **Fetch API (Node)** | Bawaan | Proxy server-to-server menuju layanan AI FastAPI dengan header `X-API-Key` |

---

## 2. Prasyarat

- **Node.js** ≥ 20 LTS & **npm**
- **PostgreSQL** (lokal atau akun gratis [NeonDB](https://neon.tech))
- *(Opsional)* Kredensial **Cloudinary** — bila dikosongkan saat pengembangan lokal, foto menu dan bukti bayar otomatis disimpan di folder `backend/uploads/` dan disajikan di `/uploads/...`.
- *(Opsional)* Layanan **FastAPI AI** (`next-gen-ai`) berjalan di `http://127.0.0.1:8000` untuk mengaktifkan chatbot RAG & analisis sentimen.

---

## 3. Setup dari Awal hingga Akhir di Lokal

### Langkah 1 — Clone repository & masuk ke folder backend
```bash
git clone https://github.com/abata-system/ai-fullstack.git
cd ai-fullstack/backend
```

### Langkah 2 — Install dependencies
```bash
npm install
```

### Langkah 3 — Buat database PostgreSQL
Buat database kosong bernama `abata_local` (melalui pgAdmin atau `psql`):
```sql
CREATE DATABASE abata_local;
```

### Langkah 4 — Konfigurasi environment (`backend/.env`)
Buat file `.env` di dalam folder `backend/` (file ini sudah diabaikan Git — **jangan di-commit**):

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
PUBLIC_API_ORIGIN=http://localhost:5000

# Database PostgreSQL lokal (atau URL NeonDB untuk produksi)
DATABASE_URL="postgresql://USER:PASSWORD@127.0.0.1:5432/abata_local?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@127.0.0.1:5432/abata_local?schema=public"

# Autentikasi admin & JWT (ganti dengan secret acak kuat di produksi)
JWT_SECRET="ganti-dengan-secret-panjang-acak"
ADMIN_USERNAME=admin
ADMIN_PASSWORD=ganti-password-admin-kuat

# Pembatalan otomatis pesanan online yang belum dibayar
ORDER_EXPIRE_MINUTES=10
CRON_SECRET="ganti-dengan-cron-secret"

# Koneksi server-to-server ke layanan AI FastAPI (next-gen-ai)
AI_SERVICE_URL=http://127.0.0.1:8000
AI_SERVICE_API_KEY=ganti-sama-dengan-SERVICE_API_KEY-di-ai-service
AI_TIMEOUT_MS=25000

# Opsional: kosongkan untuk memakai penyimpanan lokal backend/uploads/
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Langkah 5 — Jalankan migrasi & seed database
```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```
*(Perintah `seed` membuat akun admin awal dari `ADMIN_USERNAME`/`ADMIN_PASSWORD` dan mengisi kategori serta 15 menu awal hanya jika tabel `menu` masih kosong.)*

### Langkah 6 — Jalankan server backend
```bash
npm run dev
```
Untuk mode produksi:
```bash
npm start
```

### Langkah 7 — Verifikasi kesehatan server & koneksi AI
Buka atau panggil:
- Health backend: `http://localhost:5000/api/v1/health`
- Health backend + cek konektivitas AI: `http://localhost:5000/api/v1/health?checkAi=true`
- Katalog menu: `http://localhost:5000/api/v1/menu`

---

## 4. Konvensi & Daftar Endpoint API (`/api/v1`)

Seluruh endpoint utama menggunakan prefix **`/api/v1`** (alias `/api` tetap dipertahankan untuk kompatibilitas mundur):

| Metode | Endpoint | Auth | Fungsi |
|---|---|---|---|
| `GET` | `/api/v1/health` (`?checkAi=true`) | Publik | Cek status server & koneksi layanan AI |
| `GET` | `/api/v1/menu` | Publik | Daftar katalog menu aktif |
| `POST` | `/api/v1/orders` | Publik | Buat pesanan online (validasi alamat wajib jika `ojek_online`) |
| `GET` | `/api/v1/orders/track/:code` | Publik | Lacak status pesanan, rincian item, total, metode bayar, catatan, serta detail pembeli tersamar (auto-expire bila lewat batas waktu) |
| `POST` | `/api/v1/orders/:code/proof` | Publik | Unggah bukti pembayaran QRIS (multipart field `proof`) |
| `POST` | `/api/v1/chat` | Publik | Kirim pesan ke Asisten AI (proxy ke FastAPI + fallback aman + riwayat DB) |
| `GET` | `/api/v1/chat/:conversationId?sessionId=...` | Publik | Ambil riwayat percakapan chat |
| `POST` | `/api/v1/admin/login` | Publik | Login admin (mengembalikan JWT 8 jam) |
| `GET/POST` | `/api/v1/admin/menu` | JWT Admin | Daftar & tambah menu (memicu sinkronisasi pengetahuan AI) |
| `PUT/DELETE` | `/api/v1/admin/menu/:id` | JWT Admin | Ubah / hapus menu (nonaktifkan jika pernah dipesan) + sync AI |
| `GET/POST/DELETE` | `/api/v1/admin/orders` | JWT Admin | Daftar pesanan, input pesanan offline, hapus pesanan yang diizinkan |
| `GET` | `/api/v1/admin/orders/:id` | JWT Admin | Detail pesanan & bukti pembayaran |
| `PATCH` | `/api/v1/admin/orders/:id/payment` | JWT Admin | Konfirmasi pembayaran manual |
| `PATCH` | `/api/v1/admin/orders/:id/status` | JWT Admin | Perbarui status berurutan / batalkan (termasuk batal pesanan offline) |
| `GET` | `/api/v1/admin/analytics` | JWT Admin | KPI, tren harian (WIB), distribusi kanal/status/pembayaran, jam sibuk, menu & add-on |
| `GET` | `/api/v1/admin/analytics/export?type=orders\|items` | JWT Admin | Ekspor CSV sesuai skema Data Science tanpa PII nomor/alamat |
| `GET` | `/api/v1/admin/ai/history` | JWT Admin | Proxy riwayat & antrean keluhan/fallback dari layanan AI |
| `POST` | `/api/v1/admin/ai/sentiment` | JWT Admin | Proxy klasifikasi sentimen ulasan (model tambahan AI, data sintetis) |
| `GET` | `/api/v1/cron/expire-orders` | Bearer `CRON_SECRET` | Endpoint cron pembatalan otomatis pesanan kedaluwarsa |

---

## 5. Struktur Folder

```text
backend/
├── prisma/
│   ├── schema.prisma              # Model: Admin, Kategori, Menu, Pesanan, ItemPesanan, Pembayaran, RiwayatStatusPesanan, PercakapanChat, PesanChat
│   ├── migrations/                # 5 migrasi PostgreSQL
│   └── seed.js                    # Seed admin + kategori + 15 menu awal
├── scripts/                       # Skrip uji (test-analytics, test-ai-integration, test-track-order, dll.)
├── src/
│   ├── controllers/               # auth, menu, order, adminMenu, adminOrder, adminAnalytics, chat, cron
│   ├── data/dummyMenus.js         # Daftar menu awal untuk seed
│   ├── lib/                       # prisma.js, cloudinary.js (fallback lokal; wajib Cloudinary di Vercel), aiClient.js (proxy FastAPI)
│   ├── middlewares/               # auth.js (JWT), validate.js (Zod), upload.js (Multer), errorHandler.js
│   ├── routes/                    # Definisi route Express
│   ├── utils/                     # analytics.js, orderBuilder.js, orderCode.js, orderExpiry.js, orderStatus.js, mappers.js
│   ├── validators/                # Skema validasi Zod
│   ├── app.js                     # Konfigurasi Express & mount /api/v1 + /api (entrypoint Vercel via package.json "main")
│   └── server.js                  # Entry point lokal + interval pengecekan kedaluwarsa 60 detik
├── .env.example                   # Contoh variabel environment (tanpa rahasia)
├── .gitignore                     # Mengabaikan node_modules, .env, uploads, .vercel
├── .vercelignore                  # Mengecualikan file non-runtime saat deploy Vercel
├── package.json
├── vercel.json                    # Cron harian Vercel /api/v1/cron/expire-orders
└── README.md
```

---

## 6. Pengujian Otomatis

```bash
node --test scripts/test-analytics.mjs scripts/test-ai-integration.mjs scripts/test-track-order.mjs
```

Skrip tersebut memvalidasi:
- Konversi waktu WIB dan agregasi analitik (termasuk ekspor CSV tanpa PII & validasi query Zod).
- Proteksi JWT `401` dan respons `400` pada parameter invalid.
- Pemetaan katalog Prisma → kontrak `snake_case` FastAPI, sanitasi `session_id`, sinkronisasi pengetahuan, penerusan `429`/`422`, serta *fallback* aman saat layanan AI tidak tersedia.

---

## 7. Keamanan & Kontrak API

- **Frontend tidak pernah memegang `AI_SERVICE_API_KEY` atau `DATABASE_URL`.** Seluruh request ke layanan AI diteruskan dari backend via header `X-API-Key`.
- File `.env` dan folder `uploads/` tidak boleh di-commit ke Git.
- Kontrak API terintegrasi antara Express (`backend`) dan FastAPI (`next-gen-ai`) terdokumentasi di `next-gen-ai/docs/API_CONTRACT.md`.

---

## 8. Deployment Terpisah ke Vercel

**Live Production URL:** https://abata-backend.vercel.app

1. Import repository `https://github.com/abata-system/ai-fullstack` ke Vercel sebagai proyek baru (terpisah dari frontend).
2. Atur **Root Directory** ke `backend`. Vercel mendeteksi Express secara *native* dari `package.json` (`"main": "src/app.js"`) sehingga seluruh rute `/api/v1/*` langsung diteruskan tanpa perlu folder `api/` atau *catch-all rewrite*. File `vercel.json` mendaftarkan cron harian `/api/v1/cron/expire-orders`.
3. Isi Environment Variables (rujuk `.env.example`):
   - `DATABASE_URL` (Neon **pooler** URL) dan `DIRECT_URL` (Neon **non-pooler** URL)
   - `CORS_ORIGIN` (URL deployment Vercel frontend, tanpa garis miring di akhir)
   - `JWT_SECRET`, `CRON_SECRET`, `ORDER_EXPIRE_MINUTES=10`
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD` (gunakan password kuat untuk produksi)
   - `AI_SERVICE_URL` (URL deployment Vercel layanan AI, tanpa garis miring di akhir), `AI_SERVICE_API_KEY` (sama persis dengan `SERVICE_API_KEY` di layanan AI), `AI_TIMEOUT_MS=15000`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — **wajib di Vercel** karena disk serverless bersifat sementara (*ephemeral*/read-only). Jika kosong di Vercel, upload gambar akan mengembalikan HTTP `503`.
4. Jalankan migrasi & seed database dari lokal (bukan saat runtime serverless):
   `DATABASE_URL=<pooler> DIRECT_URL=<direct> npx prisma migrate deploy` lalu `npx prisma db seed`.

---

## 9. Troubleshooting

- **`PrismaClientInitializationError` / gagal koneksi DB** → Pastikan PostgreSQL aktif dan username/password/nama database pada `DATABASE_URL` dan `DIRECT_URL` benar.
- **CORS error di browser** → Pastikan URL frontend (mis. `http://localhost:5173` atau URL Vercel frontend) tercantum di `CORS_ORIGIN`.
- **Chat AI selalu masuk ke fallback** → Cek `GET /api/v1/health?checkAi=true`; pastikan layanan FastAPI aktif di `AI_SERVICE_URL` dan `AI_SERVICE_API_KEY` cocok dengan `SERVICE_API_KEY` milik FastAPI.
- **Upload gambar gagal di lokal** → Kosongkan ketiga variabel `CLOUDINARY_*` di `.env` agar otomatis tersimpan di `backend/uploads/`. Di Vercel, isi ketiga variabel Cloudinary.

---

## 10. Checklist Tech Stack (Backend)

- [x] Express 5 dengan konvensi URL RESTful (`/api/v1/...`)
- [x] Penyimpanan data persisten: **PostgreSQL + Prisma ORM** (5 migrasi)
- [x] Validasi data dengan schema validation (**Zod**)
- [x] Autentikasi & otorisasi admin (**JWT + `bcryptjs`**)
- [x] Penghubung aman ke layanan Gen AI (`aiClient.js` + `X-API-Key`)
- [x] Riwayat percakapan chat tersimpan di database (`percakapan_chat`, `pesan_chat`)
- [x] Endpoint analitik & ekspor CSV bebas PII sesuai skema Data Science (`/api/v1/admin/analytics`)
- [x] Proxy antrean AI & analisis sentimen tambahan (`/api/v1/admin/ai/*`)
- [x] Penanganan error terpusat, kedaluwarsa otomatis 10 menit, dan fallback saat AI mati/timeout
- [x] Konfigurasi & deployment serverless Vercel live (`src/app.js`, `vercel.json`, `.vercelignore`, `.env.example`) → https://abata-backend.vercel.app
- [x] Unit & route test (`node --test`: 14/14 lulus)
