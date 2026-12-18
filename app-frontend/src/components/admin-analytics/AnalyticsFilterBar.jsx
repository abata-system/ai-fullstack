import { Calendar, Filter, RotateCcw } from "lucide-react";

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

function formatWibDate(dateObj) {
  const shifted = new Date(dateObj.getTime() + WIB_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getPresetRange(preset) {
  const now = new Date();
  const today = formatWibDate(now);
  if (preset === "all") return { startDate: "", endDate: "" };
  if (preset === "today") return { startDate: today, endDate: today };
  if (preset === "7d") {
    const start = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    return { startDate: formatWibDate(start), endDate: today };
  }
  if (preset === "30d") {
    const start = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
    return { startDate: formatWibDate(start), endDate: today };
  }
  if (preset === "month") {
    const shifted = new Date(now.getTime() + WIB_OFFSET_MS);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
    return { startDate: `${y}-${m}-01`, endDate: today };
  }
  return { startDate: "", endDate: "" };
}

const PRESETS = [
  { key: "all", label: "Semua Waktu" },
  { key: "today", label: "Hari Ini" },
  { key: "7d", label: "7 Hari" },
  { key: "30d", label: "30 Hari" },
  { key: "month", label: "Bulan Ini" },
];

const SOURCE_OPTIONS = [
  { value: "all", label: "Semua Kanal" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "Semua Status Pesanan" },
  { value: "menunggu_pembayaran", label: "Menunggu Pembayaran" },
  { value: "dibayar", label: "Dibayar" },
  { value: "diproses", label: "Diproses" },
  { value: "siap_kirim", label: "Siap Kirim" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "Semua Status Bayar" },
  { value: "dibayar", label: "Dibayar" },
  { value: "menunggu_verifikasi", label: "Menunggu Verifikasi" },
  { value: "belum_dibayar", label: "Belum Dibayar" },
  { value: "ditolak", label: "Ditolak" },
];

export default function AnalyticsFilterBar({
  filters,
  activePreset,
  onChange,
  onPreset,
  onReset,
}) {
  const hasActiveFilter =
    Boolean(filters.startDate) ||
    Boolean(filters.endDate) ||
    filters.source !== "all" ||
    filters.status !== "all" ||
    filters.paymentStatus !== "all";

  const handlePresetClick = (key) => {
    const range = getPresetRange(key);
    onPreset(key, range);
  };

  return (
    <section
      aria-label="Filter laporan analitik"
      className="print:hidden rounded-2xl border border-orange-100 bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.08)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#6B3416]">
            <Calendar size={15} />
            Periode
          </span>
          {PRESETS.map((p) => {
            const active = activePreset === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => handlePresetClick(p.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#F47B20] text-white shadow-sm"
                    : "bg-[#FFF1E5] text-[#6B3416] hover:bg-orange-100"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 px-3 py-1.5 text-xs font-semibold text-[#6B3416] hover:bg-[#FFF1E5]"
          >
            <RotateCcw size={14} />
            Reset Filter
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-gray-600">
            Dari Tanggal
          </span>
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#3D251C] focus:border-[#F47B20] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-gray-600">
            Sampai Tanggal
          </span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => onChange({ endDate: e.target.value })}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#3D251C] focus:border-[#F47B20] focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 flex items-center gap-1 text-xs font-semibold text-gray-600">
            <Filter size={12} />
            Sumber Pesanan
          </span>
          <select
            value={filters.source}
            onChange={(e) => onChange({ source: e.target.value })}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#3D251C] focus:border-[#F47B20] focus:outline-none"
          >
            {SOURCE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-gray-600">
            Status Pesanan
          </span>
          <select
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value })}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#3D251C] focus:border-[#F47B20] focus:outline-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-gray-600">
            Status Pembayaran
          </span>
          <select
            value={filters.paymentStatus}
            onChange={(e) => onChange({ paymentStatus: e.target.value })}
            className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-[#3D251C] focus:border-[#F47B20] focus:outline-none"
          >
            {PAYMENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  );
}
