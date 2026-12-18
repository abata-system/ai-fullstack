import { num, rupiah } from "./ui";

export default function KpiSummaryCards({ summary }) {
  const paidMeta =
    summary.pendingVerificationOrders > 0
      ? `${num(summary.paidOrders)} dibayar · ${num(summary.pendingVerificationOrders)} menunggu verifikasi`
      : `${num(summary.paidOrders)} pesanan dibayar (${summary.paidRate}%)`;

  const cards = [
    {
      label: "Total pesanan",
      value: num(summary.totalOrders),
      meta: `Online ${num(summary.onlineOrders)} · Offline ${num(summary.offlineOrders)}`,
    },
    {
      label: "Nilai pesanan",
      value: rupiah(summary.grossOrderValue),
      meta: `${num(summary.totalItemsSold)} porsi terjual`,
    },
    {
      label: "Pendapatan dibayar",
      value: rupiah(summary.paidOrderValue),
      meta: paidMeta,
    },
    {
      label: "Rata-rata per pesanan",
      value: rupiah(summary.averagePaidOrderValue),
      meta:
        summary.cancelledOrders > 0
          ? `${num(summary.cancelledOrders)} pesanan dibatalkan`
          : "Dari pesanan yang sudah dibayar",
    },
  ];

  return (
    <section aria-label="Ringkasan pesanan" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className="rounded-xl bg-white px-5 py-4 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
        >
          <p className="text-xs font-medium text-gray-500">{card.label}</p>
          <p className="mt-1 truncate text-xl font-bold text-abata-ink">{card.value}</p>
          <p className="mt-1 text-xs leading-snug text-gray-500">{card.meta}</p>
        </article>
      ))}
    </section>
  );
}
