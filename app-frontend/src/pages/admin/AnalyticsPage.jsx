import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import AnalyticsFilterBar from "@/components/admin-analytics/AnalyticsFilterBar";
import KpiSummaryCards from "@/components/admin-analytics/KpiSummaryCards";
import DailyTrendChart from "@/components/admin-analytics/DailyTrendChart";
import ChannelAndStatusCharts from "@/components/admin-analytics/ChannelAndStatusCharts";
import TopProductsPanel from "@/components/admin-analytics/TopProductsPanel";
import OrderDistributionAndPeakPanel from "@/components/admin-analytics/OrderDistributionAndPeakPanel";
import PeriodSummary from "@/components/admin-analytics/PeriodSummary";
import RecentOrdersPreview from "@/components/admin-analytics/RecentOrdersPreview";
import { downloadAnalyticsCsv, getOrderAnalytics } from "@/services/analyticsApi";
import { buildCsvAnalyticsReport, parseUploadedAnalyticsCsv } from "@/utils/csvAnalyticsParser";
import { formatTanggalJam } from "@/utils/format";

const CREAM = "#FFF1E5";

const DEFAULT_FILTERS = {
  startDate: "",
  endDate: "",
  source: "all",
  status: "all",
  paymentStatus: "all",
};

const fileInputClass =
  "mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-abata-cream file:px-3 file:py-1 file:text-xs file:font-semibold file:text-abata-brown";

