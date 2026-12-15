import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import CopyButton from '../../components/customer/CopyButton';
import StatusTimeline from '../../components/customer/StatusTimeline';
import { getMyOrders, trackOrder } from '../../services/customerApi';

const TITLES = {
    menunggu_pembayaran: 'Menunggu konfirmasi pembayaran',
    dibayar: 'Pembayaran berhasil',
    diproses: 'Sedang diproses',
    siap_kirim: 'Pesanan siap',
    selesai: 'Pesanan selesai',
    dibatalkan: 'Pesanan dibatalkan',
    kedaluwarsa: 'Pesanan kedaluwarsa',
};

const TrackOrderPage = () => {
    const [mine, setMine] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [code, setCode] = useState(''); // kode yang sedang dicari
    const [found, setFound] = useState(null);
    const [input, setInput] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    // Muat data, lalu perbarui otomatis tiap 15 detik
    useEffect(() => {
        const load = async () => {
            try {
                setMine(await getMyOrders());
                if (code) setFound(await trackOrder(code));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        load();
        const timer = setInterval(load, 15000);
        return () => clearInterval(timer);
    }, [code]);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!input.trim()) return setError('Masukkan kode pesanan.');
        try {
            const result = await trackOrder(input);
            setFound(result);
            setCode(result.orderCode);
            setError('');
        } catch (err) {
            setFound(null);
            setCode('');
            setError(err.message);
        }
    };

    const selectMine = (id) => {
        setSelectedId(id);
        setCode('');
        setFound(null);
        setError('');
    };

    const active = mine.filter((o) => !['selesai', 'dibatalkan', 'kedaluwarsa'].includes(o.status));
    const order = code
        ? found
        : mine.find((o) => o.id === selectedId) || active[0] || mine[0];

    return (
        <main className="min-h-screen bg-[#FFF0DF]">
            <header className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-3 shadow-sm">
                <Link to="/" aria-label="Kembali ke menu">
                    <ArrowLeft size={26} />
                </Link>
                <h1 className="text-lg font-bold">Lacak Pesanan</h1>
            </header>

            <div className="mx-auto w-full max-w-md space-y-4 px-4 py-6 md:max-w-2xl">
                <form onSubmit={handleSearch} className="flex gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Masukkan kode pesanan"
                        aria-label="Kode pesanan"
                        className="min-w-0 flex-1 rounded-xl border border-[#F36F21] bg-white px-4 py-3"
                    />
                    <button type="submit" className="rounded-xl bg-[#F97316] px-5 font-bold text-white">
                        Lacak
                    </button>
                </form>

                {error && (
                    <p role="alert" className="rounded-xl border-2 border-yellow-500 bg-yellow-100 p-4 text-yellow-900">
                        {error}
                    </p>
                )}

                {(active.length > 1 || (code && mine.length > 0)) && (
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span>Pesanan saya:</span>
                        {(active.length ? active : mine.slice(0, 1)).map((o) => (
                            <button
                                key={o.id}
                                onClick={() => selectMine(o.id)}
                                className={`rounded-full px-3 py-1 ${order?.id === o.id ? 'bg-[#F97316] text-white' : 'bg-[#FBCFA8]'}`}
                            >
                                {o.orderCode || 'Belum dikonfirmasi'}
                            </button>
                        ))}
                    </div>
                )}

                {loading && <p className="text-center">Memuat...</p>}

                {!loading && order && (
                    <>
                        <div className={`rounded-xl p-5 text-white ${order.status === 'dibatalkan' ? 'bg-red-600' : order.status === 'kedaluwarsa' ? 'bg-gray-500' : 'bg-[#F97316]'}`}>
                            <p className="text-xl font-bold md:text-2xl">{TITLES[order.status]}</p>

                            {order.orderCode && (
                                <div className="mt-3 flex items-center justify-between rounded-lg bg-white px-4 py-2 text-black">
                                    <span className="text-xl font-bold">{order.orderCode}</span>
                                    <CopyButton key={order.orderCode} text={order.orderCode} />
                                </div>
                            )}

                            {order.status === 'menunggu_pembayaran' && (
                                <Link to={`/order/${order.orderCode}`} className="mt-3 block font-semibold underline">
                                    Lihat pembayaran
                                </Link>
                            )}

                            {order.status === 'kedaluwarsa' && (
                                <>
                                    <p className="mt-3 text-sm">
                                        Batas waktu pembayaran terlewat. Silakan buat pesanan baru.
                                    </p>
                                    <Link to="/" className="mt-3 inline-block rounded-lg bg-white px-4 py-2 font-semibold text-gray-700">
                                        Pesan lagi
                                    </Link>
                                </>
                            )}
                        </div>

                        {!['dibatalkan', 'kedaluwarsa'].includes(order.status) && <StatusTimeline order={order} />}
                    </>
                )}

                <p className="rounded-xl border-2 border-yellow-500 bg-yellow-100 p-4 text-center text-sm text-yellow-900 md:text-base">
                    Ingin melacak pesanan lain, misalnya titipan teman? Masukkan kode pesanannya di kolom atas, lalu tekan <strong>Lacak</strong>.
                    Bagikan kode pesananmu hanya kepada orang yang kamu percaya.
                </p>
            </div>
        </main>
    );
};

export default TrackOrderPage;