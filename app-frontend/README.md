# Order App – Frontend

**Order App** Order App merupakan project Capstone dengan judul usecase "Digitalisasi Pemesanan dan Pengelolaan Pesanan untuk Meningkatkan Efisiensi Operasional UMKM Abata Saudi Fried Chicken."

Project ini dikembangkan untuk mendukung proses digitalisasi operasional UMKM Abata Saudi Fried Chicken Surabaya, khususnya dalam proses pemesanan dan pengelolaan pesanan. Aplikasi ini bertujuan mempermudah pelanggan dalam melihat menu dan melakukan pemesanan, sekaligus membantu admin dalam mengelola menu serta memantau dan memproses pesanan secara lebih terstruktur.

Melalui penerapan sistem ini, diharapkan proses pemesanan menjadi lebih praktis, pengelolaan pesanan lebih terorganisasi, serta efisiensi operasional UMKM dapat meningkat.

Dokumentasi ini menjelaskan teknologi yang digunakan, persyaratan instalasi, konfigurasi, serta langkah-langkah untuk menjalankan frontend Order App di lingkungan lokal.

> **Project Status:** Frontend Development  
> **Backend:** Belum dikembangkan (frontend menggunakan data simulasi selama tahap pengembangan).

---

## 1. Tech Stack

Frontend Order App dikembangkan menggunakan teknologi berikut:

| Teknologi | Kegunaan |
|---|---|
| React 19 | Membangun antarmuka pengguna |
| Vite 8 | Development server dan build tool |
| Tailwind CSS 4 | Styling dan desain antarmuka |
| React Router DOM 7 | Navigasi antarhalaman |
| React Hook Form | Mengelola form |
| Zod | Validasi data |
| @hookform/resolvers | Integrasi validasi form dengan Zod |
| Lucide React | Library ikon (jika digunakan, perlu ditambahkan sebagai dependency) |

---

## 2. Prerequisites

Sebelum menjalankan aplikasi, pastikan perangkat sudah memiliki software berikut:

### A. Node.js

Node.js digunakan untuk menjalankan environment JavaScript dan mengelola dependencies frontend.

Persyaratan versi:
- Node.js minimal 20.19+ atau 22.12+.
- npm sudah tersedia bersama instalasi Node.js.

Download Node.js melalui:
https://nodejs.org/

Periksa instalasi:

```bash
node -v
npm -v
```

### B. Git

Git digunakan untuk mengambil source code dari repository GitHub.

Download:
https://git-scm.com/

Periksa instalasi:

```bash
git --version
```

### C. Code Editor

Visual Studio Code direkomendasikan untuk membuka dan mengelola source code.

Download:
https://code.visualstudio.com/

---

## 3. Clone Repository

Clone repository Order App dari GitHub Organization:

```bash
git clone https://github.com/abata-system/ai-fullstack.git
```

Masuk ke folder repository:

```bash
cd ai-fullstack
```

Masuk ke folder frontend:

```bash
cd app-frontend
```

---

## 4. Install Dependencies

Pastikan terminal berada di dalam folder `app-frontend`.

Jalankan perintah berikut:

```bash
npm ci
```

Perintah tersebut akan menginstal seluruh dependencies berdasarkan konfigurasi `package-lock.json`.

Jika `npm ci` tidak dapat digunakan karena masalah pada lock file, gunakan:

```bash
npm install
```

Dependencies utama yang digunakan sudah tercatat di dalam `package.json`, sehingga tidak perlu menginstal package satu per satu.

---

## 5. Environment Configuration

Saat ini, frontend Order App masih dikembangkan secara terpisah dari backend.

Untuk mendukung pengembangan dan pengujian antarmuka tanpa backend, aplikasi menggunakan konfigurasi data simulasi.

Buat file `.env` di dalam folder `app-frontend` jika belum tersedia.

Isi file dengan konfigurasi berikut:

```env
VITE_USE_MOCK=true
```

**Keterangan:**

- `VITE_USE_MOCK=true` digunakan untuk mengaktifkan mekanisme mock pada frontend.
- Konfigurasi ini memungkinkan frontend dikembangkan dan diuji tanpa koneksi ke backend.
- Pengaturan ini bersifat sementara selama backend belum dikembangkan.
- Setelah backend selesai dibuat, konfigurasi akan disesuaikan dengan integrasi API.

**Catatan:** Jangan memasukkan API key, password, token, atau informasi rahasia ke dalam repository publik.

---

## 6. Running the Application

Frontend Order App dapat dijalankan secara mandiri tanpa menjalankan backend.

Pastikan dependencies sudah terinstal dan file `.env` sudah tersedia.

### Langkah 1 – Masuk ke folder frontend

```bash
cd app-frontend
```

### Langkah 2 – Install dependencies

```bash
npm ci
```

### Langkah 3 – Jalankan development server

