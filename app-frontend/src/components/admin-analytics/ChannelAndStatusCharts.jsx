import { formatRupiah } from "@/utils/format";

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");

const SOURCE_COLORS = {
  online: "#F47B20",
  offline: "#6B3416",
};

const STATUS_BAR_COLOR = {
  menunggu_pembayaran: "bg-slate-400",
  dibayar: "bg-green-500",
  diproses: "bg-amber-400",
  siap_kirim: "bg-blue-500",
  selesai: "bg-emerald-600",
  dibatalkan: "bg-red-500",
};

const PAYMENT_BADGE_STYLE = {
  dibayar: "bg-emerald-50 text-emerald-700 border-emerald-200",
  menunggu_verifikasi: "bg-amber-50 text-amber-800 border-amber-200",
  belum_dibayar: "bg-rose-50 text-rose-700 border-rose-200",
  ditolak: "bg-red-50 text-red-700 border-red-200",
};

export default function ChannelAndStatusCharts({
  bySource,
  byStatus,
  byPaymentStatus,
  byPaymentMethod,
  byPickupMethod,
  totalOrders,
}) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const segments = [];
  let accumulated = 0;
  for (const item of bySource) {
    const fraction = totalOrders > 0 ? item.orderCount / totalOrders : 0;
    const length = fraction * circumference;
    segments.push({
      ...item,
      color: SOURCE_COLORS[item.source] || "#A8A29E",
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -accumulated,
    });
    accumulated += length;
  }

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Kiri: Kanal, Metode Bayar & Pengambilan */}
      <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <h2 className="text-base font-bold text-[#3D251C]">
          Komposisi Kanal & Metode Transaksi
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Perbandingan pesanan Online (website) vs Offline (outlet)
        </p>

        {totalOrders === 0 ? (
          <div className="mt-5 flex h-44 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] text-sm text-gray-500">
            Belum ada pesanan untuk dibandingkan.
          </div>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 150 150" className="h-40 w-40 -rotate-90" role="img" aria-label="Diagram donat komposisi kanal pesanan">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke="#F5E6D8"
                  strokeWidth="20"
                />
                {segments
                  .filter((seg) => seg.orderCount > 0)
                  .map((seg) => (
                    <circle
                      key={seg.source}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="20"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-[#3D251C]">{totalOrders}</span>
                <span className="text-[11px] font-medium text-gray-500">Pesanan</span>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3">
              {segments.map((seg) => (
                <div
                  key={seg.source}
                  className="rounded-xl border border-orange-100 bg-[#FFF8F2] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[#3D251C]">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: seg.color }}
                      />
                      {seg.label}
                    </span>
                    <span className="text-xs font-bold text-[#6B3416]">
                      {seg.orderCount} pesanan ({seg.sharePercent}%)
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-gray-600">
                    <span>Nilai total: {rupiah(seg.grossValue)}</span>
                    <span>Dibayar: {rupiah(seg.paidValue)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(byPaymentMethod.length > 0 || byPickupMethod.length > 0) && (
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Metode Pembayaran
              </h3>
              <ul className="mt-2 space-y-1.5">
                {byPaymentMethod.map((pm) => (
                  <li
                    key={pm.method}
                    className="flex items-center justify-between text-xs text-gray-700"
                  >
                    <span className="truncate pr-2 font-medium">{pm.label}</span>
                    <span className="shrink-0 font-semibold text-[#3D251C]">
                      {pm.orderCount} ({pm.sharePercent}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Metode Pengambilan
              </h3>
              <ul className="mt-2 space-y-1.5">
                {byPickupMethod.map((pk) => (
                  <li
                    key={pk.method}
                    className="flex items-center justify-between text-xs text-gray-700"
                  >
                    <span className="truncate pr-2 font-medium">{pk.label}</span>
                    <span className="shrink-0 font-semibold text-[#3D251C]">
                      {pk.orderCount} ({pk.sharePercent}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </article>

      {/* Kanan: Distribusi Status Pesanan & Pembayaran */}
      <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <h2 className="text-base font-bold text-[#3D251C]">
          Distribusi Status Pesanan & Pembayaran
        </h2>
        <p className="mt-0.5 text-xs text-gray-500">
          Pantau antrean operasional agar tidak ada pesanan tertahan
        </p>

        <div className="mt-5 space-y-3">
          {byStatus.map((item) => (
            <div key={item.status}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#3D251C]">{item.label}</span>
                <span className="text-gray-600">
                  <strong className="text-[#3D251C]">{item.orderCount}</strong> ({item.sharePercent}
                  %) • {rupiah(item.grossValue)}
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    STATUS_BAR_COLOR[item.status] || "bg-[#F47B20]"
                  }`}
                  style={{
                    width: `${item.orderCount > 0 ? Math.max(4, item.sharePercent) : 0}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Status Pembayaran
          </h3>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {byPaymentStatus.map((ps) => (
              <div
                key={ps.status}
                className={`rounded-xl border px-3 py-2 text-xs ${
                  PAYMENT_BADGE_STYLE[ps.status] || "border-gray-200 bg-gray-50 text-gray-700"
                }`}
              >
                <div className="font-semibold">{ps.label}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1">
                  <span className="text-sm font-bold">{ps.orderCount}</span>
                  <span className="truncate text-[11px] opacity-85">{rupiah(ps.grossValue)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
}
