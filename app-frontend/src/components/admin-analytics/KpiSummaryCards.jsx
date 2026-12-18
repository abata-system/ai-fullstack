import { CheckCircle2, Receipt, ShoppingBag, TrendingUp } from "lucide-react";
import { formatRupiah } from "@/utils/format";

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");
const num = (n) => Number(n ?? 0).toLocaleString("id-ID");

export default function KpiSummaryCards({ summary }) {
  const cards = [
    {
      label: "Total Pesanan",
      value: num(summary.totalOrders),
      icon: ShoppingBag,
      accentBg: "bg-orange-50 text-[#F47B20]",
      meta: `Online ${num(summary.onlineOrders)} • Offline ${num(summary.offlineOrders)}`,
      badge:
        summary.completedOrders > 0
          ? { text: `${num(summary.completedOrders)} selesai`, tone: "bg-emerald-50 text-emerald-700" }
          : null,
    },
    {
      label: "Total Nilai Pesanan",
      value: rupiah(summary.grossOrderValue),
      icon: Receipt,
      accentBg: "bg-amber-50 text-[#6B3416]",
      meta: `${num(summary.totalItemsSold)} porsi • rata-rata ${summary.averageItemsPerOrder} porsi/order`,
      badge: null,
    },
    {
      label: "Pendapatan Terbayar",
      value: rupiah(summary.paidOrderValue),
      icon: CheckCircle2,
      accentBg: "bg-emerald-50 text-emerald-600",
      meta: `${num(summary.paidOrders)} pesanan dibayar (${summary.paidRate}%)`,
      badge:
        summary.pendingVerificationOrders > 0
          ? {
              text: `${num(summary.pendingVerificationOrders)} tunggu verifikasi`,
              tone: "bg-amber-100 text-amber-800",
            }
          : null,
    },
    {
      label: "Rata-rata Pesanan (AOV)",
      value: rupiah(summary.averagePaidOrderValue),
      icon: TrendingUp,
      accentBg: "bg-sky-50 text-sky-600",
      meta:
        summary.paidOrders > 0
          ? `Dihitung dari ${num(summary.paidOrders)} pesanan terbayar`
          : "Belum ada pesanan berstatus dibayar",
      badge:
        summary.cancelledOrders > 0
          ? {
              text: `${num(summary.cancelledOrders)} dibatalkan`,
              tone: "bg-rose-50 text-rose-700",
            }
          : null,
    },
  ];

  return (
    <section
      aria-label="Ringkasan KPI pesanan"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.label}
            className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition hover:shadow-[0_4px_14px_rgba(107,52,22,0.12)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  {card.label}
                </p>
                <p className="mt-2 truncate text-2xl font-bold text-[#3D251C]">
                  {card.value}
                </p>
              </div>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.accentBg}`}
              >
                <Icon size={22} strokeWidth={2} />
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
              <p className="text-xs text-gray-600">{card.meta}</p>
              {card.badge && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${card.badge.tone}`}
                >
                  {card.badge.text}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
