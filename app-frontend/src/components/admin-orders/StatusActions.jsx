import { useState } from "react";
import { Check, UserRound } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge.jsx";
import { confirmPayment, updateOrderStatus } from "@/services/adminApi";
import {
  ORDER_SOURCE,
  NEXT_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  UPDATE_STEPS,
} from "@/utils/constants.js";
import { formatRupiah, formatTanggalJam } from "@/utils/format.js";

const ORANGE = "#F47B20";
const RED = "#DC2626";
const GRAY = "#C9C9C9";
const GRAY_TEXT = "#BDBDBD";
const PEACH = "#FFD9B8";
const FONT = '"Poppins", system-ui, sans-serif';

const CIRCLE = 28;
const LINE_HEIGHT = 40;

const rupiah = (value) => formatRupiah(value).replace(/\s/g, "");

const buttonStyle = (loading) => ({
  width: "100%",
  height: "48px",
  border: "none",
  borderRadius: "12px",
  backgroundColor: ORANGE,
  color: "#FFFFFF",
  fontFamily: FONT,
  fontSize: "14px",
  fontWeight: 600,
  cursor: loading ? "not-allowed" : "pointer",
  opacity: loading ? 0.7 : 1,
  boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
});

const cancelButtonStyle = (loading) => ({
  width: "100%",
  height: "48px",
  borderRadius: "12px",
  border: `1.5px solid ${RED}`,
  backgroundColor: "#FFFFFF",
  color: RED,
  fontFamily: FONT,
  fontSize: "14px",
  fontWeight: 600,
  cursor: loading ? "not-allowed" : "pointer",
  opacity: loading ? 0.7 : 1,
});

const cardStyle = {
  width: "100%",
  boxSizing: "border-box",
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
};

function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
      {message}
    </p>
  );
}

