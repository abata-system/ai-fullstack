import { useMemo, useState } from "react";
import { EmptyState, Panel, TabToggle, num, rupiah } from "./ui";

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function shortDate(isoDate) {
  const [, m, d] = isoDate.split("-").map(Number);
  if (!m || !d) return isoDate;
  return `${String(d).padStart(2, "0")} ${BULAN[m - 1] ?? ""}`;
}

function compactRupiah(val) {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1).replace(".", ",")}jt`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}rb`;
  return String(val);
}

const METRICS = [
  { value: "orderCount", label: "Jumlah pesanan" },
  { value: "grossValue", label: "Nilai pesanan" },
];

export default function DailyTrendChart({ data }) {
  const [metric, setMetric] = useState("orderCount");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const isCurrency = metric === "grossValue";

  const chart = useMemo(() => {
    const width = 760;
    const height = 240;
    const pad = { top: 16, right: 16, bottom: 32, left: isCurrency ? 48 : 36 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const values = data.map((d) => Number(d[metric] ?? 0));
    const rawMax = Math.max(...values, 1);
    const niceMax = isCurrency
      ? Math.ceil(rawMax / 50000) * 50000 || 50000
      : Math.max(4, Math.ceil(rawMax * 1.15));

    const points = data.map((item, idx) => {
      const val = Number(item[metric] ?? 0);
      const x = data.length === 1 ? pad.left + plotW / 2 : pad.left + (idx / (data.length - 1)) * plotW;
      const y = pad.top + plotH - (val / niceMax) * plotH;
      return { ...item, x, y, idx };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(" ");
    const baseY = (pad.top + plotH).toFixed(1);
    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseY} L ${points[0].x.toFixed(1)} ${baseY} Z`
        : "";

    const yTicks = [0, 0.5, 1].map((ratio) => ({
      value: Math.round(niceMax * ratio),
      y: pad.top + plotH - ratio * plotH,
    }));

    const step = Math.max(1, Math.ceil(points.length / 7));
    const xLabels = points.filter((_, i) => i === 0 || i === points.length - 1 || i % step === 0);

    return { width, height, pad, plotW, plotH, points, linePath, areaPath, yTicks, xLabels };
  }, [data, metric, isCurrency]);

  const active =
    hoveredIndex !== null && chart.points[hoveredIndex]
      ? chart.points[hoveredIndex]
      : chart.points[chart.points.length - 1] ?? null;

  return (
    <Panel
      title="Tren pesanan harian"
      description="Berdasarkan waktu WIB"
      action={<TabToggle options={METRICS} value={metric} onChange={setMetric} />}
    >
      {data.length === 0 ? (
        <EmptyState>Belum ada pesanan pada rentang ini.</EmptyState>
      ) : (
        <>
          {active && (
            <p className="mt-4 text-xs text-gray-500">
              <span className="font-semibold text-abata-ink">{shortDate(active.date)}</span>
              {" · "}
              {num(active.orderCount)} pesanan · {num(active.itemsSold)} porsi ·{" "}
              {rupiah(active.grossValue)}
            </p>
          )}

          <div className="mt-2 w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              role="img"
              aria-label="Grafik tren pesanan harian"
              className="h-56 w-full min-w-[460px]"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {chart.yTicks.map((tick) => (
                <g key={tick.value}>
                  <line
                    x1={chart.pad.left}
                    x2={chart.width - chart.pad.right}
                    y1={tick.y}
                    y2={tick.y}
                    stroke="#EEEEEE"
                  />
                  <text x={chart.pad.left - 8} y={tick.y + 4} textAnchor="end" fontSize="11" fill="#9CA3AF">
                    {isCurrency ? compactRupiah(tick.value) : tick.value}
                  </text>
                </g>
              ))}

              {chart.points.length > 1 && (
                <>
                  <path d={chart.areaPath} fill="#F47B20" fillOpacity="0.08" />
                  <path
                    d={chart.linePath}
                    fill="none"
                    stroke="#F47B20"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {chart.points.length === 1 && (
                <rect
                  x={chart.points[0].x - 20}
                  y={chart.points[0].y}
                  width="40"
                  height={Math.max(4, chart.pad.top + chart.plotH - chart.points[0].y)}
                  rx="6"
                  fill="#F47B20"
                />
              )}

              {chart.points.map((pt) => {
                const isActive = active?.idx === pt.idx;
                const hitW = chart.points.length > 1 ? Math.max(16, chart.plotW / chart.points.length) : chart.plotW;
                return (
                  <g key={pt.date}>
                    {isActive && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={chart.pad.top}
                        y2={chart.pad.top + chart.plotH}
                        stroke="#D1D5DB"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 4.5 : 3}
                      fill={isActive ? "#3D251C" : "#F47B20"}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={pt.x - hitW / 2}
                      y={chart.pad.top}
                      width={hitW}
                      height={chart.plotH}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIndex(pt.idx)}
                      onFocus={() => setHoveredIndex(pt.idx)}
                      tabIndex={0}
                    />
                  </g>
                );
              })}

              {chart.xLabels.map((pt) => (
                <text key={pt.date} x={pt.x} y={chart.height - 10} textAnchor="middle" fontSize="11" fill="#6B7280">
                  {shortDate(pt.date)}
                </text>
              ))}
            </svg>
          </div>
        </>
      )}
    </Panel>
  );
}
