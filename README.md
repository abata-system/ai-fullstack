# Abata Saudi Fried Chicken — Sistem Pemesanan & Pengelolaan Pesanan Web

**Capstone Asah 2026 — Tim A26-CS162**  
**UMKM Mitra:** Abata Saudi Fried Chicken Surabaya (Jl. Medokan Asri Barat IV, Kec. Rungkut)  
**Repository:** https://github.com/abata-system/ai-fullstack

### Live Production (Vercel + NeonDB)

| Layanan | URL Produksi | Keterangan |
|---|---|---|
| **Frontend Web (Pelanggan & Admin)** | https://abata-frontend.vercel.app | React 19 + Vite 8 + Tailwind CSS 4 + Radix UI + Axios |
| **Backend REST API** | https://abata-backend.vercel.app | Express 5 + Prisma 6 + NeonDB PostgreSQL (`/api/v1/health`) |
| **AI Service (FastAPI)** | https://abata-ai-service.vercel.app | Klasifikasi intent + RAG FAISS + Gemini + Sentimen (`/health`, `/docs`) |

Aplikasi web terpisah (*decoupled*) yang mendigitalisasi proses pemesanan online, pencatatan pesanan offline di outlet, verifikasi pembayaran QRIS manual, pelacakan status pesanan, analitik laporan UMKM, serta integrasi Asisten AI (RAG + klasifikasi intent + sentimen ulasan).

---

## 1. Arsitektur Sistem

```mermaid
flowchart LR
  U["Pelanggan / Admin (Browser Desktop & Ponsel)"] --> FE["app-frontend (React 19 + Vite + Tailwind + Radix UI + Axios)"]
  FE -->|"REST API /api/v1"| BE["backend (Node.js + Express 5 + Prisma + Zod + JWT)"]
  BE --> DB[("PostgreSQL (Lokal / NeonDB)")]
  BE --> CLD["Cloudinary / Fallback uploads/"]
  BE -->|"X-API-Key (server-to-server)"| AI["next-gen-ai (FastAPI + FAISS + scikit-learn + LLM)"]
```

- **Frontend (`app-frontend/`)** **tidak pernah** mengakses database maupun layanan AI secara langsung. Seluruh komunikasi melewati **Backend (`backend/`)** melalui prefix standar `/api/v1`.
- **Repository terkait dalam tim A26-CS162:**
  - Layanan AI (Next-Gen AI Engineer): https://github.com/abata-system/next-gen-ai
  - Pengolahan Data & Dashboard Streamlit (Data Science Specialist): https://github.com/abata-system/data-scientist

---

## 2. Dokumentasi per Folder

| Folder | Dokumentasi | Isi |
|---|---|---|
| [`app-frontend/`](app-frontend/) | [app-frontend/README.md](app-frontend/README.md) | Teknologi frontend, struktur folder, setup lokal lengkap, build/deploy Vercel, panduan penggunaan pelanggan & admin UMKM |
| [`backend/`](backend/) | [backend/README.md](backend/README.md) | Teknologi backend, daftar endpoint `/api/v1`, setup PostgreSQL & Prisma dari awal, integrasi layanan AI, pengujian, catatan keamanan |

---

## 3. Fitur Utama

### Sisi Pelanggan
- **Katalog Menu & Detail Produk** (`/`, `/menu/:id`) — Menampilkan menu per kategori secara dinamis, harga, deskripsi, dan status ketersediaan.
- **Keranjang & Checkout** (`/cart`, `/checkout`) — Atur jumlah porsi (1–99), pilih *Ambil Sendiri* atau *Ojek Online* (alamat wajib), serta pilihan aplikasi QRIS.
- **Pembayaran QRIS & Timer 10 Menit** (`/order/:code`) — Countdown batas waktu bayar, unggah bukti pembayaran (JPG/PNG/WEBP, maks. 2 MB), dan status verifikasi admin.
- **Lacak Status Pesanan** (`/track`) — Pelacakan menggunakan kode pesanan (mis. `ABT-2012-123456`) dengan pembaruan otomatis.
- **Asisten AI Abata** (`/chat`) — Menjawab pertanyaan menu, harga, dan cara pemesanan; meneruskan keluhan ke admin; menolak pertanyaan di luar konteks; serta menyimpan riwayat percakapan.
- **Panduan Pemesanan di Aplikasi** — Tombol **Cara memesan** (`?`) pada header pelanggan.

