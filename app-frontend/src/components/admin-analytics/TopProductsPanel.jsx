import { useMemo, useState } from "react";
import { UtensilsCrossed } from "lucide-react";
import { formatRupiah } from "@/utils/format";

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");

export default function TopProductsPanel({ topProducts, byCategory }) {
  const [sortBy, setSortBy] = useState("quantity");

  const ranked = useMemo(() => {
    const copy = [...topProducts];
    copy.sort((a, b) =>
      sortBy === "grossValue"
        ? b.grossValue - a.grossValue || b.quantity - a.quantity
        : b.quantity - a.quantity || b.grossValue - a.grossValue
    );
    return copy.slice(0, 10);
  }, [topProducts, sortBy]);

  const maxVal = useMemo(() => {
    if (ranked.length === 0) return 1;
    return Math.max(...ranked.map((r) => Number(r[sortBy] ?? 0)), 1);
  }, [ranked, sortBy]);

  return (
    <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-[#3D251C]">
            <UtensilsCrossed size={18} className="text-[#F47B20]" />
            Performa Menu Terlaris (Top 10)
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Ringkasan kontribusi setiap menu untuk membantu perencanaan stok bahan baku
          </p>
        </div>

        <div className="print:hidden inline-flex rounded-xl bg-[#FFF1E5] p-1">
          <button
            type="button"
            onClick={() => setSortBy("quantity")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              sortBy === "quantity"
                ? "bg-[#F47B20] text-white shadow-sm"
                : "text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            Berdasarkan Porsi
          </button>
          <button
            type="button"
            onClick={() => setSortBy("grossValue")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              sortBy === "grossValue"
                ? "bg-[#F47B20] text-white shadow-sm"
                : "text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            Berdasarkan Omzet
          </button>
        </div>
      </div>

      {ranked.length === 0 ? (
        <div className="mt-5 flex h-40 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] text-sm text-gray-500">
          Belum ada item menu terjual pada rentang filter ini.
        </div>
      ) : (
        <div className="mt-5 space-y-3.5">
          {ranked.map((item, idx) => {
            const val = Number(item[sortBy] ?? 0);
            const widthPct = Math.max(5, Math.round((val / maxVal) * 100));
            return (
              <div key={item.menuId} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                        idx < 3
                          ? "bg-[#F47B20] text-white"
                          : "bg-[#FFF1E5] text-[#6B3416]"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-[#3D251C]">
                      {item.name}
                    </span>
                    <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-[#6B3416]">
                      {item.category}
                    </span>
                    {!item.isAvailable && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        Sedang habis
                      </span>
                    )}
                  </div>

                  <div className="shrink-0 text-right text-gray-600">
                    <strong className="text-[#3D251C]">{item.quantity} porsi</strong> •{" "}
                    <strong className="text-[#F47B20]">{rupiah(item.grossValue)}</strong>{" "}
                    <span className="text-[11px]">
                      ({sortBy === "grossValue" ? item.valueSharePercent : item.sharePercent}%)
                    </span>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFF1E5]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#F47B20] to-[#6B3416] transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {byCategory.length > 0 && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Ringkasan per Kategori
          </h3>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {byCategory.map((cat) => (
              <div
                key={cat.category}
                className="rounded-xl border border-orange-100 bg-[#FFF8F2] px-3.5 py-2.5"
              >
                <p className="truncate text-xs font-bold text-[#6B3416]">{cat.category}</p>
                <p className="mt-1 text-sm font-bold text-[#3D251C]">
                  {cat.quantity} porsi{" "}
                  <span className="text-xs font-medium text-gray-500">
                    ({cat.sharePercent}%)
                  </span>
                </p>
                <p className="text-xs font-semibold text-[#F47B20]">{rupiah(cat.grossValue)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
