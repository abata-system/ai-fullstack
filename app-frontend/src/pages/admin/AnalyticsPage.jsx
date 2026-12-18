import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BarChart3,
  Download,
  LineChart,
  Printer,
  RefreshCw,
} from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import AnalyticsFilterBar from "@/components/admin-analytics/AnalyticsFilterBar";
import KpiSummaryCards from "@/components/admin-analytics/KpiSummaryCards";
import DailyTrendChart from "@/components/admin-analytics/DailyTrendChart";
import ChannelAndStatusCharts from "@/components/admin-analytics/ChannelAndStatusCharts";
import TopProductsPanel from "@/components/admin-analytics/TopProductsPanel";
import BusinessInsightsCard from "@/components/admin-analytics/BusinessInsightsCard";
import RecentOrdersPreview from "@/components/admin-analytics/RecentOrdersPreview";
import StreamlitDashboardTab from "@/components/admin-analytics/StreamlitDashboardTab";
import {
  downloadAnalyticsCsv,
  getOrderAnalytics,
} from "@/services/analyticsApi";
import { formatTanggalJam } from "@/utils/format";

const CREAM = "#FFF1E5";

const DEFAULT_FILTERS = {
  startDate: "",
  endDate: "",
  source: "all",
  status: "all",
  paymentStatus: "all",
};

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("umkm");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [activePreset, setActivePreset] = useState("all");

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [exportError, setExportError] = useState("");

  const fetchReport = useCallback(async (currentFilters, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await getOrderAnalytics(currentFilters);
      setReport(data);
      setError("");
    } catch (err) {
      setError(err.message || "Gagal memuat data analitik pesanan.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchReport(filters);
  }, [filters, fetchReport]);

  const handleFilterChange = (patch) => {
    if ("startDate" in patch || "endDate" in patch) {
      setActivePreset("custom");
    }
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handlePreset = (key, range) => {
    setActivePreset(key);
    setFilters((prev) => ({ ...prev, ...range }));
  };

  const handleReset = () => {
    setActivePreset("all");
    setFilters(DEFAULT_FILTERS);
  };

  const handleExportCsv = async (type) => {
    try {
      setExporting(true);
      setExportError("");
      const filename = await downloadAnalyticsCsv(type, filters);
      setNotice(`Laporan ${filename} berhasil diunduh.`);
      setTimeout(() => setNotice(""), 3500);
    } catch (err) {
      setExportError(err.message || "Gagal mengunduh laporan CSV.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{ minHeight: "100%", backgroundColor: CREAM }}>
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              aria-label="Kembali ke daftar pesanan"
              className="print:hidden rounded p-1 hover:bg-gray-100"
            >
              <ArrowLeft size={26} strokeWidth={1.8} />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-[#3D251C]">
                Analitik & Laporan Pesanan
              </h1>
              {report?.generatedAt && activeTab === "umkm" && (
                <p className="text-[11px] text-gray-500">
                  Diperbarui: {formatTanggalJam(report.generatedAt)}
                </p>
              )}
            </div>
          </div>

          {activeTab === "umkm" && (
            <div className="print:hidden flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fetchReport(filters, true)}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
                Muat Ulang
              </button>

              <button
                type="button"
                onClick={() => handleExportCsv("orders")}
                disabled={exporting || loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F47B20] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#e06a12] disabled:opacity-50"
              >
                <Download size={14} />
                {exporting ? "Menyiapkan..." : "Ekspor CSV"}
              </button>

              <button
                type="button"
                onClick={() => handleExportCsv("items")}
                disabled={exporting || loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#F47B20] bg-[#FFF8F2] px-3 py-2 text-xs font-semibold text-[#6B3416] hover:bg-orange-100 disabled:opacity-50"
              >
                <Download size={14} />
                CSV Item
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                disabled={loading || !report}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#6B3416] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#542810] disabled:opacity-50"
              >
                <Printer size={14} />
                Cetak
              </button>
            </div>
          )}
        </div>

        {/* Switcher Tab: Laporan Live UMKM vs Dashboard Data Science Streamlit */}
        <div
          role="tablist"
          aria-label="Mode dashboard analitik"
          className="print:hidden flex flex-wrap gap-2 border-t border-orange-100 bg-[#FFF8F2] px-5 py-2.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "umkm"}
            onClick={() => setActiveTab("umkm")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "umkm"
                ? "bg-[#F47B20] text-white shadow-sm"
                : "bg-white text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            <BarChart3 size={15} />
            Laporan UMKM (Data Aplikasi)
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "streamlit"}
            onClick={() => setActiveTab("streamlit")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === "streamlit"
                ? "bg-[#6B3416] text-white shadow-sm"
                : "bg-white text-[#6B3416] hover:bg-orange-100"
            }`}
          >
            <LineChart size={15} />
            Dashboard Data Science (Streamlit)
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-5 px-5 pb-12 pt-5">
        {notice && (
          <p
            role="status"
            className="print:hidden rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800"
          >
            {notice}
          </p>
        )}

        {exportError && (
          <p
            role="alert"
            className="print:hidden rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
          >
            {exportError}
          </p>
        )}

        {activeTab === "streamlit" ? (
          <StreamlitDashboardTab onExportCsv={handleExportCsv} exporting={exporting} />
        ) : (
          <>
            <AnalyticsFilterBar
              filters={filters}
              activePreset={activePreset}
              onChange={handleFilterChange}
              onPreset={handlePreset}
              onReset={handleReset}
            />

            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-20 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <Spinner className="border-[#F47B20] border-t-transparent" />
                <p className="text-sm font-medium text-gray-600">
                  Menghitung ringkasan laporan pesanan...
                </p>
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
                <p className="text-sm font-semibold text-rose-600">{error}</p>
                <p className="mt-1 text-xs text-gray-500">
                  Pastikan server backend aktif, atau buka tab Dashboard Data Science (Streamlit)
                  untuk melihat simulasi analitik.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchReport(filters)}
                    className="rounded-xl bg-[#F47B20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e06a12]"
                  >
                    Coba Lagi
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("streamlit")}
                    className="rounded-xl border border-[#6B3416] px-4 py-2 text-xs font-semibold text-[#6B3416] hover:bg-[#FFF8F2]"
                  >
                    Buka Dashboard Data Science
                  </button>
                </div>
              </div>
            ) : (
              report && (
                <>
                  <KpiSummaryCards summary={report.summary} />

                  <DailyTrendChart data={report.dailyTrend} />

                  <ChannelAndStatusCharts
                    bySource={report.bySource}
                    byStatus={report.byStatus}
                    byPaymentStatus={report.byPaymentStatus}
                    byPaymentMethod={report.byPaymentMethod}
                    byPickupMethod={report.byPickupMethod}
                    totalOrders={report.summary.totalOrders}
                  />

                  <TopProductsPanel
                    topProducts={report.topProducts}
                    byCategory={report.byCategory}
                  />

                  <BusinessInsightsCard insights={report.insights} />

                  <RecentOrdersPreview orders={report.recentOrders} />
                </>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