### Sisi Pemilik / Admin UMKM (Wajib Login JWT)
- **Daftar & Detail Pesanan** (`/admin/orders`, `/admin/orders/:id`) — Tab filter (*Semua / Online / Offline*), pencarian kode pesanan, konfirmasi pembayaran manual, pembaruan status berurutan (*Dibayar → Diproses → Siap diambil / dikirim → Selesai*), pembatalan, dan hapus pesanan selesai/batal/kedaluwarsa.
- **Input Pesanan Offline** (`/admin/orders/offline`) — Mencatat transaksi langsung di outlet ke tabel pesanan yang sama.
- **Kelola Menu** (`/admin/menu`) — CRUD menu, foto, harga, kategori, dan sakelar ketersediaan (*Radix Switch*); otomatis tersinkronisasi ke basis pengetahuan AI.
- **Analitik Pesanan** (`/admin/analitik`) — Dashboard laporan native terintegrasi skema Data Science (KPI omzet, tren harian WIB, distribusi kanal/status/pembayaran, distribusi nilai pesanan, jam sibuk, menu & add-on terlaris, impor CSV, serta unduh laporan CSV tanpa PII nomor/alamat).
- **Antrean AI & Cek Sentimen** (`/admin/ai`) — Antrean keluhan/pertanyaan yang perlu ditindaklanjuti pemilik, riwayat layanan AI, serta uji cepat model klasifikasi sentimen ulasan (positif/negatif, data latih sintetis).
- **Panduan Admin di Aplikasi** — Menu **Panduan admin** di sidebar (beserta drawer navigasi responsif pada layar ponsel).

---

## 4. Menjalankan Keseluruhan Sistem Secara Lokal (Urutan)

Siapkan **Node.js ≥ 20.19**, **PostgreSQL**, dan (opsional untuk chatbot AI penuh) **Python ≥ 3.10**.

1. **Database PostgreSQL** — Pastikan layanan PostgreSQL berjalan dan database kosong (mis. `abata_local`) sudah dibuat.
2. **Backend (`backend/`)** — Ikuti langkah lengkap di [backend/README.md](backend/README.md) (`npm install`, isi `.env`, `npx prisma migrate deploy`, `npx prisma db seed`, `npm run dev` → `http://localhost:5000`).
3. **Layanan AI (opsional, dari repo `next-gen-ai`)** — Jalankan FastAPI pada `http://127.0.0.1:8000` dengan `SERVICE_API_KEY` yang sama dengan `AI_SERVICE_API_KEY` pada `backend/.env` (lihat `README.md` di repo `next-gen-ai`). Jika layanan AI mati, backend otomatis memakai *fallback* aman agar alur pemesanan tetap berjalan.
4. **Frontend (`app-frontend/`)** — Ikuti langkah lengkap di [app-frontend/README.md](app-frontend/README.md) (`npm install`, isi `.env` dengan `VITE_API_BASE_URL=http://localhost:5000/api/v1`, `npm run dev` → `http://127.0.0.1:5173`).

> **Catatan keamanan:** Jangan pernah mengunggah file `.env`, kata sandi, API key, atau data pribadi nyata pelanggan ke GitHub. Akun admin lokal ditentukan lewat `ADMIN_USERNAME` dan `ADMIN_PASSWORD` di `backend/.env`.

---

