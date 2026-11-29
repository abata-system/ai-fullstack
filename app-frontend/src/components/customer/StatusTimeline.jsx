import { Circle, CircleCheck, CircleDot } from 'lucide-react';
import { formatTanggalJam } from '../../utils/format';

const FLOW = ['menunggu_pembayaran', 'dibayar', 'diproses', 'siap_kirim', 'selesai'];

const StatusTimeline = ({ order }) => {
    const current = FLOW.indexOf(order.status);
    const steps = [
        ['Pesanan diterima', order.history?.diterima],
        ['Pembayaran berhasil', order.history?.dibayar],
        ['Sedang diproses', order.history?.diproses],
        [order.pickupMethod === 'ojek_online' ? 'Siap diantar' : 'Siap diambil', order.history?.siap_kirim],
        ['Selesai', order.history?.selesai],
    ];

    return (
        <ol className="rounded-xl bg-white p-4 md:p-6">
            {steps.map(([label, time], index) => {
                // Tahap 0 dan 1 sudah terjadi begitu statusnya tercapai
                const done = index < current || (index === current && (index === 1 || index === 4));
                const active = index === current && !done;
                const Icon = done ? CircleCheck : active ? CircleDot : Circle;
                const color = done ? 'text-green-600' : active ? 'text-[#F97316]' : 'text-gray-400';

                // Saat menunggu pembayaran, pesanan sudah diterima
                const first = index === 0 && current === 0;

                return (
                    <li key={label} className="flex gap-3 pb-4 last:pb-0">
                        <Icon className={`h-6 w-6 shrink-0 ${first ? 'text-green-600' : color}`} />
                        <div>
                            <p className={`md:text-lg ${index > current ? 'text-gray-400' : 'font-semibold'}`}>
                                {label}
                            </p>
                            {time && index <= current && (
                                <p className="text-sm text-gray-500">{formatTanggalJam(time)}</p>
                            )}
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};

export default StatusTimeline;