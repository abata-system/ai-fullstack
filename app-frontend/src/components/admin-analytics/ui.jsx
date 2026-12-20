import { formatRupiah } from "@/utils/format";

export const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");
export const num = (n) => Number(n ?? 0).toLocaleString("id-ID");

// Kartu putih standar halaman admin (sama dengan kartu pesanan & kelola menu)
export function Panel({ title, description, action, children, className = "" }) {
  return (
    <section
      className={`rounded-xl bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.12)] ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-base font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

// Tab bergaris bawah, mengikuti gaya tab Semua/Online/Offline di Daftar Pesanan
export function TabToggle({ options, value, onChange }) {
  return (
    <div role="tablist" className="print:hidden flex gap-4">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`border-b-2 pb-1 text-xs font-semibold ${
              active
                ? "border-abata-orange text-abata-orange"
                : "border-transparent text-gray-500 hover:text-abata-ink"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function BarRow({ label, meta, percent, highlight = false }) {
  const width = percent > 0 ? Math.max(3, Math.min(100, percent)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span className={`truncate ${highlight ? "font-semibold text-abata-ink" : "text-gray-700"}`}>
          {label}
        </span>
        <span className="shrink-0 tabular-nums text-gray-500">{meta}</span>
      </div>
      <div className="mt-1.5 h-1.5 w-full rounded-full bg-gray-100">
        <div
          className={`h-full rounded-full ${highlight ? "bg-abata-orange" : "bg-abata-orange/60"}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export function KeyValueList({ items }) {
  return (
    <ul className="divide-y divide-gray-100 text-xs">
      {items.map((it) => (
        <li key={it.key} className="flex items-center justify-between gap-3 py-2">
          <span className="truncate text-gray-700">{it.label}</span>
          <span className="shrink-0 tabular-nums text-gray-500">{it.value}</span>
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ children }) {
  return <p className="py-10 text-center text-sm text-gray-500">{children}</p>;
}