export default function AnalyticsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [activePreset, setActivePreset] = useState("all");

  const [dbReport, setDbReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Analisis dari file CSV (tanpa mengubah database)
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvOrdersFile, setCsvOrdersFile] = useState(null);
  const [csvItemsFile, setCsvItemsFile] = useState(null);
  const [csvParsed, setCsvParsed] = useState(null);
  const [csvLabel, setCsvLabel] = useState("");
  const [csvError, setCsvError] = useState("");

  const [menuOpen, setMenuOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [exportError, setExportError] = useState("");

  const isCsvMode = Boolean(csvParsed);

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(""), 3000);
  };

  const fetchReport = useCallback(async (currentFilters, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setDbReport(await getOrderAnalytics(currentFilters));
      setError("");
    } catch (err) {
      setError(err.message || "Gagal memuat data analitik.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isCsvMode) fetchReport(filters);
  }, [filters, isCsvMode, fetchReport]);

  const csvReport = useMemo(
    () => (csvParsed ? buildCsvAnalyticsReport(csvParsed, filters) : null),
    [csvParsed, filters]
  );

  const report = isCsvMode ? csvReport : dbReport;

  const handleFilterChange = (patch) => {
    if ("startDate" in patch || "endDate" in patch) setActivePreset("custom");
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handlePreset = (key, range) => {
    setActivePreset(key);
    setFilters((prev) => ({ ...prev, ...range }));
  };

  const resetFilters = () => {
    setActivePreset("all");
    setFilters(DEFAULT_FILTERS);
  };

  const handleExportCsv = async (type) => {
    setMenuOpen(false);
    try {
      setExporting(true);
      setExportError("");
      const filename = await downloadAnalyticsCsv(type, filters);
      showNotice(`${filename} berhasil diunduh.`);
    } catch (err) {
      setExportError(err.message || "Gagal mengunduh laporan.");
    } finally {
      setExporting(false);
    }
  };

  const handlePrint = () => {
    setMenuOpen(false);
    setTimeout(() => window.print(), 50);
  };

  const handleApplyCsv = async (e) => {
    e.preventDefault();
    setCsvError("");
    if (!csvOrdersFile) {
      setCsvError("Pilih file CSV pesanan terlebih dahulu.");
      return;
    }
    try {
      const ordersText = await csvOrdersFile.text();
      const itemsText = csvItemsFile ? await csvItemsFile.text() : "";
      const parsed = parseUploadedAnalyticsCsv(ordersText, itemsText);
      setCsvParsed(parsed);
      setCsvLabel(csvItemsFile ? `${csvOrdersFile.name}, ${csvItemsFile.name}` : csvOrdersFile.name);
      resetFilters();
      setCsvModalOpen(false);
      showNotice(`${parsed.orders.length} pesanan dimuat dari file CSV.`);
    } catch (err) {
      setCsvError(err.message || "File CSV tidak dapat dibaca.");
    }
  };

  const exitCsvMode = () => {
    setCsvParsed(null);
    setCsvLabel("");
    setCsvOrdersFile(null);
    setCsvItemsFile(null);
    resetFilters();
  };

  const subtitle = isCsvMode
    ? `Sumber: file CSV (${csvLabel})`
    : report?.generatedAt
      ? `Data aplikasi · diperbarui ${formatTanggalJam(report.generatedAt)}`
      : "Data aplikasi";

  return (
    <div style={{ minHeight: "100%", backgroundColor: CREAM }}>
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/orders")}
              aria-label="Kembali ke daftar pesanan"
              className="print:hidden rounded p-1 hover:bg-gray-100"
            >
              <ArrowLeft size={28} strokeWidth={1.8} />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold">Analitik Pesanan</h1>
              <p className="truncate text-[11px] text-gray-500">{subtitle}</p>
            </div>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2">
            {isCsvMode ? (
              <button
                type="button"
                onClick={exitCsvMode}
                className="px-2 text-sm font-semibold text-abata-ink hover:underline"
              >
                Kembali ke data aplikasi
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fetchReport(filters, true)}
                disabled={refreshing || loading}
                className="px-2 text-sm font-semibold text-abata-ink hover:underline disabled:opacity-40"
              >
                {refreshing ? "Memuat..." : "Muat ulang"}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setCsvError("");
                setCsvModalOpen(true);
              }}
              className="rounded-full border border-gray-400 px-4 py-2 text-sm font-semibold hover:bg-gray-50"
            >
              Impor CSV
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                disabled={exporting || !report}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-1.5 rounded-full bg-abata-orange px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {exporting ? "Menyiapkan..." : "Unduh"}
                <ChevronDown size={16} strokeWidth={2.2} />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div
                    role="menu"
                    className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl bg-white py-1 text-sm shadow-[0_4px_16px_rgba(0,0,0,0.15)]"
                  >
                    {!isCsvMode && (
                      <>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleExportCsv("orders")}
                          className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                        >
                          Data pesanan (CSV)
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleExportCsv("items")}
                          className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                        >
                          Detail item (CSV)
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handlePrint}
                      className="block w-full px-4 py-2 text-left hover:bg-gray-50"
                    >
                      Cetak laporan
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-5 pb-10 pt-5">
        {isCsvMode && report?.isSynthetic && (
          <p className="rounded-xl bg-white px-4 py-3 text-xs text-gray-600 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
            <span className="font-semibold text-abata-brown">Data sintetis.</span> File ini ditandai{" "}
            <code>data_origin = synthetic</code>, sehingga angka di bawah bukan transaksi asli Abata.
          </p>
        )}

        {notice && (
          <p role="status" className="print:hidden rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
            {notice}
          </p>
        )}
        {exportError && (
          <p role="alert" className="print:hidden rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">
            {exportError}
          </p>
        )}

        <AnalyticsFilterBar
          filters={filters}
          activePreset={activePreset}
          onChange={handleFilterChange}
          onPreset={handlePreset}
          onReset={resetFilters}
        />

        {!isCsvMode && loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : !isCsvMode && error ? (
          <div className="py-12 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => fetchReport(filters)}
              className="mt-4 rounded-full bg-abata-orange px-5 py-2 text-sm font-semibold text-white"
            >
              Coba lagi
            </button>
          </div>
        ) : (
          report && (
            <>
              {!isCsvMode && report.summary.pendingVerificationOrders > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-5 py-3 text-sm shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
                  <span>
                    {report.summary.pendingVerificationOrders} pesanan menunggu verifikasi pembayaran.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/orders")}
                    className="print:hidden text-sm font-semibold text-abata-orange hover:underline"
                  >
                    Buka daftar pesanan
                  </button>
                </div>
              )}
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
              <TopProductsPanel topProducts={report.topProducts} byCategory={report.byCategory} />
              <PeriodSummary report={report} />
              <RecentOrdersPreview orders={report.recentOrders} />
            </>
          )
        )}
      </div>

      {csvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="csv-import-title"
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-5"
          onClick={() => setCsvModalOpen(false)}
        >
          <form
            onSubmit={handleApplyCsv}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-5"
          >
            <h2 id="csv-import-title" className="text-base font-semibold">
              Impor file CSV
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Tampilkan analitik dari file <code>orders_clean.csv</code>. Database tidak berubah.
            </p>

            <label className="mt-4 block">
              <span className="text-xs font-medium text-gray-600">File pesanan (wajib)</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setCsvOrdersFile(e.target.files?.[0] || null)}
                className={fileInputClass}
              />
            </label>

            <label className="mt-3 block">
              <span className="text-xs font-medium text-gray-600">
                File detail item (opsional, untuk menu & add-on)
              </span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(e) => setCsvItemsFile(e.target.files?.[0] || null)}
                className={fileInputClass}
              />
            </label>

            {csvError && <p className="mt-3 text-sm text-red-600">{csvError}</p>}

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="flex-1 rounded-full border border-gray-400 py-2 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 rounded-full bg-abata-orange py-2 text-sm font-semibold text-white"
              >
                Tampilkan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
