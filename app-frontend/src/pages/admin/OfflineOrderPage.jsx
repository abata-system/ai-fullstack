import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import OfflineOrderForm from "@/components/admin-orders/OfflineOrderForm.jsx";
import Spinner from "@/components/ui/Spinner.jsx";
import { getMenu } from "@/services/customerApi";
import { createOfflineOrder } from "@/services/adminApi";

const CREAM = "#FFF1E5";

export default function OfflineOrderPage() {
  const navigate = useNavigate();
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const data = await getMenu();
        if (!ignore) setMenus(data);
      } catch (err) {
        if (!ignore) setLoadError(err.message || "Gagal memuat menu.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  const handleSubmit = async (data) => {
    try {
      setSubmitting(true);
      setSubmitError("");
      const order = await createOfflineOrder(data);
      navigate(`/admin/orders/${order.id}`);
    } catch (err) {
      setSubmitError(err.message || "Gagal menyimpan pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100%", backgroundColor: CREAM }}>
      <header className="sticky top-0 z-10 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
          <button
            type="button"
            onClick={() => navigate("/admin/orders")}
            aria-label="Kembali ke daftar pesanan"
            className="rounded p-1 hover:bg-gray-100"
          >
            <ArrowLeft size={28} strokeWidth={1.8} />
          </button>
          <h1 className="text-lg font-semibold">Input Pesanan Offline</h1>
        </div>
      </header>

      <div className="mx-auto max-w-xl px-5 pb-10 pt-5">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : loadError ? (
          <p className="py-16 text-center text-sm text-red-600">{loadError}</p>
        ) : (
          <OfflineOrderForm
            menus={menus}
            submitting={submitting}
            error={submitError}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  );
}