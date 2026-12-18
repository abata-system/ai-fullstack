import { Clock, Layers, Sparkles } from "lucide-react";
import { formatRupiah } from "@/utils/format";

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");

export default function OrderDistributionAndPeakPanel({
  summary,
  orderValueDistribution = [],
  timeSlots = [],
  addonSummary = { ordersWithAddon: 0, addonAttachRate: 0, totalAddonQty: 0, totalAddonValue: 0, topAddons: [] },
}) {
  const maxBucket = Math.max(...orderValueDistribution.map((b) => b.orderCount), 1);
  const maxSlot = Math.max(...timeSlots.map((s) => s.orderCount), 1);
  const peakSlot = [...timeSlots].sort((a, b) => b.orderCount - a.orderCount)[0];
  const maxAddonQty = Math.max(...(addonSummary.topAddons || []).map((a) => a.quantity), 1);

  return (
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      {/* 1. Distribusi Nilai Pesanan */}
      <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[#3D251C]">
              <Layers size={18} className="text-[#F47B20]" />
              Distribusi Nilai Pesanan
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Sebaran nominal belanja per transaksi
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#FFF8F2] p-3 text-center">
          <div>
            <p className="text-[10px] font-semibold uppercase text-gray-500">Minimum</p>
            <p className="mt-0.5 text-xs font-bold text-[#3D251C]">
              {rupiah(summary.minOrderValue)}
            </p>
          </div>
          <div className="border-x border-orange-200/80 px-1">
            <p className="text-[10px] font-semibold uppercase text-gray-500">Median</p>
            <p className="mt-0.5 text-xs font-bold text-[#F47B20]">
              {rupiah(summary.medianOrderValue)}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase text-gray-500">Maksimum</p>
            <p className="mt-0.5 text-xs font-bold text-[#3D251C]">
              {rupiah(summary.maxOrderValue)}
            </p>
          </div>
        </div>

        {summary.totalOrders === 0 ? (
          <div className="mt-4 flex h-36 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] text-xs text-gray-500">
            Belum ada transaksi.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {orderValueDistribution.map((bucket) => {
              const widthPct =
                bucket.orderCount > 0 ? Math.max(6, Math.round((bucket.orderCount / maxBucket) * 100)) : 0;
              return (
                <div key={bucket.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#3D251C]">{bucket.label}</span>
                    <span className="text-gray-600">
                      <strong className="text-[#3D251C]">{bucket.orderCount}</strong> ({bucket.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1E5]">
                    <div
                      className="h-full rounded-full bg-[#F47B20] transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>

      {/* 2. Pola Jam Ramai (WIB) */}
      <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-[#3D251C]">
            <Clock size={18} className="text-[#F47B20]" />
            Pola Waktu Ramai (WIB)
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Bantu atur persiapan produksi saat jam sibuk
          </p>
        </div>

        {peakSlot && peakSlot.orderCount > 0 && (
          <div className="mt-4 rounded-xl border border-orange-200 bg-[#FFF8F2] px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[#6B3416]">Jam puncak:</span>{" "}
            <strong className="text-[#F47B20]">{peakSlot.label}</strong>{" "}
            <span className="text-gray-600">
              ({peakSlot.orderCount} pesanan • {rupiah(peakSlot.grossValue)})
            </span>
          </div>
        )}

        {summary.totalOrders === 0 ? (
          <div className="mt-4 flex h-36 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] text-xs text-gray-500">
            Belum ada data waktu pesanan.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {timeSlots.map((slot) => {
              const isPeak = peakSlot && peakSlot.key === slot.key && slot.orderCount > 0;
              const widthPct =
                slot.orderCount > 0 ? Math.max(6, Math.round((slot.orderCount / maxSlot) * 100)) : 0;
              return (
                <div key={slot.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${isPeak ? "text-[#F47B20]" : "text-[#3D251C]"}`}>
                      {slot.label}
                    </span>
                    <span className="text-gray-600">
                      <strong className="text-[#3D251C]">{slot.orderCount}</strong> ({slot.sharePercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1E5]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isPeak ? "bg-[#F47B20]" : "bg-[#6B3416]/80"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>

      {/* 3. Popularitas Add-On */}
      <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-[#3D251C]">
            <Sparkles size={18} className="text-[#F47B20]" />
            Performa Add-On & Saus
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Rasio pesanan dengan tambahan saus/topping
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FFF8F2] px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold text-gray-500">Rasio Pembelian Add-On</p>
            <p className="text-xl font-bold text-[#3D251C]">{addonSummary.addonAttachRate}%</p>
          </div>
          <div className="text-right text-xs text-gray-600">
            <p className="font-bold text-[#6B3416]">{addonSummary.ordersWithAddon} pesanan</p>
            <p className="text-[#F47B20] font-semibold">{rupiah(addonSummary.totalAddonValue)}</p>
          </div>
        </div>

        {!addonSummary.topAddons || addonSummary.topAddons.length === 0 ? (
          <div className="mt-4 flex h-32 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] px-3 text-center text-xs text-gray-500">
            Belum ada pembelian item add-on pada filter ini.
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {addonSummary.topAddons.slice(0, 6).map((addon) => {
              const widthPct = Math.max(8, Math.round((addon.quantity / maxAddonQty) * 100));
              return (
                <div key={addon.menuId || addon.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-[#3D251C]">{addon.name}</span>
                    <span className="shrink-0 text-gray-600">
                      <strong className="text-[#3D251C]">{addon.quantity}x</strong> •{" "}
                      <span className="font-semibold text-[#F47B20]">
                        {rupiah(addon.grossValue)}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFF1E5]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F47B20] to-amber-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}
