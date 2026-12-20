import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, ImagePlus, Info, RefreshCw, Upload } from 'lucide-react';
import CopyButton from '../../components/customer/CopyButton';
import { trackOrder, uploadPaymentProof } from '../../services/customerApi';
import { formatRupiah } from '../../utils/format';
import { QRIS_PROVIDERS } from '../../utils/constants';

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const formatCountdown = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const d = String(s % 60).padStart(2, '0');
    return `${m}:${d}`;
};

const OrderSuccessPage = () => {
    const { code } = useParams();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState('');
    const [uploading, setUploading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState({ type: '', text: '' });
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        trackOrder(code).then(setOrder).catch((err) => setError(err.message));
    }, [code]);

    useEffect(() => {
        if (!file) { setPreview(''); return; }
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const remainingMs = order?.expiresAt ? new Date(order.expiresAt).getTime() - now : null;
    const timeUp = remainingMs !== null && remainingMs <= 0;

    useEffect(() => {
        if (!order?.expiresAt) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [order?.expiresAt]);

    useEffect(() => {
        if (!timeUp) return;
        const refresh = () => trackOrder(code).then(setOrder).catch(() => {});
        refresh();
        const timer = setInterval(refresh, 15000);
        return () => clearInterval(timer);
    }, [timeUp, code]);

    const checkStatus = async () => {
        try {
            const latest = await trackOrder(code);
            setOrder(latest);
            setMessage(
                latest.paymentStatus === 'ditolak'
                    ? `Bukti ditolak. ${latest.paymentNote || 'Silakan unggah ulang.'}`
                    : 'Pembayaran belum dikonfirmasi admin.'
            );
        } catch (err) {
            setMessage(err.message);
        }
    };

    const handleFileChange = (e) => {
        const picked = e.target.files?.[0];
        e.target.value = '';
        setUploadMsg({ type: '', text: '' });
        if (!picked) return;
        if (!ALLOWED_TYPES.includes(picked.type)) {
            setUploadMsg({ type: 'error', text: 'Format harus JPG, PNG, atau WEBP.' });
            return;
        }
        if (picked.size > MAX_SIZE) {
            setUploadMsg({ type: 'error', text: 'Ukuran file maksimal 2 MB.' });
            return;
        }
        setFile(picked);
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setUploadMsg({ type: '', text: '' });
        try {
            await uploadPaymentProof(code, file);
            setUploadMsg({ type: 'success', text: 'Bukti pembayaran terkirim. Tunggu admin mengonfirmasi.' });
            setFile(null);
            setOrder(await trackOrder(code));
        } catch (err) {
            setUploadMsg({ type: 'error', text: err.message });
            trackOrder(code).then(setOrder).catch(() => {});
        } finally {
            setUploading(false);
        }
    };

    if (error) return <p className="p-6 text-center">{error}</p>;
    if (!order) return <p className="p-6 text-center">Memuat...</p>;

    const providerLabel = QRIS_PROVIDERS.find((p) => p.value === order.providerQris)?.label || order.providerQris;
    const paymentDetail = order.providerQris === 'MBANK' && order.namaBank
        ? `QRIS (${providerLabel} - ${order.namaBank})`
        : providerLabel
        ? `QRIS (${providerLabel})`
        : 'QRIS';

    if (order.status === 'dibatalkan') {
        return (
            <main className="p-6 text-center">
                <p className="font-bold">Pesanan dibatalkan.</p>
                <Link to="/" className="underline">Kembali ke Menu</Link>
            </main>
        );
    }

    if (order.status === 'kedaluwarsa') {
        return (
            <main className="min-h-screen bg-[#FFF0DF] px-4 py-10">
                <div className="mx-auto w-full max-w-md text-center">
                    <p className="text-2xl font-bold text-gray-600">Pesanan Kedaluwarsa</p>
                    <p className="mt-2">
                        Batas waktu pembayaran terlewat, jadi pesanan <strong>{order.orderCode}</strong> dibatalkan otomatis.
                        Silakan buat pesanan baru.
                    </p>
                    <Link to="/" className="mt-6 block rounded-xl bg-[#F97316] py-3 font-bold text-white">
                        Pesan lagi
                    </Link>
                </div>
            </main>
        );
    }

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
                        <span>{paymentDetail}</span>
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
                
                {remainingMs !== null && (
                    <div className={`rounded-xl p-3 ${timeUp ? 'bg-red-100 text-red-700' : 'bg-white'}`}>
                        {timeUp ? (
                            <p className="font-bold">Waktu pembayaran habis. Memeriksa status pesanan...</p>
                        ) : (
                            <>
                                <p className="text-sm">Selesaikan pembayaran dalam</p>
                                <p className="text-3xl font-bold tabular-nums text-[#F36F21]">
                                    {formatCountdown(remainingMs)}
                                </p>
                            </>
                        )}
                    </div>
                )}

                <img src="/images/bayar/pembayaran.png" alt="QRIS toko" className="mx-auto w-64 rounded-xl bg-white p-3" />
                <p>
                    Scan QRIS menggunakan <strong>{paymentDetail.replace('QRIS ', '').replace(/[()]/g, '')}</strong>, lalu ketik nominal sesuai total di atas.
                </p>
                <p className="rounded-xl bg-[#FBCFA8] p-4">
                    {order.paymentStatus === 'menunggu_verifikasi'
                        ? 'Bukti pembayaran sudah terkirim. Tunggu admin mengonfirmasi pembayaranmu.'
                        : 'Setelah membayar, unggah bukti lalu tunggu admin mengonfirmasi pembayaranmu.'}
                </p>
                <div className="space-y-3 rounded-xl bg-white p-4 text-left">
                    <p className="font-bold">Upload Bukti Pembayaran</p>

                    {preview && (
                        <img src={preview} alt="Preview bukti pembayaran" className="mx-auto max-h-64 rounded-lg border" />
                    )}

                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#F36F21] py-3 font-semibold text-[#F36F21]">
                        <ImagePlus size={22} />
                        {file ? 'Ganti foto' : 'Pilih foto bukti'}
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
                    </label>

                    {file && <p className="truncate text-sm text-gray-600">{file.name}</p>}

                    <button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || uploading || timeUp}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] py-3 font-bold text-white disabled:bg-gray-300"
                    >
                        <Upload size={22} />
                        {uploading ? 'Mengunggah...' : 'Kirim Bukti Pembayaran'}
                    </button>

                    {uploadMsg.text && (
                        <p role="status" className={`text-sm font-semibold ${uploadMsg.type === 'error' ? 'text-red-600' : 'text-green-700'}`}>
                            {uploadMsg.text}
                        </p>
                    )}
                </div>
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