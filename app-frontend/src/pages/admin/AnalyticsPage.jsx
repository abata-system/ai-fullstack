import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  Download,
  FileSpreadsheet,
  Printer,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import AnalyticsFilterBar from "@/components/admin-analytics/AnalyticsFilterBar";
import KpiSummaryCards from "@/components/admin-analytics/KpiSummaryCards";
import DailyTrendChart from "@/components/admin-analytics/DailyTrendChart";
import ChannelAndStatusCharts from "@/components/admin-analytics/ChannelAndStatusCharts";
import TopProductsPanel from "@/components/admin-analytics/TopProductsPanel";
import OrderDistributionAndPeakPanel from "@/components/admin-analytics/OrderDistributionAndPeakPanel";
import BusinessInsightsCard from "@/components/admin-analytics/BusinessInsightsCard";
import RecentOrdersPreview from "@/components/admin-analytics/RecentOrdersPreview";
import {
  downloadAnalyticsCsv,
  getOrderAnalytics,
} from "@/services/analyticsApi";
import {
  buildCsvAnalyticsReport,
  parseUploadedAnalyticsCsv,
} from "@/utils/csvAnalyticsParser";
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
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [activePreset, setActivePreset] = useState("all");

  const [dbReport, setDbReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Mode analisis file CSV (opsional: pembaruan data via unggahan file)
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvOrdersFile, setCsvOrdersFile] = useState(null);
  const [csvItemsFile, setCsvItemsFile] = useState(null);
  const [csvParsed, setCsvParsed] = useState(null);
  const [csvLabel, setCsvLabel] = useState("");
  const [csvError, setCsvError] = useState("");
  const ordersInputRef = useRef(null);
  const itemsInputRef = useRef(null);

  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [exportError, setExportError] = useState("");

  const isCsvMode = Boolean(csvParsed);

  const fetchReport = useCallback(async (currentFilters, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const data = await getOrderAnalytics(currentFilters);
      setDbReport(data);
      setError("");
    } catch (err) {
      setError(err.message || "Gagal memuat data analitik pesanan.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isCsvMode) {
      fetchReport(filters);
    }
  }, [filters, isCsvMode, fetchReport]);

  const csvReport = useMemo(() => {
    if (!csvParsed) return null;
    return buildCsvAnalyticsReport(csvParsed, filters);
  }, [csvParsed, filters]);

  const report = isCsvMode ? csvReport : dbReport;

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

  const handleApplyCsv = async (e) => {
    e.preventDefault();
    setCsvError("");
    if (!csvOrdersFile) {
      setCsvError("Pilih file CSV pesanan (orders_clean.csv) terlebih dahulu.");
      return;
    }
    try {
      const ordersText = await csvOrdersFile.text();
      const itemsText = csvItemsFile ? await csvItemsFile.text() : "";
      const parsed = parseUploadedAnalyticsCsv(ordersText, itemsText);
      setCsvParsed(parsed);
      setCsvLabel(
        csvItemsFile
          ? `${csvOrdersFile.name} + ${csvItemsFile.name}`
          : csvOrdersFile.name
      );
      setActivePreset("all");
      setFilters(DEFAULT_FILTERS);
      setCsvModalOpen(false);
      setNotice(`Berhasil memuat ${parsed.orders.length} pesanan dari file CSV.`);
      setTimeout(() => setNotice(""), 3500);
    } catch (err) {
      setCsvError(err.message || "File CSV tidak dapat dibaca.");
    }
  };

  const handleExitCsvMode = () => {
    setCsvParsed(null);
    setCsvLabel("");
    setCsvOrdersFile(null);
    setCsvItemsFile(null);
    setActivePreset("all");
    setFilters(DEFAULT_FILTERS);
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
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
                <span className="inline-flex items-center gap-1 font-medium text-[#6B3416]">
                  {isCsvMode ? (
                    <>
                      <FileSpreadsheet size={12} className="text-[#F47B20]" />
                      Sumber: File CSV ({csvLabel})
                    </>
                  ) : (
                    <>
                      <Database size={12} className="text-emerald-600" />
                      Sumber: Database Aplikasi (Live)
                    </>
                  )}
                </span>
                {report?.generatedAt && !isCsvMode && (
                  <span>• Diperbarui: {formatTanggalJam(report.generatedAt)}</span>
                )}
              </div>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2">
            {isCsvMode ? (
              <button
                type="button"
                onClick={handleExitCsvMode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Database size={14} />
                Kembali ke Data Live
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fetchReport(filters, true)}
                disabled={refreshing || loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
                Muat Ulang
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setCsvError("");
                setCsvModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#6B3416] bg-white px-3 py-2 text-xs font-semibold text-[#6B3416] hover:bg-[#FFF8F2]"
            >
              <Upload size={14} />
              Impor CSV
            </button>

            {!isCsvMode && (
              <>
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
              </>
            )}

            <button
              type="button"
              onClick={() => window.print()}
              disabled={(!isCsvMode && loading) || !report}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#6B3416] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#542810] disabled:opacity-50"
            >
              <Printer size={14} />
              Cetak
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-5 px-5 pb-12 pt-5">
        {isCsvMode && report?.isSynthetic && (
          <div
            role="note"
            className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Mode Simulasi CSV — Data Bersifat Sintetis</p>
              <p className="mt-0.5 leading-relaxed">
                File CSV yang sedang ditampilkan ditandai sebagai <strong>data sintetis</strong>{" "}
                (<code>data_origin = synthetic</code>), bukan catatan transaksi aktual UMKM Abata.
              </p>
            </div>
          </div>
        )}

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

        <AnalyticsFilterBar
          filters={filters}
          activePreset={activePreset}
          onChange={handleFilterChange}
          onPreset={handlePreset}
          onReset={handleReset}
        />

        {!isCsvMode && loading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-white py-20 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <Spinner className="border-[#F47B20] border-t-transparent" />
            <p className="text-sm font-medium text-gray-600">
              Menghitung ringkasan laporan pesanan...
            </p>
          </div>
        ) : !isCsvMode && error ? (
          <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
            <p className="text-sm font-semibold text-rose-600">{error}</p>
            <p className="mt-1 text-xs text-gray-500">
              Pastikan server backend aktif, atau gunakan fitur Impor CSV untuk menganalisis file
              laporan pesanan secara lokal.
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
                onClick={() => setCsvModalOpen(true)}
                className="rounded-xl border border-[#6B3416] px-4 py-2 text-xs font-semibold text-[#6B3416] hover:bg-[#FFF8F2]"
              >
                Impor File CSV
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

              <OrderDistributionAndPeakPanel
                summary={report.summary}
                orderValueDistribution={report.orderValueDistribution}
                timeSlots={report.timeSlots}
                addonSummary={report.addonSummary}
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
      </div>

      {/* Modal Impor File CSV (analisis langsung di web) */}
      {csvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="csv-import-title"
          className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setCsvModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="csv-import-title" className="text-base font-bold text-[#3D251C]">
                Analisis Laporan dari File CSV
              </h2>
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                aria-label="Tutup dialog"
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
              Unggah file <code>orders_clean.csv</code> (hasil ekspor laporan atau dataset Data
              Science) untuk memvisualisasikannya langsung di dashboard tanpa mengubah database.
            </p>

            <form onSubmit={handleApplyCsv} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#3D251C]">
                  File CSV Pesanan (wajib)
                </label>
                <input
                  ref={ordersInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => setCsvOrdersFile(e.target.files?.[0] || null)}
                  className="mt-1.5 block w-full rounded-xl border border-gray-300 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF1E5] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#6B3416]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3D251C]">
                  File CSV Detail Item (opsional, untuk grafik menu & add-on)
                </label>
                <input
                  ref={itemsInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => setCsvItemsFile(e.target.files?.[0] || null)}
                  className="mt-1.5 block w-full rounded-xl border border-gray-300 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#FFF1E5] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#6B3416]"
                />
              </div>

              {csvError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {csvError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCsvModalOpen(false)}
                  className="rounded-xl border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#F47B20] px-4 py-2 text-xs font-semibold text-white hover:bg-[#e06a12]"
                >
                  Tampilkan Analisis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