```bash
npm run dev
```

### Langkah 4 – Buka aplikasi

Setelah server berhasil dijalankan, terminal akan menampilkan alamat lokal seperti:

```text
VITE ready

Local: http://localhost:5173/
```

Buka alamat berikut melalui browser:

http://localhost:5173/

Frontend Order App sekarang sudah dapat dijalankan dan diuji secara lokal.

Untuk menghentikan development server, tekan:

```text
Ctrl + C
```

---

## 7. Available Scripts

Beberapa perintah yang tersedia di dalam `package.json`:

| Command | Keterangan |
|---|---|
| `npm run dev` | Menjalankan development server |
| `npm run build` | Membuat production build |
| `npm run preview` | Menampilkan hasil production build secara lokal |

### A. Development

```bash
npm run dev
```

Digunakan selama proses pengembangan frontend.

### B. Production Build

```bash
npm run build
```

Digunakan untuk menghasilkan file aplikasi yang siap dipersiapkan untuk deployment.

Hasil build akan disimpan di dalam folder:

```text
dist/
```

### C. Preview Build

```bash
npm run preview
```

Digunakan untuk melihat hasil production build secara lokal.

---

## 8. Project Structure

Berikut struktur folder utama frontend Order App:

```text
app-frontend/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── admin-menu/
│   │   ├── admin-orders/
│   │   ├── chat/
│   │   ├── customer/
│   │   ├── layout/
│   │   └── ui/
│   │
│   ├── context/
│   │
│   ├── pages/
│   │   ├── admin/
│   │   └── customer/
│   │
│   ├── schemas/
│   │
│   ├── services/
│   │
│   ├── utils/
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .env
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

### Folder Description

| Folder/File | Keterangan |
|---|---|
| `components/` | Menyimpan komponen UI yang dapat digunakan kembali |
| `admin-menu/` | Komponen pengelolaan menu admin |
| `admin-orders/` | Komponen pengelolaan pesanan admin |
| `chat/` | Komponen fitur chat |
| `customer/` | Komponen antarmuka pelanggan |
| `layout/` | Layout halaman admin dan pelanggan |
| `ui/` | Komponen UI umum |
| `context/` | Mengelola global state aplikasi |
| `pages/` | Menyimpan halaman admin dan pelanggan |
| `schemas/` | Menyimpan skema validasi menggunakan Zod |
| `services/` | Mengelola komunikasi API dan layanan aplikasi |
| `utils/` | Menyimpan fungsi bantuan dan konstanta |
| `App.jsx` | Komponen utama aplikasi |
| `main.jsx` | Entry point aplikasi React |
| `index.css` | Styling global dan konfigurasi Tailwind CSS |

---

## 9. Troubleshooting

### A. Dependencies belum terinstal

Jika muncul error `Cannot find module`, jalankan:

```bash
npm install
```

### B. Port 5173 sudah digunakan

Gunakan port alternatif:

```bash
npm run dev -- --port 5174
```

Kemudian buka:

http://localhost:5174/

### C. Perubahan `.env` tidak terbaca

Hentikan development server menggunakan `Ctrl + C`, kemudian jalankan kembali:

```bash
npm run dev
```

### D. Tailwind CSS tidak berjalan

Pastikan dependencies Tailwind CSS sudah terinstal:

```bash
npm ls tailwindcss @tailwindcss/vite
```

Pastikan `vite.config.js` sudah menggunakan plugin Tailwind CSS dan `src/index.css` memiliki konfigurasi:

```css
@import "tailwindcss";
```

### E. Aplikasi tidak dapat dijalankan

Coba instal ulang dependencies:

```bash
npm install
npm run dev
```

Jika masih mengalami kendala, periksa pesan error yang muncul di terminal dan browser console.

---

## 10. Development Notes

Beberapa hal yang perlu diperhatikan selama pengembangan:

1. Jalankan perintah npm dari folder `app-frontend`.
2. Jangan mengunggah folder `node_modules` ke repository GitHub.
3. Jangan mengunggah file `.env` yang berisi informasi rahasia.
4. Pastikan `package.json` dan `package-lock.json` diperbarui ketika menambahkan atau mengubah dependencies.
5. Gunakan konfigurasi mock selama backend belum tersedia.
6. Perbarui dokumentasi README apabila terdapat perubahan teknologi, dependencies, konfigurasi, atau cara menjalankan aplikasi.
7. Setelah backend selesai dikembangkan, sesuaikan konfigurasi environment dan dokumentasi integrasi API.

---

## 11. Project Information

**Project Name:** Order App  
**Project Type:** Capstone Project  
**Development:** Frontend Development  
**Frontend Framework:** React + Vite  
**Styling:** Tailwind CSS  
**Repository:** https://github.com/abata-system/ai-fullstack

---

*Order App – Capstone Project*  
*Frontend Documentation*