// Tahapan status
function StatusStepper({ currentStatus, selectedStatus, onSelect, disabled }) {
  const currentIndex = UPDATE_STEPS.findIndex((s) => s.key === currentStatus);
  const selectedIndex = UPDATE_STEPS.findIndex((s) => s.key === selectedStatus);

  return (
    <ol style={{ listStyle: "none", margin: 0, padding: 0, width: "100%" }}>
      {UPDATE_STEPS.map((step, index) => {
        const done =
          index < selectedIndex || (index === selectedIndex && index === currentIndex);
        const target = index === selectedIndex && index !== currentIndex;
        const reached = index <= selectedIndex;
        const isLast = index === UPDATE_STEPS.length - 1;
        const locked = disabled || index < currentIndex;

        return (
          <li
            key={step.key}
            role="button"
            tabIndex={locked ? -1 : 0}
            aria-pressed={index === selectedIndex}
            aria-disabled={locked}
            onClick={() => !locked && onSelect(step.key)}
            onKeyDown={(e) => {
              if (!locked && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect(step.key);
              }
            }}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "16px",
              width: "100%",
              cursor: locked ? "default" : "pointer",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: `${CIRCLE}px`,
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: `${CIRCLE}px`,
                  height: `${CIRCLE}px`,
                  boxSizing: "border-box",
                  borderRadius: "9999px",
                  border: `3px solid ${done || target ? ORANGE : GRAY}`,
                  backgroundColor: done ? ORANGE : "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#FFFFFF",
                }}
              >
                {done && <Check size={16} strokeWidth={3} />}
              </div>

              {!isLast && (
                <div
                  style={{
                    width: "3px",
                    height: `${LINE_HEIGHT}px`,
                    backgroundColor: index < selectedIndex ? ORANGE : GRAY,
                  }}
                />
              )}
            </div>

            <span
              style={{
                flex: 1,
                lineHeight: `${CIRCLE}px`,
                fontFamily: FONT,
                fontSize: "16px",
                fontWeight: 600,
                color: reached ? "#111111" : GRAY_TEXT,
              }}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

// Tampilan "Update Status Pesanan"
export function StatusUpdateForm({ order, onSaved }) {
  const [selected, setSelected] = useState(
    NEXT_STATUS[order.status] ?? order.status
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sudahDibayar = order.paymentStatus === PAYMENT_STATUS.DIBAYAR;
  const berubah = selected !== order.status;

  const handleSave = async () => {
    try {
      setLoading(true);
      setError("");
      onSaved(await updateOrderStatus(order.id, selected));
    } catch (err) {
      setError(err.message || "Gagal memperbarui status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          ...cardStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 20px",
        }}
      >
        <div>
          <div style={{ fontFamily: FONT, fontSize: "18px", fontWeight: 700, color: ORANGE }}>
            {order.code}
          </div>
          <div style={{ marginTop: "2px", fontFamily: FONT, fontSize: "12px", color: "#111111" }}>
            {formatTanggalJam(order.createdAt)}
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Kartu tahapan status */}
      <div style={{ ...cardStyle, marginTop: "16px", padding: "24px 20px 8px" }}>
        <StatusStepper
          currentStatus={order.status}
          selectedStatus={selected}
          onSelect={setSelected}
          disabled={loading}
        />
        <p
          style={{
            margin: "4px 0 16px",
            fontFamily: FONT,
            fontSize: "11px",
            color: "#8A8A8A",
          }}
        >
          Ketuk salah satu tahap untuk memilih status.
        </p>
      </div>

      <div style={{ marginTop: "24px" }}>
        <ErrorMessage message={error} />
        <button
          type="button"
          onClick={handleSave}
          disabled={loading || !sudahDibayar || !berubah}
          style={buttonStyle(loading || !sudahDibayar || !berubah)}
        >
          {loading ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}

export function PaymentConfirmForm({ order, onSaved }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total =
    order?.total ??
    order?.items?.reduce((sum, item) => sum + item.price * item.qty, 0) ??
    0;
  const sudahDibayar = order.paymentStatus === PAYMENT_STATUS.DIBAYAR;

  const handleMarkPaid = async () => {
    try {
      setLoading(true);
      setError("");
      const updated = await confirmPayment(order.id);
      onSaved(updated);
    } catch (err) {
      setError(err.message || "Gagal mengonfirmasi pembayaran.");
      setLoading(false);
    }
  };

  const sectionTitle = {
    margin: 0,
    fontFamily: FONT,
    fontSize: "16px",
    fontWeight: 600,
    color: "#111111",
  };

  return (
    <div style={{ fontFamily: FONT }}>
      {/* Informasi pelanggan */}
      <h2 style={{ ...sectionTitle, marginBottom: "12px" }}>Informasi pelanggan</h2>
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          borderRadius: "12px",
          backgroundColor: "#FFFFFF",
          border: "1.5px solid #111111",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "12px 16px",
            borderRight: "1.5px solid #111111",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "36px",
              height: "36px",
              borderRadius: "9999px",
              backgroundColor: "#111111",
              color: "#FFFFFF",
            }}
          >
            <UserRound size={20} />
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "12px 16px",
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600 }}>
            {order.customer?.name ?? "-"}
          </span>
          <span style={{ marginTop: "2px", fontSize: "10px", color: "#1F2937" }}>
            {order.customer?.phone ?? "-"}
          </span>
        </div>
      </div>

      {/* Kode + total */}
      <div style={{ marginTop: "28px", textAlign: "center" }}>
        <div style={{ fontSize: "32px", fontWeight: 700, color: ORANGE }}>
          {order.code}
        </div>
        <div style={{ fontSize: "10px", color: "#111111" }}>
          {formatTanggalJam(order.createdAt)}
        </div>

        <div style={{ marginTop: "20px", fontSize: "18px", fontWeight: 600 }}>
          Total Pesanan:
        </div>
        <div
          style={{
            fontSize: "36px",
            fontWeight: 700,
            lineHeight: 1.2,
            color: ORANGE,
          }}
        >
          {rupiah(total)}
        </div>
      </div>

      {/* Daftar pesanan */}
      <h2 style={{ ...sectionTitle, margin: "28px 0 12px" }}>Pesanan</h2>
      <div
        style={{
          padding: "16px",
          borderRadius: "12px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #9CA3AF",
        }}
      >
        <ul
          style={{
            margin: 0,
            padding: 0,
            listStyle: "none",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          {order.items.map((item) => (
            <li
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "12px",
                fontSize: "13px",
              }}
            >
              <span>
                {item.name} x{item.qty}
              </span>
              <span style={{ flexShrink: 0 }}>{rupiah(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Aksi */}
      <div
        style={{
          marginTop: "28px",
          padding: "28px 16px 16px",
          borderRadius: "16px",
          backgroundColor: PEACH,
          textAlign: "center",
        }}
      >
        <p style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: ORANGE }}>
          {sudahDibayar ? "Pembayaran sudah dikonfirmasi" : "Pembayaran sudah diterima?"}
        </p>

        <div style={{ marginTop: "24px" }}>
          <ErrorMessage message={error} />
          <button
            type="button"
            onClick={handleMarkPaid}
            disabled={loading || sudahDibayar}
            style={{
              ...buttonStyle(loading || sudahDibayar),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <Check size={20} />
            {loading ? "Menyimpan..." : "Tandai Sudah Dibayar"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({ title, description, onConfirm, onCancel }) {
  const modalButtonStyle = {
    flex: 1,
    height: "44px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: ORANGE,
    color: "#FFFFFF",
    fontFamily: FONT,
    fontSize: "18px",
    fontWeight: 600,
    cursor: "pointer",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.6)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "340px",
          boxSizing: "border-box",
          padding: "28px 24px",
          borderRadius: "20px",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
          fontFamily: FONT,
        }}
      >
        <h2
          id="confirm-title"
          style={{
            margin: 0,
            textAlign: "center",
            fontSize: "20px",
            fontWeight: 600,
            color: "#000000",
          }}
        >
          {title}
        </h2>

        {description && (
          <p
            style={{
              margin: "10px 0 0",
              textAlign: "center",
              fontSize: "13px",
              color: "#4B5563",
            }}
          >
            {description}
          </p>
        )}

        <div style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
          <button type="button" onClick={onConfirm} style={modalButtonStyle}>
            Ya
          </button>
          <button type="button" onClick={onCancel} style={modalButtonStyle}>
            Tidak
          </button>
        </div>
      </div>
    </div>
  );
}

// Tombol aksi di halaman detail
export default function StatusActions({
  order,
  onUpdated,
  onOpenUpdate,
  onOpenPayment,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const dibatalkan = order.status === ORDER_STATUS.DIBATALKAN;
  const selesai = order.status === ORDER_STATUS.SELESAI;
  const belumDibayar = order.paymentStatus === PAYMENT_STATUS.BELUM_DIBAYAR;

  // Pesanan offline (walk-in): tidak perlu pelacakan status
  const isOffline = order.source === ORDER_SOURCE.OFFLINE;
  const tampilkanTombolUtama = !isOffline || belumDibayar;
  const tampilkanBatalkan = !selesai || isOffline;

  // Pesanan dibatalkan bersifat final: tidak ada aksi lagi
  if (dibatalkan) return null;

  const handleConfirmCancel = async () => {
    setShowCancelConfirm(false);

    try {
      setLoading(true);
      setError("");
      onUpdated(await updateOrderStatus(order.id, ORDER_STATUS.DIBATALKAN));
    } catch (err) {
      setError(err.message || "Gagal membatalkan pesanan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <ErrorMessage message={error} />

       {/* Tombol utama: online selalu tampil (Update Status / Konfirmasi Pembayaran).
          Offline hanya tampil jika pembayaran belum dikonfirmasi, karena tidak ada update status. */}
      {tampilkanTombolUtama && (
        <button
          type="button"
          onClick={belumDibayar ? onOpenPayment : onOpenUpdate}
          disabled={loading}
          style={buttonStyle(loading)}
        >
          {loading ? "Memproses..." : belumDibayar ? "Konfirmasi Pembayaran" : "Update Status"}
        </button>
      )}

      {/* Online yang sudah selesai tidak bisa dibatalkan; offline tetap bisa */}
      {tampilkanBatalkan && (
        <button
          type="button"
          onClick={() => setShowCancelConfirm(true)}
          disabled={loading}
          style={{
            ...cancelButtonStyle(loading),
            marginTop: tampilkanTombolUtama ? "12px" : 0,
          }}
        >
          Batalkan Pesanan
        </button>
      )}

      {showCancelConfirm && (
        <ConfirmModal
          title="Batalkan pesanan ini?"
          description="Pesanan yang dibatalkan tidak bisa dikembalikan."
          onConfirm={handleConfirmCancel}
          onCancel={() => setShowCancelConfirm(false)}
        />
      )}
    </div>
  );
}