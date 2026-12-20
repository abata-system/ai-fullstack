# Order App — Frontend (`app-frontend`)

Antarmuka web pelanggan dan dashboard admin untuk **Abata Saudi Fried Chicken Surabaya** (Capstone Asah 2026 — Tim A26-CS162). Aplikasi terhubung ke Backend Express melalui REST API `/api/v1` menggunakan **Axios**.

> **Live Production:** https://abata-frontend.vercel.app (terhubung ke Backend https://abata-backend.vercel.app & AI Service https://abata-ai-service.vercel.app)  
> Lihat gambaran keseluruhan proyek, arsitektur, dan checklist lengkap Full-Stack pada [README.md root](../README.md).

---

## 1. Teknologi yang Digunakan

| Teknologi | Versi / Jenis | Kegunaan |
|---|---|---|
| **React** | 19 | Library antarmuka pengguna berbasis komponen |
| **Vite** | 8 | Development server dan module bundler production build |
| **Tailwind CSS** | 4 (`@tailwindcss/vite`) | CSS framework & token desain brand Abata (`@theme`) |
| **Radix UI** | `react-dialog`, `react-switch`, `react-tabs` | Komponen UI modern & aksesibel (modal, drawer mobile, sakelar ketersediaan, tab) |
| **Axios** | 1.x | HTTP client terpusat (`interceptor` JWT, timeout 30 detik, normalisasi error) |
| **React Router DOM** | 7 | Routing halaman pelanggan, admin, dan proteksi rute |
| **React Hook Form** | 7 | Pengelolaan state dan submit form |
| **Zod** + `@hookform/resolvers` | 4 | Validasi skema form checkout, login, pesanan offline, dan menu |
| **Lucide React** | 1.x | Ikon UI konsisten |
| **Context API** | Bawaan React | Global state keranjang (`CartContext`) dan sesi login admin (`AuthContext`) |

---

## 2. Prasyarat

- **Node.js** minimal `20.19+` atau `22.12+` (npm sudah termasuk)
- **Git**
- **Backend Express** berjalan di lokal (lihat [../backend/README.md](../backend/README.md)) agar katalog menu, pesanan, analitik, dan chat AI dapat digunakan secara penuh.

---

## 3. Setup dari Awal hingga Akhir di Lokal

### Langkah 1 — Clone repository & masuk ke folder frontend
```bash
git clone https://github.com/abata-system/ai-fullstack.git
cd ai-fullstack/app-frontend
```

### Langkah 2 — Install dependencies
```bash
npm ci
```
*(Gunakan `npm install` jika `npm ci` terkendala.)*

### Langkah 3 — Konfigurasi environment (`.env`)
Buat file `.env` di dalam folder `app-frontend/`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

> **Catatan keamanan:** Jangan pernah menaruh API key LLM, password admin, `JWT_SECRET`, atau `DATABASE_URL` di `.env` frontend karena seluruh variabel `VITE_*` ikut terbaca di browser.

### Langkah 4 — Jalankan development server
```bash
npm run dev
```

Buka browser ke `http://localhost:5173` (atau `http://127.0.0.1:5173` jika memakai flag `--host 127.0.0.1`).

### Langkah 5 — Verifikasi build produksi (opsional)
```bash
npm run build
npm run preview
```

---

## 4. Script yang Tersedia

| Perintah | Keterangan |
|---|---|
| `npm run dev` | Menjalankan server pengembangan Vite |
| `npm run build` | Membangun bundle produksi ke folder `dist/` |
| `npm run preview` | Menjalankan pratinjau hasil build `dist/` secara lokal |

---

## 5. Daftar Halaman & Panduan Penggunaan

