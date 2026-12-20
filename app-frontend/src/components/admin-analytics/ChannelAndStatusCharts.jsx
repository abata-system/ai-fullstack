import { BarRow, EmptyState, KeyValueList, Panel, num, rupiah } from "./ui";

export default function ChannelAndStatusCharts({
  bySource,
  byStatus,
  byPaymentStatus,
  byPaymentMethod,
  byPickupMethod,
  totalOrders,
}) {
  const online = bySource.find((s) => s.source === "online");
  const offline = bySource.find((s) => s.source === "offline");
  const onlinePct = online?.sharePercent ?? 0;
  const offlinePct = offline?.sharePercent ?? 0;

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Panel title="Kanal pesanan" description="Online (website) dibanding offline (outlet)">
        {totalOrders === 0 ? (
          <EmptyState>Belum ada pesanan.</EmptyState>
        ) : (
          <>
            <div className="mt-5 flex h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full bg-abata-orange" style={{ width: `${onlinePct}%` }} />
              <div className="h-full bg-abata-brown" style={{ width: `${offlinePct}%` }} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              {[
                { key: "online", data: online, swatch: "bg-abata-orange", label: "Online" },
                { key: "offline", data: offline, swatch: "bg-abata-brown", label: "Offline" },
              ].map(({ key, data, swatch, label }) => (
                <div key={key}>
                  <p className="flex items-center gap-2 text-xs text-gray-500">
                    <span className={`h-2 w-2 rounded-full ${swatch}`} />
                    {label}
                  </p>
                  <p className="mt-1 text-lg font-bold text-abata-ink">
                    {num(data?.orderCount)}{" "}
                    <span className="text-xs font-medium text-gray-500">({data?.sharePercent ?? 0}%)</span>
                  </p>
                  <p className="text-xs text-gray-500">{rupiah(data?.grossValue)}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-x-6 border-t border-gray-100 pt-4 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold text-gray-600">Metode pembayaran</h3>
                <KeyValueList
                  items={byPaymentMethod.map((m) => ({
                    key: m.method,
                    label: m.label,
                    value: `${num(m.orderCount)} (${m.sharePercent}%)`,
                  }))}
                />
              </div>
              <div className="mt-3 sm:mt-0">
                <h3 className="text-xs font-semibold text-gray-600">Pengambilan</h3>
                <KeyValueList
                  items={byPickupMethod.map((p) => ({
                    key: p.method,
                    label: p.label,
                    value: `${num(p.orderCount)} (${p.sharePercent}%)`,
                  }))}
                />
              </div>
            </div>
          </>
        )}
      </Panel>

      <Panel title="Status pesanan" description="Pantau pesanan yang masih perlu ditindaklanjuti">
        <div className="mt-5 space-y-3">
          {byStatus.map((s) => (
            <BarRow
              key={s.status}
              label={s.label}
              meta={`${num(s.orderCount)} · ${rupiah(s.grossValue)}`}
              percent={s.sharePercent}
            />
          ))}
        </div>

        <div className="mt-5 border-t border-gray-100 pt-4">
          <h3 className="text-xs font-semibold text-gray-600">Status pembayaran</h3>
          <KeyValueList
            items={byPaymentStatus.map((p) => ({
              key: p.status,
              label: p.label,
              value: `${num(p.orderCount)} · ${rupiah(p.grossValue)}`,
            }))}
          />
        </div>
      </Panel>
    </section>
  );
}
