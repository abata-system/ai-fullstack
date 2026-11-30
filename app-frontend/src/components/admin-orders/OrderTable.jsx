import { Check } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge.jsx";
import { formatTanggalJam } from "@/utils/format.js";
import { DELETABLE_STATUSES } from "@/utils/constants.js";

export default function OrderTable({
  orders,
  onSelect,
  selectMode = false,
  selectedIds = [],
}) {
  if (orders.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-gray-500">
        Tidak ada pesanan yang cocok.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {orders.map((order) => {
        const bisaDihapus = DELETABLE_STATUSES.includes(order.status);
        const checked = selectedIds.includes(order.id);

        return (
          <li key={order.id}>
            <button
              type="button"
              onClick={() => onSelect?.(order)}
              aria-pressed={selectMode && bisaDihapus ? checked : undefined}
              className={`flex w-full items-center justify-between gap-3 rounded-xl bg-white px-4 py-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.15)] focus-visible:outline-2 focus-visible:outline-orange-500 ${
                checked ? "ring-2 ring-orange-500" : ""
              } ${selectMode && !bisaDihapus ? "opacity-50" : ""}`}
            >
              <div className="flex items-center gap-3">
                {selectMode && bisaDihapus && (
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 ${
                      checked
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-gray-400 bg-white"
                    }`}
                  >
                    {checked && <Check size={16} strokeWidth={3} />}
                  </span>
                )}

                <div>
                  <p className="text-[15px] font-bold">{order.code}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-gray-800">
                    {formatTanggalJam(order.createdAt)}
                  </p>
                </div>
              </div>

              <StatusBadge status={order.status} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}