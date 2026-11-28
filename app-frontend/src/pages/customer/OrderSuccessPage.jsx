import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Info, RefreshCw } from 'lucide-react';
import CopyButton from '../../components/customer/CopyButton';
import { getOrder } from '../../services/customerApi';
import { formatRupiah } from '../../utils/format';

const OrderSuccessPage = () => {
    const { id } = useParams();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        getOrder(id).then(setOrder).catch((err) => setError(err.message));
    }, [id]);

    const checkStatus = async () => {
        try {
            const latest = await getOrder(id);
            setOrder(latest);
            setMessage('Pembayaran belum dikonfirmasi admin.');
        } catch (err) {
            setMessage(err.message);
        }
    };

    if (error) return <p className="p-6 text-center">{error}</p>;
    if (!order) return <p className="p-6 text-center">Memuat...</p>;

    //sudah dikonfirmasi
    if (order.status !== 'menunggu_pembayaran') {
        return (
            <main className="min-h-screen bg-[#FFF0DF] px-4 py-10">
                <div className="mx-auto w-full max-w-md text-center">
                    <BadgeCheck className="mx-auto h-36 w-36 text-white" fill="#F29A3A" />
                    <h1 className="mt-4 text-2xl font-bold">Pesanan Berhasil</h1>
                    <p>Terima kasih telah memesan di<br />Abata Saudi Fried Chicken Surabaya</p>

                    <div className="mt-5 rounded-xl bg-[#FBCFA8] p-4">
                        <p className="font-bold">Kode Pesanan:</p>
                        <p className="text-4xl font-bold text-[#F36F21]">{order.orderCode}</p>
                        <CopyButton text={order.orderCode} />
                    </div>

                    <h2 className="mt-6 text-left font-bold">Detail Singkat:</h2>
                    <div className="mt-3 flex justify-between">
                        <span>Total Pembayaran:</span>
                        <span>{formatRupiah(order.total)}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                        <span>Metode:</span>
                        <span>QRIS</span>
                    </div>

                    <Link to="/track" className="mt-8 block rounded-xl bg-[#F97316] py-3 font-bold text-white">
                        Cek Status Pesanan
                    </Link>
                    <Link to="/" className="mt-3 block rounded-xl border-2 border-[#F97316] py-3 font-bold text-[#F97316]">
                        Kembali ke Menu
                    </Link>
                </div>
            </main>
        );
    }

    if (order.status === 'dibatalkan') {
        return (
            <main className="p-6 text-center">
                <p className="font-bold">Pesanan dibatalkan.</p>
                <Link to="/" className="underline">Kembali ke Menu</Link>
            </main>
        );
    }

    //menunggu pembayaran
    return (
        <main className="min-h-screen bg-[#FFF0DF]">
            <header className="flex items-center gap-3 bg-white px-4 py-3 shadow-sm">
                <Link to="/" aria-label="Kembali ke menu">
                    <ArrowLeft size={26} />
                </Link>
                <h1 className="text-lg font-bold">Pembayaran</h1>
            </header>

            <div className="mx-auto w-full max-w-md space-y-4 px-4 py-6 text-center">
                <p>Silakan lakukan pembayaran sebesar:</p>
                <p className="text-3xl font-bold text-[#F36F21]">{formatRupiah(order.total)}</p>
                <img src="/images/bayar/pembayaran.png" alt="QRIS toko" className="mx-auto w-64 rounded-xl bg-white p-3" />
                <p>Scan QRIS, lalu ketik nominal sesuai total di atas.</p>
                <p className="rounded-xl bg-[#FBCFA8] p-4">
                    Setelah membayar, tunggu admin mengonfirmasi pembayaranmu.
                </p>
                <button onClick={checkStatus} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 text-white">
                    <RefreshCw size={22} />
                    <span className="text-lg font-bold">Cek status pembayaran</span>
                </button>
                {message && (
                    <div role="status" className="flex items-center gap-3 rounded-xl border-2 border-yellow-500 bg-yellow-100 p-4 text-left text-yellow-900">
                        <Info className="h-6 w-6 shrink-0" />
                        <p className="font-semibold">{message}</p>
                    </div>
                )}
            </div>
        </main>
    );
};

export default OrderSuccessPage;