### A. Pelanggan
| Route | Fitur & Cara Menggunakan |
|---|---|
| `/` | **Katalog Menu** — Telusuri kategori menu dinamis, lihat harga & badge *Habis*, atau tekan tombol **`?`** untuk membuka *Panduan Pemesanan*. |
| `/menu/:id` | **Detail Menu** — Baca deskripsi, atur jumlah (1–99), lalu tekan *Tambah ke Keranjang*. |
| `/cart` | **Keranjang** — Ubah jumlah, hapus item terpilih (konfirmasi *Radix Dialog*), lalu lanjut ke checkout. |
| `/checkout` | **Checkout** — Pilih *Ambil Sendiri* atau *Ojek Online* (alamat wajib), isi nama & nomor ponsel valid, pilih aplikasi QRIS (tulis nama bank jika memilih m-Banking). |
| `/order/:code` | **Pembayaran QRIS** — Scan QRIS sesuai nominal dalam batas waktu **10 menit**, unggah bukti pembayaran (`JPG/PNG/WEBP`, maks. 2 MB), dan pantau konfirmasi admin. |
| `/track` | **Lacak Pesanan** — Masukkan kode pesanan (mis. `ABT-2012-123456`) untuk melihat timeline status, rincian menu & total pembayaran, metode pembayaran, catatan, serta ringkasan data pembeli (nama, telepon, dan alamat disamarkan demi privasi). |
| `/chat` | **Asisten AI Abata** — Tanyakan menu, harga, atau cara memesan (maks. 500 karakter). Keluhan otomatis diteruskan ke admin; pertanyaan di luar konteks ditolak sopan; riwayat tersimpan di browser & database. |

### B. Pemilik / Admin UMKM (Wajib Login)
| Route | Fitur & Cara Menggunakan |
|---|---|
| `/admin/login` | **Login Admin** — Masuk memakai akun dari `ADMIN_USERNAME` / `ADMIN_PASSWORD` backend. Token JWT disimpan di `sessionStorage`. |
| `/admin/orders` | **Daftar Pesanan** — Gunakan *Radix Tabs* (**Semua / Online / Offline**) dan pencarian kode. Mode hapus hanya mengizinkan pesanan online berstatus *selesai*, *dibatalkan*, atau *kedaluwarsa*, serta semua pesanan offline. |
| `/admin/orders/:id` | **Detail Pesanan** — Periksa info pelanggan, alamat (*Salin alamat*), bukti pembayaran, tekan *Konfirmasi Pembayaran*, dan perbarui status berurutan (*Dibayar → Diproses → Siap diambil / dikirim → Selesai*) atau batalkan. |
| `/admin/orders/offline` | **Input Pesanan Offline** — Catat pesanan langsung di outlet (isi minimal nama atau nomor telepon dan pilih ≥1 menu). |
| `/admin/menu` | **Kelola Menu** — Tambah/ubah/hapus (atau nonaktifkan jika pernah dipesan) menu, foto, harga, kategori, serta atur ketersediaan memakai *Radix Switch*. |
| `/admin/analitik` | **Analitik Pesanan** — Pantau KPI omzet, tren harian (WIB), distribusi kanal/status/pembayaran, distribusi nilai pesanan, jam sibuk, menu & add-on terlaris, **Impor CSV** (mendukung `orders_clean.csv` & `order_items_clean.csv` Data Science), dan **Unduh CSV**. |
| `/admin/ai` | **Antrean & Riwayat AI** — Lihat keluhan/pertanyaan yang perlu ditindaklanjuti pemilik (*Radix Tabs*) dan uji cepat model **Cek Sentimen Ulasan Pelanggan** (positif/negatif, data latih sintetis). |

> Pada layar ponsel, sidebar admin otomatis menjadi **drawer navigasi** yang dibuka lewat tombol menu di sudut kiri atas. Tombol **Panduan admin** tersedia di sidebar kapan saja.

---

## 6. Struktur Folder

