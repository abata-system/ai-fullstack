import { BarRow, EmptyState, Panel, num, rupiah } from "./ui";

const toPct = (value, max) => (max > 0 ? Math.round((value / max) * 100) : 0);

export default function OrderDistributionAndPeakPanel({
  summary,
  orderValueDistribution = [],
  timeSlots = [],
  addonSummary = { ordersWithAddon: 0, addonAttachRate: 0, totalAddonValue: 0, topAddons: [] },
}) {
  const maxBucket = Math.max(...orderValueDistribution.map((b) => b.orderCount), 0);
  const maxSlot = Math.max(...timeSlots.map((s) => s.orderCount), 0);
  const peakSlot = maxSlot > 0 ? timeSlots.find((s) => s.orderCount === maxSlot) : null;
  const topAddons = addonSummary.topAddons ?? [];
  const maxAddon = Math.max(...topAddons.map((a) => a.quantity), 0);
  const empty = summary.totalOrders === 0;

  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <Panel title="Nilai per pesanan" description="Sebaran nominal belanja">
        <dl className="mt-4 grid grid-cols-3 divide-x divide-gray-100 text-center">
          {[
            ["Terendah", summary.minOrderValue],
            ["Median", summary.medianOrderValue],
            ["Tertinggi", summary.maxOrderValue],
          ].map(([label, value]) => (
            <div key={label} className="px-1">
              <dt className="text-[11px] text-gray-500">{label}</dt>
              <dd className="mt-0.5 text-sm font-semibold text-abata-ink">{rupiah(value)}</dd>
            </div>
          ))}
        </dl>

        {empty ? (
          <EmptyState>Belum ada pesanan.</EmptyState>
        ) : (
          <div className="mt-5 space-y-3">
            {orderValueDistribution.map((b) => (
              <BarRow
                key={b.key}
                label={b.label}
                meta={`${num(b.orderCount)} (${b.sharePercent}%)`}
                percent={toPct(b.orderCount, maxBucket)}
              />
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Waktu ramai"
        description={
          peakSlot ? `Paling ramai: ${peakSlot.label.toLowerCase()}` : "Pola jam pesanan (WIB)"
        }
      >
        {empty ? (
          <EmptyState>Belum ada pesanan.</EmptyState>
        ) : (
          <div className="mt-5 space-y-3">
            {timeSlots.map((s) => (
              <BarRow
                key={s.key}
                label={s.label}
                meta={`${num(s.orderCount)} (${s.sharePercent}%)`}
                percent={toPct(s.orderCount, maxSlot)}
                highlight={peakSlot?.key === s.key}
              />
            ))}
          </div>
        )}
      </Panel>

      <Panel
        title="Add-on & saus"
        description={`${addonSummary.addonAttachRate}% pesanan membeli add-on · ${rupiah(addonSummary.totalAddonValue)}`}
      >
        {topAddons.length === 0 ? (
          <EmptyState>Belum ada pembelian add-on.</EmptyState>
        ) : (
          <div className="mt-5 space-y-3">
            {topAddons.slice(0, 6).map((a) => (
              <BarRow
                key={a.menuId || a.name}
                label={a.name}
                meta={`${num(a.quantity)}x · ${rupiah(a.grossValue)}`}
                percent={toPct(a.quantity, maxAddon)}
              />
            ))}
          </div>
        )}
      </Panel>
    </section>
  );
}
