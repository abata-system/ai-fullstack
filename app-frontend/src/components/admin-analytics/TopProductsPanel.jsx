import { useMemo, useState } from "react";
import { EmptyState, Panel, TabToggle, num, rupiah } from "./ui";

const SORTS = [
  { value: "quantity", label: "Porsi" },
  { value: "grossValue", label: "Omzet" },
];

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

  const maxVal = Math.max(...ranked.map((r) => Number(r[sortBy] ?? 0)), 0);

  return (
    <Panel
      title="Menu terlaris"
      description="10 menu teratas, membantu perencanaan stok bahan"
      action={<TabToggle options={SORTS} value={sortBy} onChange={setSortBy} />}
    >
      {ranked.length === 0 ? (
        <EmptyState>Belum ada menu terjual pada rentang ini.</EmptyState>
      ) : (
        <ol className="mt-5 space-y-3.5">
          {ranked.map((item, idx) => {
            const val = Number(item[sortBy] ?? 0);
            const width = maxVal > 0 ? Math.max(3, Math.round((val / maxVal) * 100)) : 0;
            return (
              <li key={item.menuId} className="flex items-start gap-3">
                <span className="w-5 shrink-0 pt-0.5 text-right text-xs tabular-nums text-gray-400">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <p className="min-w-0 truncate">
                      <span className="font-semibold text-abata-ink">{item.name}</span>
                      <span className="text-gray-400">
                        {" · "}
                        {item.category}
                        {item.isAvailable === false && " · habis"}
                      </span>
                    </p>
                    <span className="shrink-0 tabular-nums text-gray-500">
                      {num(item.quantity)} porsi · {rupiah(item.grossValue)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-abata-orange/70" style={{ width: `${width}%` }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {byCategory.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
          {byCategory.map((cat) => (
            <div key={cat.category}>
              <p className="truncate text-xs text-gray-500">{cat.category}</p>
              <p className="mt-0.5 text-sm font-semibold text-abata-ink">
                {num(cat.quantity)} porsi{" "}
                <span className="text-xs font-normal text-gray-500">({cat.sharePercent}%)</span>
              </p>
              <p className="text-xs text-gray-500">{rupiah(cat.grossValue)}</p>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
