import { X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "./Dialog";

const GUIDES = {
  customer: {
    title: "Panduan Pemesanan",
    description: "Langkah singkat memesan di Abata Saudi Fried Chicken Surabaya.",
    steps: [
      {
        title: "Pilih menu dan jumlah",
        detail: "Buka katalog menu, ketuk produk yang diinginkan, atur jumlah porsi, lalu tekan Tambah ke Keranjang.",
      },
      {
        title: "Periksa keranjang dan isi data",
        detail: "Pilih Ambil Sendiri atau Ojek Online (cantumkan alamat lengkap untuk ojek online), lalu pilih aplikasi QRIS.",
      },
      {
        title: "Bayar via QRIS dan unggah bukti",
        detail: "Scan QRIS sesuai nominal dalam batas waktu 10 menit, lalu unggah foto bukti pembayaran (JPG/PNG/WEBP maks. 2 MB).",
      },
      {
        title: "Lacak status pesanan",
        detail: "Simpan kode pesanan (contoh: ABT-2012-123456) dan masukkan di halaman Lacak Pesanan untuk memantau status terbaru.",
      },
      {
        title: "Gunakan Asisten AI",
        detail: "Ketuk ikon pesan untuk bertanya tentang menu, harga, atau cara memesan. Keluhan akan diteruskan ke pemilik.",
      },
    ],
  },
  admin: {
    title: "Panduan Dashboard Admin",
    description: "Ringkasan alur kerja pemilik untuk mengelola pesanan, menu, dan laporan.",
    steps: [
      {
        title: "Verifikasi pembayaran online",
        detail: "Buka menu Pesanan, pilih pesanan berstatus Menunggu, periksa foto bukti bayar, lalu tekan Konfirmasi Pembayaran.",
      },
      {
        title: "Perbarui status pesanan bertahap",
        detail: "Ubah status berurutan: Dibayar → Diproses → Siap diambil / dikirim → Selesai. Pesanan selesai otomatis tampil di pelacakan pelanggan.",
      },
      {
        title: "Catat pesanan langsung (offline)",
        detail: "Gunakan menu Input pesanan offline untuk mencatat transaksi di outlet agar masuk ke daftar dan laporan yang sama.",
      },
      {
        title: "Kelola katalog & ketersediaan",
        detail: "Di menu Kelola menu, ubah harga, foto, atau matikan sakelar ketersediaan saat stok habis. Perubahan langsung tampil di website dan AI.",
      },
      {
        title: "Pantau analitik & antrean AI",
        detail: "Gunakan Analitik pesanan untuk ringkasan omzet/unduh CSV, dan Antrean AI untuk menindaklanjuti keluhan atau cek sentimen ulasan.",
      },
    ],
  },
};

export default function HelpGuideDialog({ open, onOpenChange, role = "customer" }) {
  const guide = GUIDES[role] || GUIDES.customer;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <DialogTitle className="text-lg font-bold text-abata-ink">
              {guide.title}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-stone-500">
              {guide.description}
            </DialogDescription>
          </div>
          <DialogClose
            aria-label="Tutup panduan"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-abata-ink"
          >
            <X size={18} />
          </DialogClose>
        </div>

        <ol className="mt-5 space-y-3.5">
          {guide.steps.map((step, index) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-abata-cream text-xs font-bold text-abata-brown">
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-abata-ink">{step.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>

        <DialogClose className="mt-6 w-full rounded-xl bg-abata-orange py-2.5 text-sm font-semibold text-white hover:bg-abata-orange-dark">
          Mengerti
        </DialogClose>
      </DialogContent>
    </Dialog>
  );
}
