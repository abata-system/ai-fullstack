import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import OrderTable from "@/components/admin-orders/OrderTable.jsx";
import Spinner from "@/components/ui/Spinner.jsx";
import { getOrders, deleteOrders } from "@/services/adminApi";
import { ORDER_SOURCE, ORDER_TABS, DELETABLE_STATUSES } from "@/utils/constants.js";

const POLLING_MS = 15000;

export default function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("semua");
  const [keyword, setKeyword] = useState("");

  // Fitur hapus pesanan selesai / dibatalkan
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await getOrders());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    const timer = setInterval(loadOrders, POLLING_MS);
    return () => clearInterval(timer);
  }, [loadOrders]);

  // Jumlah pesanan di setiap tab
  const counts = useMemo(
    () => ({
      semua: orders.length,
      online: orders.filter((o) => o.source === ORDER_SOURCE.ONLINE).length,
      offline: orders.filter((o) => o.source === ORDER_SOURCE.OFFLINE).length,
    }),
    [orders]
  );

  const hasDeletable = orders.some((o) => DELETABLE_STATUSES.includes(o.status));

  // Filter berdasarkan tab dan kata kunci pencarian.
  // Saat mode pilih aktif, hanya pesanan selesai/dibatalkan yang ditampilkan.
  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (tab === "semua" || o.source === tab) &&
        (q === "" || o.code.toLowerCase().includes(q)) &&
        (!selectMode || DELETABLE_STATUSES.includes(o.status))
    );
  }, [orders, tab, keyword, selectMode]);

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds([]);
  };

  const toggleSelect = (id) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleSelect = (order) => {
    if (selectMode) {
      if (DELETABLE_STATUSES.includes(order.status)) toggleSelect(order.id);
    } else {
      navigate(`/admin/orders/${order.id}`);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setDeleteError("");
      const { deletedCount } = await deleteOrders(selectedIds);
      setConfirmOpen(false);
      exitSelectMode();
      await loadOrders();
      setNotice(`${deletedCount} pesanan berhasil dihapus.`);
      setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setDeleteError(err.message || "Gagal menghapus pesanan.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setTab("semua");
                setKeyword("");
                exitSelectMode();
                loadOrders();
              }}
              aria-label="Kembali ke tampilan awal"
              className="rounded p-1 hover:bg-gray-100"
            >
              <ArrowLeft size={28} strokeWidth={1.8} />
            </button>
            <h1 className="text-lg font-semibold">Daftar Pesanan</h1>
          </div>

          {selectMode ? (
            <button
              type="button"
              onClick={exitSelectMode}
              className="text-sm font-semibold text-abata-ink"
            >
              Batal
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSelectMode(true)}
              disabled={!hasDeletable}
              className="text-sm font-semibold text-red-600 disabled:opacity-40"
            >
              Hapus
            </button>
          )}
        </div>
      </header>

      <section className="mx-auto w-full max-w-3xl px-5 pb-8 pt-5">
        <div role="tablist" className="flex justify-between gap-2 px-1">
          {ORDER_TABS.map(({ key, label }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(key)}
                className={`border-b-2 pb-1 text-xs font-semibold ${
                  active
                    ? "border-abata-orange text-abata-orange"
                    : "border-transparent text-abata-ink"
                }`}
              >
                {label} ({counts[key]})
              </button>
            );
          })}
        </div>

        <label className="mt-4 flex items-center gap-3 rounded-full border border-gray-700 px-4 py-2 focus-within:border-abata-orange">
          <Search size={22} strokeWidth={1.8} className="shrink-0 text-gray-600" />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari kode pesanan..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
          />
        </label>

        {notice && (
          <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
            {notice}
          </p>
        )}
        {selectMode && (
          <p className="mt-4 text-center text-xs text-gray-500">
            Pilih pesanan selesai atau dibatalkan yang ingin dihapus
          </p>
        )}

        <div className="mt-5">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : error ? (
            <p className="py-12 text-center text-sm text-red-600">{error}</p>
          ) : (
            <OrderTable
              orders={filtered}
              onSelect={handleSelect}
              selectMode={selectMode}
              selectedIds={selectedIds}
            />
          )}
        </div>
      </section>

      {/* Bar aksi saat mode pilih */}
      {selectMode && (
        <div className="sticky bottom-0 mt-auto bg-white shadow-[0_-2px_6px_rgba(0,0,0,0.12)]">
          <div className="mx-auto max-w-3xl p-4">
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => setConfirmOpen(true)}
              className="w-full rounded-full bg-red-600 py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              Hapus ({selectedIds.length})
            </button>
          </div>
        </div>
      )}

      {/* Konfirmasi hapus */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-5"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h2 className="text-base font-semibold">Hapus pesanan?</h2>
            <p className="mt-2 text-sm text-gray-600">
              {selectedIds.length} pesanan akan dihapus dari daftar.
            </p>
            {deleteError && (
              <p className="mt-2 text-sm text-red-600">{deleteError}</p>
            )}
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setDeleteError("");
                }}
                disabled={deleting}
                className="flex-1 rounded-full border border-gray-400 py-2 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-full bg-red-600 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {deleting ? "Menghapus..." : "Ya, hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}