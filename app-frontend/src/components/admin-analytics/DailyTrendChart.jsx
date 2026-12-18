import { useMemo, useState } from "react";
import { formatRupiah } from "@/utils/format";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function shortDate(isoDate) {
  const [, m, d] = isoDate.split("-").map(Number);
  if (!m || !d) return isoDate;
  return `${String(d).padStart(2, "0")} ${BULAN[m - 1] ?? ""}`;
}

function compactRupiah(val) {
  if (val >= 1_000_000) return `Rp${(val / 1_000_000).toFixed(1).replace(".", ",")}jt`;
  if (val >= 1_000) return `Rp${Math.round(val / 1_000)}rb`;
  return `Rp${val}`;
}

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");

export default function DailyTrendChart({ data }) {
  const [metric, setMetric] = useState("orderCount");
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const isCurrency = metric === "grossValue";

  const chart = useMemo(() => {
    const width = 760;
    const height = 260;
    const pad = { top: 20, right: 20, bottom: 38, left: isCurrency ? 64 : 42 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const values = data.map((d) => Number(d[metric] ?? 0));
    const rawMax = Math.max(...values, 1);
    const niceMax = isCurrency
      ? Math.ceil(rawMax / 50000) * 50000 || 50000
      : Math.max(4, Math.ceil(rawMax * 1.15));

    const points = data.map((item, idx) => {
      const val = Number(item[metric] ?? 0);
      const x =
        data.length === 1
          ? pad.left + plotW / 2
          : pad.left + (idx / (data.length - 1)) * plotW;
      const y = pad.top + plotH - (val / niceMax) * plotH;
      return { ...item, value: val, x, y, idx };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");

    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(pad.top + plotH).toFixed(
            1
          )} L ${points[0].x.toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
        : "";

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      value: Math.round(niceMax * ratio),
      y: pad.top + plotH - ratio * plotH,
    }));

    const maxLabels = 7;
    const step = Math.max(1, Math.ceil(points.length / maxLabels));
    const xLabels = points.filter(
      (_, i) => i === 0 || i === points.length - 1 || i % step === 0
    );

    return { width, height, pad, plotW, plotH, points, linePath, areaPath, yTicks, xLabels };
  }, [data, metric, isCurrency]);

  const activePoint =
    hoveredIndex !== null && chart.points[hoveredIndex]
      ? chart.points[hoveredIndex]
      : chart.points[chart.points.length - 1] ?? null;

  return (
    <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#3D251C]">Tren Pesanan Harian</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Pergerakan transaksi harian berdasarkan waktu Indonesia Barat (WIB)
          </p>
        </div>

        <div className="print:hidden inline-flex rounded-xl bg-[#FFF1E5] p-1">
          <button
            type="button"
            onClick={() => setMetric("orderCount")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              metric === "orderCount"
                ? "bg-[#F47B20] text-white shadow-sm"
                : "text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            Jumlah Pesanan
          </button>
          <button
            type="button"
            onClick={() => setMetric("grossValue")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              metric === "grossValue"
                ? "bg-[#F47B20] text-white shadow-sm"
                : "text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            Nilai Pesanan (Rp)
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="mt-6 flex h-52 items-center justify-center rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] px-4 text-center text-sm text-gray-500">
          Belum ada data tren harian pada rentang filter yang dipilih.
        </div>
      ) : (
        <>
          {activePoint && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FFF8F2] px-4 py-2.5 text-xs">
              <div className="font-semibold text-[#6B3416]">
                {hoveredIndex !== null ? "Detail Tanggal:" : "Hari Terbaru:"}{" "}
                <span className="text-[#3D251C]">{shortDate(activePoint.date)} ({activePoint.date})</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-gray-700">
                <span>
                  Pesanan: <strong className="text-[#3D251C]">{activePoint.orderCount}</strong>{" "}
                  ({activePoint.paidOrderCount} dibayar)
                </span>
                <span>
                  Porsi: <strong className="text-[#3D251C]">{activePoint.itemsSold}</strong>
                </span>
                <span>
                  Nilai: <strong className="text-[#F47B20]">{rupiah(activePoint.grossValue)}</strong>
                </span>
              </div>
            </div>
          )}

          <div className="mt-3 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              role="img"
              aria-label="Grafik tren pesanan harian"
              className="h-60 w-full min-w-[460px]"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <linearGradient id="abataTrendArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F47B20" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#F47B20" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {chart.yTicks.map((tick) => (
                <g key={tick.value}>
                  <line
                    x1={chart.pad.left}
                    x2={chart.width - chart.pad.right}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#F3E5D8"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={chart.pad.left - 8}
                    y={tick.y + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#78716C"
                  >
                    {isCurrency ? compactRupiah(tick.value) : tick.value}
                  </text>
                </g>
              ))}

              {chart.points.length > 1 && (
                <>
                  <path d={chart.areaPath} fill="url(#abataTrendArea)" />
                  <path
                    d={chart.linePath}
                    fill="none"
                    stroke="#F47B20"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {chart.points.length === 1 && (
                <rect
                  x={chart.points[0].x - 24}
                  y={chart.points[0].y}
                  width="48"
                  height={Math.max(4, chart.pad.top + chart.plotH - chart.points[0].y)}
                  rx="8"
                  fill="#F47B20"
                  fillOpacity="0.85"
                />
              )}

              {chart.points.map((pt) => {
                const isActive = activePoint?.idx === pt.idx;
                const hitW =
                  chart.points.length > 1
                    ? Math.max(16, chart.plotW / chart.points.length)
                    : chart.plotW;
                return (
                  <g key={pt.date}>
                    {isActive && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={chart.pad.top}
                        y2={chart.pad.top + chart.plotH}
                        stroke="#F47B20"
                        strokeOpacity="0.35"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 6 : 4}
                      fill={isActive ? "#6B3416" : "#F47B20"}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <rect
                      x={pt.x - hitW / 2}
                      y={chart.pad.top}
                      width={hitW}
                      height={chart.plotH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIndex(pt.idx)}
                      onFocus={() => setHoveredIndex(pt.idx)}
                      tabIndex={0}
                    />
                  </g>
                );
              })}

              {chart.xLabels.map((pt) => (
                <text
                  key={pt.date}
                  x={pt.x}
                  y={chart.height - 12}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#57534E"
                >
                  {shortDate(pt.date)}
                </text>
              ))}
            </svg>
          </div>
        </>
      )}
    </section>
  );
}