```text
app-frontend/
├── public/images/                 # Logo, banner, gambar QRIS, dan foto menu bawaan
├── src/
│   ├── components/
│   │   ├── admin-analytics/       # Panel KPI, filter, grafik tren, distribusi, CSV summary
│   │   ├── admin-menu/            # MenuForm (Radix Switch), MenuTable
│   │   ├── admin-orders/          # OfflineOrderForm, OrderTable, StatusActions
│   │   ├── chat/                  # ChatWidget pelanggan
│   │   ├── customer/              # MenuCard, CartItem, CopyButton, StatusTimeline
│   │   ├── layout/                # CustomerLayout & AdminLayout (drawer mobile)
│   │   └── ui/                    # Dialog, Switch, Tabs, HelpGuideDialog, StatusBadge, Spinner
│   ├── context/                   # AuthContext & CartContext
│   ├── pages/
│   │   ├── admin/                 # Login, Orders, OrderDetail, OfflineOrder, MenuManagement, Analytics, AiQueue
│   │   └── customer/              # Menu, MenuDetail, Cart, Checkout, OrderSuccess, TrackOrder
│   ├── schemas/                   # Skema validasi Zod
│   ├── services/                  # api.js (Axios), customerApi, adminApi, menuAdminApi, analyticsApi, chatApi, aiAdminApi
│   ├── utils/                     # constants, format, csvAnalyticsParser
│   ├── App.jsx
│   ├── index.css                  # Tailwind CSS v4 + @theme brand tokens
│   └── main.jsx
├── .env                           # Tidak di-commit
├── index.html
├── package.json
├── vercel.json                    # Rewrite SPA untuk deploy Vercel
├── vite.config.js
└── README.md
```

---

## 7. Deployment (Vercel / Free Tier)

**Live Production URL:** https://abata-frontend.vercel.app

1. Import repository `https://github.com/abata-system/ai-fullstack` ke Vercel sebagai proyek terpisah dari backend.
2. Atur **Root Directory** ke `app-frontend`.
3. Tambahkan environment variable (lihat `.env.example`): `VITE_API_BASE_URL=https://<domain-backend>.vercel.app/api/v1` (tanpa garis miring di akhir).
4. Build Command: `npm run build`, Output Directory: `dist`. File `vercel.json` sudah menyiapkan rewrite SPA ke `index.html`.
5. Setelah URL backend ditetapkan atau diubah, lakukan **redeploy** agar `VITE_API_BASE_URL` ikut masuk ke bundle produksi Vite. Pastikan URL frontend ini juga ditambahkan ke `CORS_ORIGIN` pada proyek Vercel backend.

---

## 8. Troubleshooting

- **"Tidak dapat terhubung ke server"** → Pastikan backend Express aktif di `http://localhost:5000` dan nilai `VITE_API_BASE_URL` berakhiran `/api/v1`.
- **Login berhasil tapi langsung kembali ke `/admin/login`** → Jangan gunakan nama opsi Axios `auth` untuk flag Bearer token (sudah diperbaiki memakai `skipAuth` pada `src/services/api.js`). Pastikan juga `JWT_SECRET` backend terisi.
- **Perubahan `.env` tidak terbaca** → Hentikan `npm run dev` (`Ctrl + C`) lalu jalankan kembali.
- **Port 5173 bentrok** → Jalankan `npm run dev -- --port 5174` dan tambahkan `http://localhost:5174` ke `CORS_ORIGIN` backend.

---

## 9. Checklist Tech Stack (Frontend)

- [x] Decoupled frontend terhubung ke backend melalui REST API (`/api/v1`)
- [x] Module bundler: **Vite 8**
- [x] CSS framework & UI component modern: **Tailwind CSS 4** + **Radix UI** (`dialog`, `switch`, `tabs`)
- [x] Networking calls menggunakan **Axios** (`src/services/api.js`, `analyticsApi.js`)
- [x] Layanan Gen AI dipanggil lewat backend, tidak langsung dari frontend
- [x] Dashboard hasil Data Science tampil di `/admin/analitik` (beserta impor/ekspor CSV)
- [x] Umpan balik aksi jelas (loading, sukses, error, timeout, offline)
- [x] Panduan pengguna jelas di dalam aplikasi (`HelpGuideDialog.jsx`) dan README
- [x] Responsif di desktop, tablet, dan ponsel (termasuk drawer sidebar admin)
- [x] Konfigurasi deployment SPA Vercel (`vercel.json`, `.vercelignore`) tersedia
- [x] Deployment publik live terhubung ke backend & layanan AI → https://abata-frontend.vercel.app
