import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import Spinner from "@/components/ui/Spinner.jsx";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs.jsx";
import { analyzeReviewSentiment, getAiHistory } from "@/services/aiAdminApi";
import { formatTanggalJam } from "@/utils/format.js";

const STATUS_LABEL_AI = {
  answered: "Dijawab AI",
  refused: "Ditolak sopan",
  escalated: "Keluhan (eskalasi)",
  fallback: "Perlu admin",
};

const STATUS_TONE_AI = {
  answered: "bg-stone-100 text-stone-700",
  refused: "bg-white text-stone-500 ring-1 ring-inset ring-stone-200",
  escalated: "bg-abata-cream text-abata-brown",
  fallback: "bg-abata-orange/10 text-[#A8501A]",
};

export default function AiQueuePage() {
  const [filter, setFilter] = useState("queue"); // "queue" | "all"
  const [items, setItems] = useState([]);
  const [reachable, setReachable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reviewText, setReviewText] = useState("");
  const [checking, setChecking] = useState(false);
  const [sentiment, setSentiment] = useState(null);
  const [sentimentError, setSentimentError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getAiHistory({ forwardToOwner: filter === "queue", limit: 50 });
      setReachable(data.reachable !== false);
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) {
      setError(err.message || "Gagal memuat riwayat layanan AI.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    const text = reviewText.trim();
    if (!text || checking) return;
    setChecking(true);
    setSentimentError("");
    try {
      setSentiment(await analyzeReviewSentiment(text));
    } catch (err) {
      setSentiment(null);
      setSentimentError(err.message || "Gagal menganalisis sentimen.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-full bg-abata-cream/40">
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.08)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <h1 className="text-lg font-semibold text-abata-ink">Antrean &amp; Riwayat AI</h1>
            <p className="text-xs text-stone-500">
              Keluhan dan pertanyaan pelanggan yang perlu ditindaklanjuti pemilik
            </p>
          </div>
          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-abata-ink hover:bg-stone-50 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Muat ulang
          </button>
        </div>
      </header>

      <div className="space-y-6 px-6 pb-10 pt-5">
        {/* Uji Sentimen Ulasan (Model Tambahan Gen AI) */}
        <section className="rounded-xl bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-abata-ink">Cek Sentimen Ulasan Pelanggan</h2>
              <p className="mt-0.5 text-xs text-stone-500">
                Model tambahan klasifikasi biner (positif / negatif) dari layanan AI
              </p>
            </div>
            <span className="rounded-full bg-abata-cream px-2.5 py-0.5 text-[11px] font-medium text-abata-brown">
              Data latih sintetis · demonstrasi
            </span>
          </div>

          <form onSubmit={handleAnalyze} className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              maxLength={500}
              placeholder="Contoh: Ayamnya enak banget dan pengirimannya cepat"
              aria-label="Teks ulasan pelanggan"
              className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm text-abata-ink outline-none focus:border-abata-orange"
            />
            <button
              type="submit"
              disabled={checking || !reviewText.trim()}
              className="rounded-lg bg-abata-orange px-4 py-2 text-sm font-semibold text-white hover:bg-abata-orange-dark disabled:opacity-50"
            >
              {checking ? "Menganalisis..." : "Analisis"}
            </button>
          </form>

          {sentimentError && (
            <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
              {sentimentError}
            </p>
          )}

          {sentiment && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 text-sm">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-medium text-stone-500">Hasil:</span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                    sentiment.label === "positif"
                      ? "bg-abata-orange/15 text-[#A8501A]"
                      : "bg-abata-cream text-abata-brown"
                  }`}
                >
                  {sentiment.label}
                </span>
              </div>
              <span className="text-xs text-stone-600">
                Keyakinan: <strong>{Math.round(sentiment.confidence * 100)}%</strong>
              </span>
            </div>
          )}
        </section>

        {/* Riwayat & Antrean AI */}
        <section className="rounded-xl bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="justify-start gap-6 border-b border-stone-200">
              <TabsTrigger value="queue">Perlu tindak lanjut</TabsTrigger>
              <TabsTrigger value="all">Semua riwayat</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="mt-4">
            {loading ? (
              <div className="flex justify-center py-10">
                <Spinner />
              </div>
            ) : error ? (
              <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            ) : !reachable ? (
              <p className="rounded-lg border border-stone-200 bg-stone-50 px-4 py-6 text-center text-sm text-stone-600">
                Layanan AI belum dapat dihubungi saat ini. Alur pemesanan tetap berjalan normal.
              </p>
            ) : items.length === 0 ? (
              <p className="py-10 text-center text-sm text-stone-500">
                {filter === "queue"
                  ? "Belum ada keluhan atau pertanyaan yang perlu ditindaklanjuti."
                  : "Belum ada riwayat interaksi chat AI."}
              </p>
            ) : (
              <ul className="divide-y divide-stone-200">
                {items.map((item) => (
                  <li key={item.id} className="py-4 first:pt-1 last:pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_TONE_AI[item.status] || "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {STATUS_LABEL_AI[item.status] || item.status}
                        </span>
                        <span className="text-[11px] text-stone-500">
                          Intent: <strong>{item.intent}</strong> ({Math.round((item.intent_confidence || 0) * 100)}%)
                        </span>
                        {item.fallback_reason && (
                          <span className="text-[11px] text-stone-400">
                            · {item.fallback_reason}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-stone-500">
                        {formatTanggalJam(item.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-abata-ink">
                      {item.question}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {item.answer}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
