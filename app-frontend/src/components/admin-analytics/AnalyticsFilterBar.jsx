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
  const daysAgo = (n) => formatWibDate(new Date(now.getTime() - n * 24 * 60 * 60 * 1000));
  if (preset === "today") return { startDate: today, endDate: today };
  if (preset === "7d") return { startDate: daysAgo(6), endDate: today };
  if (preset === "30d") return { startDate: daysAgo(29), endDate: today };
  if (preset === "month") return { startDate: `${today.slice(0, 7)}-01`, endDate: today };
  return { startDate: "", endDate: "" };
}

const PRESETS = [
  { key: "all", label: "Semua" },
  { key: "today", label: "Hari ini" },
  { key: "7d", label: "7 hari" },
  { key: "30d", label: "30 hari" },
  { key: "month", label: "Bulan ini" },
];

const SOURCE_OPTIONS = [
  { value: "all", label: "Semua" },
  { value: "online", label: "Online" },
  { value: "offline", label: "Offline" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "Semua" },
  { value: "menunggu_pembayaran", label: "Menunggu pembayaran" },
  { value: "dibayar", label: "Dibayar" },
  { value: "diproses", label: "Diproses" },
  { value: "siap_kirim", label: "Siap kirim" },
  { value: "selesai", label: "Selesai" },
  { value: "dibatalkan", label: "Dibatalkan" },
  { value: "kedaluwarsa", label: "Kedaluwarsa" },
];

const PAYMENT_OPTIONS = [
  { value: "all", label: "Semua" },
  { value: "dibayar", label: "Dibayar" },
  { value: "menunggu_verifikasi", label: "Menunggu verifikasi" },
  { value: "belum_dibayar", label: "Belum dibayar" },
  { value: "ditolak", label: "Ditolak" },
];

const fieldClass =
  "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-abata-ink outline-none focus:border-abata-orange";

function SelectField({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-600">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function AnalyticsFilterBar({ filters, activePreset, onChange, onPreset, onReset }) {
  const hasActiveFilter =
    Boolean(filters.startDate) ||
    Boolean(filters.endDate) ||
    filters.source !== "all" ||
    filters.status !== "all" ||
    filters.paymentStatus !== "all";

  return (
    <section
      aria-label="Filter laporan"
      className="print:hidden rounded-xl bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.12)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = activePreset === p.key;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => onPreset(p.key, getPresetRange(p.key))}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  active
                    ? "bg-abata-orange text-white"
                    : "border border-gray-300 text-abata-ink hover:bg-gray-50"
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
            className="text-xs font-semibold text-gray-500 hover:text-abata-ink"
          >
            Reset filter
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="block">
          <span className="text-xs font-medium text-gray-600">Dari tanggal</span>
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => onChange({ startDate: e.target.value })}
            className={fieldClass}
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-gray-600">Sampai tanggal</span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => onChange({ endDate: e.target.value })}
            className={fieldClass}
          />
        </label>
        <SelectField
          label="Kanal"
          value={filters.source}
          options={SOURCE_OPTIONS}
          onChange={(v) => onChange({ source: v })}
        />
        <SelectField
          label="Status pesanan"
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={(v) => onChange({ status: v })}
        />
        <SelectField
          label="Status pembayaran"
          value={filters.paymentStatus}
          options={PAYMENT_OPTIONS}
          onChange={(v) => onChange({ paymentStatus: v })}
        />
      </div>
    </section>
  );
}