## 5. Ringkasan Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Radix UI (`dialog`, `switch`, `tabs`), Axios, React Router DOM 7, React Hook Form, Zod, Lucide React |
| Backend | Node.js (ESM), Express 5, Prisma ORM 6, PostgreSQL (lokal / NeonDB), Zod, JWT (`jsonwebtoken`), `bcryptjs`, Multer, Cloudinary (fallback disk lokal) |
| Integrasi AI | REST proxy ke FastAPI (`next-gen-ai`) via `X-API-Key`, RAG (FAISS), klasifikasi intent, analisis sentimen tambahan |
| Pengujian | `node --test` (unit & route test backend), `vite build` (verifikasi bundle frontend) |
| Deployment | Vercel terpisah untuk 3 layanan dengan database NeonDB PostgreSQL: [Frontend](https://abata-frontend.vercel.app), [Backend API](https://abata-backend.vercel.app), dan [AI Service](https://abata-ai-service.vercel.app) |

---

## 6. Checklist Tech Stack — Front-End & Back-End (Full-Stack)

### A. Main Quest (Wajib / MVP)

| No | Item Checklist | Status | Lokasi Bukti |
|---:|---|---|---|
| 1 | Menyelesaikan satu masalah UMKM yang jelas untuk pengguna yang spesifik | Terpenuhi (`TRUE`) | Use Case & bagian fitur utama pada README ini (Abata Saudi Fried Chicken: pelanggan & pemilik cabang) |
| 2 | Memiliki minimal 2 fitur utama yang menjawab masalah tersebut | Terpenuhi (`TRUE`) | Katalog menu, keranjang/checkout, pembayaran QRIS, lacak status, kelola menu, kelola pesanan, input offline, analitik, chatbot AI |
| 3 | Memberikan hasil yang sesuai dengan aksi atau input pengguna | Terpenuhi (`TRUE`) | `app-frontend/src/pages/`, `backend/src/controllers/` |
| 4 | Memberi tanda yang jelas saat aksi berhasil, gagal, atau sedang diproses | Terpenuhi (`TRUE`) | `Spinner.jsx`, notifikasi/error state di setiap form, halaman pesanan, upload bukti, chat, analitik, dan antrean AI |
| 5 | Mudah digunakan pelaku UMKM dengan panduan yang jelas | Terpenuhi (`TRUE`) | `app-frontend/src/components/ui/HelpGuideDialog.jsx`, [app-frontend/README.md](app-frontend/README.md) |
| 6 | Dapat diakses publik secara online melalui browser, termasuk di ponsel | Terpenuhi (`TRUE`) | Live di https://abata-frontend.vercel.app (terhubung ke https://abata-backend.vercel.app & https://abata-ai-service.vercel.app) |

### B. Side Quest (Opsional / Nilai Tambah)

| Kelompok | Item Checklist | Status | Lokasi Bukti |
|---|---|---|---|
| Arsitektur & Teknologi | Front-end dan Back-end dibangun terpisah (*decoupled*) melalui networking call | Terpenuhi (`TRUE`) | `app-frontend/` dan `backend/` terpisah, terhubung via REST API |
| Arsitektur & Teknologi | Front-end dibangun dengan module bundler (Vite) | Terpenuhi (`TRUE`) | `app-frontend/vite.config.js`, `app-frontend/package.json` |
| Arsitektur & Teknologi | Back-end dibangun dengan Express dan URL API sesuai konvensi (`/api/v1/resource`) | Terpenuhi (`TRUE`) | `backend/src/app.js` (prefix `/api/v1/...`, alias `/api/...`) |
| Arsitektur & Teknologi | Antarmuka menggunakan CSS framework dan UI component modern | Terpenuhi (`TRUE`) | Tailwind CSS 4 (`@tailwindcss/vite`) + Radix UI (`dialog`, `switch`, `tabs`) |
| Arsitektur & Teknologi | Networking calls menggunakan Axios | Terpenuhi (`TRUE`) | `app-frontend/src/services/api.js`, `analyticsApi.js` |
| Integrasi & Data | Data tersimpan secara persisten | Terpenuhi (`TRUE`) | `backend/prisma/schema.prisma`, 5 migrasi PostgreSQL |
| Integrasi & Data | Layanan Gen AI diakses melalui Backend, bukan langsung dari Frontend | Terpenuhi (`TRUE`) | `backend/src/lib/aiClient.js`, `backend/src/controllers/chat.controller.js`, `backend/src/routes/adminAi.routes.js` |
| Integrasi & Data | Hasil tim Data Science (dasbor, prediksi, atau rekomendasi) tampil pada fitur yang relevan | Terpenuhi (`TRUE`) | `app-frontend/src/pages/admin/AnalyticsPage.jsx`, `app-frontend/src/components/admin-analytics/`, `backend/src/routes/adminAnalytics.routes.js` |
| Integrasi & Data | Riwayat hasil layanan Gen AI tersimpan di database | Terpenuhi (`TRUE`) | Tabel `percakapan_chat` & `pesan_chat` (Prisma), `ai_chat_history` (AI Service), tampil di `/admin/ai` |
| Keandalan | Backend memvalidasi data menggunakan schema validation | Terpenuhi (`TRUE`) | Zod (`backend/src/validators/`, `backend/src/middlewares/validate.js`) |
| Keandalan | Menangani kegagalan aplikasi maupun layanan Gen AI dan Data Science dengan pesan yang jelas | Terpenuhi (`TRUE`) | `backend/src/middlewares/errorHandler.js`, fallback chat di `chat.controller.js`, interceptor error Axios di `api.js` |
| Pengalaman Pengguna | Mockup dibuat sebelum pengembangan | Terpenuhi (`TRUE`) | Desain UI/wireframe tim di Figma (dirujuk di Project Plan A26-CS162) |
| Pengalaman Pengguna | Antarmuka responsif dengan keputusan desain yang jelas | Terpenuhi (`TRUE`) | Token brand Abata (`@theme` di `app-frontend/src/index.css`), drawer mobile pada `AdminLayout.jsx` & `CustomerLayout.jsx` |
| Kolaborasi & Distribusi | Riwayat kode dikelola dengan Git dan GitHub | Terpenuhi (`TRUE`) | https://github.com/abata-system/ai-fullstack |
| Kolaborasi & Distribusi | Kontrak API atau format data disepakati dengan tim Gen AI dan Data Science | Terpenuhi (`TRUE`) | `next-gen-ai/docs/API_CONTRACT.md`, skema ekspor/impor CSV Data Science di `backend/src/utils/analytics.js` |
| Kolaborasi & Distribusi | Aplikasi di-deploy ke layanan gratis atau free tier | Terpenuhi (`TRUE`) | Vercel (https://abata-frontend.vercel.app, https://abata-backend.vercel.app) & NeonDB PostgreSQL |

---

**Abata Saudi Fried Chicken — Capstone Asah 2026 (Tim A26-CS162)**
