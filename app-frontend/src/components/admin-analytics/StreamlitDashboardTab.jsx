import { useState } from "react";
import {
  AlertTriangle,
  Database,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  RefreshCw,
} from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import {
  STREAMLIT_DASHBOARD_URL,
  getStreamlitEmbedUrl,
} from "@/services/analyticsApi";

export default function StreamlitDashboardTab({ onExportCsv, exporting }) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const embedUrl = getStreamlitEmbedUrl(STREAMLIT_DASHBOARD_URL);

  const handleReload = () => {
    setIframeLoaded(false);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="space-y-5">
      {/* Disclaimer wajib sesuai standar Data Science & Main Quest */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-sm"
      >
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />
        <div className="text-xs leading-relaxed">
          <p className="text-sm font-bold">
            Mode Demonstrasi Data Science — Dataset Bawaan Bersifat Sintetis
          </p>
          <p className="mt-1">
            Dashboard Streamlit di bawah merupakan hasil integrasi tim{" "}
            <strong>Data Science (Task A — Tim A26-CS162)</strong>. Dataset bawaan (1.200 pesanan
            simulasi, 1–30 November 2026) adalah <strong>data sintetis</strong> untuk demonstrasi
            analitik dan bukan transaksi aktual UMKM Abata. Untuk menganalisis transaksi asli dari
            aplikasi web di Streamlit, unduh file CSV di bawah lalu unggah melalui sidebar Streamlit.
          </p>
        </div>
      </div>

      {/* Toolbar aksi integrasi DS <-> Full-Stack */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onExportCsv("orders")}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F47B20] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#e06a12] disabled:opacity-60"
          >
            <Download size={15} />
            Unduh orders_clean.csv
          </button>

          <button
            type="button"
            onClick={() => onExportCsv("items")}
            disabled={exporting}
            className="inline-flex items-center gap-2 rounded-xl border border-[#F47B20] bg-[#FFF8F2] px-3.5 py-2 text-xs font-semibold text-[#6B3416] hover:bg-orange-100 disabled:opacity-60"
          >
            <Download size={15} />
            Unduh order_items_clean.csv
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleReload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={14} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            {expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            {expanded ? "Ukuran Normal" : "Perbesar"}
          </button>

          <a
            href={STREAMLIT_DASHBOARD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#6B3416] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#542810]"
          >
            Buka di Tab Baru
            <ExternalLink size={14} />
          </a>
        </div>
      </section>

      {/* Container iframe Streamlit */}
      <section className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between border-b border-orange-100 bg-[#FFF8F2] px-4 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[#6B3416]">
            <Database size={15} className="text-[#F47B20]" />
            Abata Data Science Dashboard (Streamlit Community Cloud)
          </span>
          <span className="text-[11px] text-gray-500">
            Jika layanan sedang tidur (idle), pemuatan awal dapat memakan 15–30 detik
          </span>
        </div>

        <div
          className={`relative w-full bg-white transition-all ${
            expanded ? "h-[960px]" : "h-[740px]"
          }`}
        >
          {!iframeLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#FFF8F2]/90 px-4 text-center">
              <Spinner className="border-[#F47B20] border-t-transparent" />
              <p className="text-sm font-semibold text-[#6B3416]">
                Memuat Dashboard Streamlit Data Science...
              </p>
              <p className="max-w-md text-xs text-gray-600">
                Jika halaman tidak tampil karena pembatasan cookie browser atau layanan cloud
                sedang sleep, klik tombol <strong>Buka di Tab Baru</strong> di kanan atas.
              </p>
            </div>
          )}

          <iframe
            key={reloadKey}
            src={embedUrl}
            title="Abata Data Science Dashboard (Streamlit)"
            onLoad={() => setIframeLoaded(true)}
            className="h-full w-full border-0"
            allow="clipboard-read; clipboard-write"
          />
        </div>
      </section>

      {/* Alur sinkronisasi data aplikasi -> Streamlit */}
      <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <h3 className="text-sm font-bold text-[#3D251C]">
          Panduan Menggunakan Data Aplikasi di Dashboard Streamlit
        </h3>
        <ol className="mt-3 grid grid-cols-1 gap-3 text-xs text-gray-700 md:grid-cols-3">
          <li className="rounded-xl bg-[#FFF8F2] p-3.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F47B20] font-bold text-white">
              1
            </span>
            <p className="mt-2 font-bold text-[#3D251C]">Ekspor Data Aplikasi</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              Klik <strong>Unduh orders_clean.csv</strong> dan{" "}
              <strong>Unduh order_items_clean.csv</strong> (format kolom otomatis cocok dengan skema
              pipeline Data Science).
            </p>
          </li>
          <li className="rounded-xl bg-[#FFF8F2] p-3.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F47B20] font-bold text-white">
              2
            </span>
            <p className="mt-2 font-bold text-[#3D251C]">Unggah ke Sidebar Streamlit</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              Buka panel sidebar kiri di dashboard Streamlit, lalu unggah kedua file CSV untuk
              menggantikan dataset simulasi dengan catatan transaksi aplikasi.
            </p>
          </li>
          <li className="rounded-xl bg-[#FFF8F2] p-3.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#F47B20] font-bold text-white">
              3
            </span>
            <p className="mt-2 font-bold text-[#3D251C]">Eksplorasi Interaktif</p>
            <p className="mt-1 leading-relaxed text-gray-600">
              Gunakan filter tanggal, kanal, status, dan grafik Plotly interaktif untuk evaluasi
              mendalam maupun presentasi laporan UMKM.
            </p>
          </li>
        </ol>
      </section>
    </div>
  );
}
