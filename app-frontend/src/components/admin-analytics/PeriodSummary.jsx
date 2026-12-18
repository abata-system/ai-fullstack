import { Panel, num, rupiah } from "./ui";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function tanggal(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${BULAN[m - 1]} ${y}`;
}

const pickMax = (list, key) =>
  list.reduce((best, item) => (item[key] > (best?.[key] ?? 0) ? item : best), null);

export default function PeriodSummary({ report }) {
  const { summary, bySource, topProducts, timeSlots, dailyTrend, addonSummary } = report;

  const kanal = pickMax(bySource, "orderCount");
  const menu = topProducts[0];
  const jam = pickMax(timeSlots ?? [], "orderCount");
  const hari = pickMax(dailyTrend, "orderCount");
  const addon = addonSummary?.topAddons?.[0];

  const rows = [
    kanal && {
      label: "Kanal terbanyak",
      value: `${kanal.label}, ${num(kanal.orderCount)} dari ${num(summary.totalOrders)} pesanan`,
    },
    menu && {
      label: "Menu terlaris",
      value: `${menu.name}, ${num(menu.quantity)} porsi (${rupiah(menu.grossValue)})`,
    },
    jam && { label: "Jam paling ramai", value: `${jam.label}, ${num(jam.orderCount)} pesanan` },
    hari && dailyTrend.length > 1 && {
      label: "Hari paling ramai",
      value: `${tanggal(hari.date)}, ${num(hari.orderCount)} pesanan`,
    },
    addon && {
      label: "Add-on",
      value: `Dibeli di ${addonSummary.addonAttachRate}% pesanan, terbanyak ${addon.name}`,
    },
    { label: "Pembayaran terkonfirmasi", value: `${summary.paidRate}% pesanan` },
    summary.cancelledOrders > 0 && {
      label: "Dibatalkan",
      value: `${num(summary.cancelledOrders)} pesanan (${summary.cancelledRate}%)`,
    },
  ].filter(Boolean);

  return (
    <Panel title="Ringkasan periode">
      {summary.totalOrders === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500">Belum ada pesanan pada filter ini.</p>
      ) : (
        <dl className="mt-3 divide-y divide-gray-100 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-1 gap-0.5 py-2.5 sm:grid-cols-[200px_1fr] sm:gap-4">
              <dt className="text-gray-500">{row.label}</dt>
              <dd className="text-abata-ink">{row.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className="mt-4 text-[11px] leading-relaxed text-gray-400">
        Nilai pesanan belum termasuk ongkir. Pendapatan dan rata-rata dihitung dari pesanan yang sudah
        dibayar. File ekspor tidak memuat nomor telepon maupun alamat pelanggan.
      </p>
    </Panel>
  );
}
