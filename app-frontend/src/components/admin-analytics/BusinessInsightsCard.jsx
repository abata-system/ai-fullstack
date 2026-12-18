import { AlertTriangle, CheckCircle2, Info, Lightbulb } from "lucide-react";

const TONE = {
  warning: {
    box: "border-amber-200 bg-amber-50/90 text-amber-950",
    iconWrap: "bg-amber-100 text-amber-700",
    Icon: AlertTriangle,
  },
  success: {
    box: "border-emerald-200 bg-emerald-50/80 text-emerald-950",
    iconWrap: "bg-emerald-100 text-emerald-700",
    Icon: CheckCircle2,
  },
  info: {
    box: "border-orange-200 bg-[#FFF8F2] text-[#3D251C]",
    iconWrap: "bg-orange-100 text-[#F47B20]",
    Icon: Lightbulb,
  },
};

export default function BusinessInsightsCard({ insights }) {
  return (
    <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
      <h2 className="text-base font-bold text-[#3D251C]">
        Ringkasan & Rekomendasi Operasional UMKM
      </h2>
      <p className="mt-0.5 text-xs text-gray-500">
        Dihasilkan otomatis dari catatan pesanan pada aplikasi sesuai filter aktif
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {insights.map((item, idx) => {
          const style = TONE[item.type] || TONE.info;
          const Icon = style.Icon;
          return (
            <div
              key={`${item.title}-${idx}`}
              className={`flex items-start gap-3 rounded-xl border p-3.5 ${style.box}`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconWrap}`}
              >
                <Icon size={17} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug">{item.title}</p>
                <p className="mt-1 text-xs leading-relaxed opacity-85">{item.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      <details className="mt-4 rounded-xl border border-gray-200 bg-gray-50/70 px-4 py-3 text-xs text-gray-600">
        <summary className="flex cursor-pointer list-none items-center gap-2 font-semibold text-[#6B3416]">
          <Info size={15} />
          Definisi Indikator & Batasan Laporan
        </summary>
        <ul className="mt-2.5 list-disc space-y-1 pl-5 leading-relaxed">
          <li>
            <strong>Total Pesanan:</strong> jumlah pesanan aktif (tidak terhapus) yang sesuai filter.
          </li>
          <li>
            <strong>Total Nilai Pesanan:</strong> akumulasi subtotal seluruh item pesanan pada filter
            (belum termasuk ongkir ojek online).
          </li>
          <li>
            <strong>Pendapatan Terbayar:</strong> total nilai khusus pesanan dengan status pembayaran{" "}
            <em>Dibayar</em>.
          </li>
          <li>
            <strong>Rata-rata Pesanan (AOV):</strong> nilai rata-rata dari pesanan berstatus{" "}
            <em>Dibayar</em>.
          </li>
          <li>
            <strong>Ekspor & Impor CSV:</strong> file <code>orders_clean.csv</code> dan{" "}
            <code>order_items_clean.csv</code> sengaja tidak memuat nomor telepon/alamat pelanggan
            demi privasi dan dapat dianalisis kembali kapan saja melalui fitur Impor CSV.
          </li>
        </ul>
      </details>
    </section>
  );
}
