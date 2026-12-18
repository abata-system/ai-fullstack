import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatRupiah, formatTanggalJam } from "@/utils/format";

const rupiah = (n) => formatRupiah(n ?? 0).replace(/\s/g, "");

const PAYMENT_PILL = {
  dibayar: "bg-emerald-100 text-emerald-700",
  menunggu_verifikasi: "bg-amber-100 text-amber-800",
  belum_dibayar: "bg-rose-100 text-rose-700",
  ditolak: "bg-red-100 text-red-700",
};

const PAYMENT_LABEL = {
  dibayar: "Dibayar",
  menunggu_verifikasi: "Verifikasi",
  belum_dibayar: "Belum bayar",
  ditolak: "Ditolak",
};

export default function RecentOrdersPreview({ orders }) {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? orders : orders.slice(0, 10);

  return (
    <section className="rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-[#3D251C]">
            Pratinjau Transaksi ({orders.length} terbaru)
          </h2>
          <p className="mt-0.5 text-xs text-gray-500">
            Klik baris pesanan untuk membuka detail dan memperbarui status
          </p>
        </div>

        {orders.length > 10 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="print:hidden text-xs font-semibold text-[#F47B20] hover:underline"
          >
            {showAll ? "Tampilkan 10 saja" : `Tampilkan semua (${orders.length})`}
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-orange-200 bg-[#FFF8F2] py-10 text-center text-sm text-gray-500">
          Tidak ada pesanan yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-orange-100 bg-[#FFF8F2] text-[11px] font-bold uppercase tracking-wide text-[#6B3416]">
                <th className="rounded-l-lg px-3 py-2.5">Kode</th>
                <th className="px-3 py-2.5">Waktu</th>
                <th className="px-3 py-2.5">Kanal</th>
                <th className="px-3 py-2.5">Pembayaran</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Porsi</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="print:hidden rounded-r-lg px-2 py-2.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => {
                    if (!order.isCsvRow) navigate(`/admin/orders/${order.id}`);
                  }}
                  className={`transition ${
                    order.isCsvRow ? "" : "cursor-pointer hover:bg-[#FFF8F2]"
                  }`}
                >
                  <td className="px-3 py-3 font-bold text-[#3D251C]">
                    <div>{order.code}</div>
                    <div className="text-[11px] font-normal text-gray-500">
                      {order.customerName}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-gray-600">
                    {formatTanggalJam(order.createdAt)}
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        order.source === "online"
                          ? "bg-orange-100 text-[#6B3416]"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {order.source === "online" ? "Online" : "Offline"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        PAYMENT_PILL[order.paymentStatus] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {PAYMENT_LABEL[order.paymentStatus] ?? order.paymentStatus}
                    </span>
                    <div className="mt-0.5 text-[10px] text-gray-500">{order.paymentMethod}</div>
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-semibold text-[#3D251C]">
                    {order.totalItems}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-bold text-[#3D251C]">
                    {rupiah(order.totalAmount)}
                  </td>
                  <td className="print:hidden px-2 py-3 text-right text-gray-400">
                    <ChevronRight size={16} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
