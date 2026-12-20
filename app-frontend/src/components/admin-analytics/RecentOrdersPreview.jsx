import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StatusBadge from "@/components/ui/StatusBadge";
import { STATUS_LABEL } from "@/utils/constants";
import { formatTanggalJam } from "@/utils/format";
import { EmptyState, Panel, num, rupiah } from "./ui";

export default function RecentOrdersPreview({ orders }) {
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? orders : orders.slice(0, 10);

  return (
    <Panel
      title="Transaksi terbaru"
      description={`${num(orders.length)} pesanan terakhir sesuai filter`}
      action={
        orders.length > 10 && (
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="print:hidden text-xs font-semibold text-abata-orange hover:underline"
          >
            {showAll ? "Tampilkan lebih sedikit" : "Tampilkan semua"}
          </button>
        )
      }
    >
      {orders.length === 0 ? (
        <EmptyState>Tidak ada pesanan yang cocok.</EmptyState>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-2 pr-3 font-medium">Kode</th>
                <th className="px-3 py-2 font-medium">Waktu</th>
                <th className="px-3 py-2 font-medium">Kanal</th>
                <th className="px-3 py-2 font-medium">Pembayaran</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="py-2 pl-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => {
                    if (!order.isCsvRow) navigate(`/admin/orders/${order.id}`);
                  }}
                  className={order.isCsvRow ? "" : "cursor-pointer hover:bg-gray-50"}
                >
                  <td className="py-3 pr-3">
                    <p className="font-semibold text-abata-ink">{order.code}</p>
                    <p className="text-[11px] text-gray-500">{order.customerName}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-gray-600">
                    {formatTanggalJam(order.createdAt)}
                  </td>
                  <td className="px-3 py-3 text-gray-600">
                    {order.source === "online" ? "Online" : "Offline"}
                  </td>
                  <td className="px-3 py-3 text-gray-600">
                    <p>{STATUS_LABEL[order.paymentStatus] ?? order.paymentStatus}</p>
                    <p className="text-[11px] text-gray-400">{order.paymentMethod}</p>
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="whitespace-nowrap py-3 pl-3 text-right font-semibold text-abata-ink">
                    {rupiah(order.totalAmount)}
                    <p className="text-[11px] font-normal text-gray-500">{num(order.totalItems)} porsi</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
