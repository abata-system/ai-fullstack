import { Panel } from "./ui";

export default function BusinessInsightsCard({ insights }) {
  return (
    <Panel title="Catatan untuk pemilik" description="Disusun otomatis dari data pesanan sesuai filter">
      <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
        {insights.map((item, idx) => (
          <li
            key={`${item.title}-${idx}`}
            className={`border-l-2 pl-3 ${
              item.type === "warning" ? "border-abata-orange" : "border-gray-200"
            }`}
          >
            <p className="text-sm font-semibold text-abata-ink">{item.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-gray-600">{item.description}</p>
          </li>
        ))}
      </ul>

      <details className="mt-5 border-t border-gray-100 pt-3 text-xs text-gray-600">
        <summary className="cursor-pointer font-semibold text-gray-600 hover:text-abata-ink">
          Definisi indikator
        </summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed">
          <li>Total pesanan: pesanan yang tidak dihapus dan sesuai filter.</li>
          <li>Nilai pesanan: jumlah subtotal item, belum termasuk ongkir ojek online.</li>
          <li>Pendapatan dibayar: nilai pesanan dengan status pembayaran dibayar.</li>
          <li>Rata-rata per pesanan: rata-rata nilai pesanan yang sudah dibayar.</li>
          <li>
            File CSV ekspor tidak memuat nomor telepon maupun alamat pelanggan, dan dapat dianalisis
            ulang lewat Impor CSV.
          </li>
        </ul>
      </details>
    </Panel>
  );
}
