import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Info } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { createOrder } from '../../services/customerApi';
import { formatRupiah } from '../../utils/format';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { checkoutSchema } from '../../schemas/checkoutSchema';
import { QRIS_PROVIDERS } from '../../utils/constants';

const inputClass = 'mt-1 w-full rounded-xl border border-[#F36F21] bg-white px-4 py-3 text-base !font-normal text-black placeholder:!font-normal placeholder:text-gray-400 lg:text-lg';

const CheckoutPage = () => {
    const navigate = useNavigate();
    const { items, totalPrice, clearCart } = useCart();
    const [error, setError] = useState('');
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: { customerName: '', phone: '', pickupMethod: 'ambil_sendiri', address: '', note: '', providerQris: '', namaBank: '' },
    });

    const isOjek = watch('pickupMethod') === 'ojek_online';
    const isMBank = watch('providerQris') === 'MBANK';

     const onSubmit = async (values) => {
        setError('');
        try {
            const order = await createOrder({
                ...values,
                address: values.pickupMethod === 'ojek_online' ? values.address : '',
                namaBank: values.providerQris === 'MBANK' ? values.namaBank : '',
                items: items.map((i) => ({ menuId: i.id, qty: i.qty })),
            });
            clearCart();
            navigate(`/order/${order.orderCode}`, { replace: true });
        } catch (err) {
            setError(err.message || 'Pesanan gagal dikirim. Silakan coba lagi.');
        }
    };

    if (items.length === 0) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#FFF0DF]">
                <p>Keranjang masih kosong.</p>
                <Link to="/" className="font-bold text-[#F36F21]">Pilih menu</Link>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#FFF0DF]">
            <header className="sticky top-0 z-10 flex items-center gap-3 bg-white px-4 py-3 shadow-sm">
                <button type="button" onClick={() => navigate('/cart')} aria-label="Kembali">
                    <ArrowLeft size={26} />
                </button>
                <h1 className="text-lg font-bold">Data Pemesanan</h1>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="mx-auto w-full max-w-md space-y-5 px-4 py-6 md:max-w-2xl lg:max-w-3xl">
                <fieldset className="space-y-3">
                    <legend className="mb-3 text-lg font-bold lg:text-2xl">Metode Pengambilan</legend>
                    {[
                        ['ambil_sendiri', 'Ambil Sendiri', 'Datang ke lokasi'],
                        ['ojek_online', 'Ojek Online', 'Tambahkan alamat pengiriman'],
                    ].map(([value, title, desc]) => (
                        <label key={value} className="flex items-center gap-4">
                            <input
                                type="radio"
                                value={value}
                                {...register('pickupMethod')}
                                className="h-5 w-5 accent-[#F97316]"
                            />
                            <span>
                                <span className="block font-semibold lg:text-xl">{title}</span>
                                <span className="block text-sm text-gray-500 lg:text-base">{desc}</span>
                            </span>
                        </label>
                    ))}
                </fieldset>

                <label className="block font-semibold lg:text-xl">
                    Nama
                    <input {...register('customerName')} placeholder="Contoh: Mariposa" className={inputClass} />
                    {errors.customerName && <span className="block text-sm text-red-600">{errors.customerName.message}</span>}
                </label>

                <label className="block font-semibold lg:text-xl">
                    Nomor Telepon
                    <input type="tel" {...register('phone')} placeholder="Contoh: 081234567890" className={inputClass} />
                    {errors.phone && <span className="block text-sm font-normal text-red-600">{errors.phone.message}</span>}
                </label>

                {isOjek && (
                    <label className="block font-semibold lg:text-xl">
                        Alamat Pengiriman
                        <textarea rows={3} {...register('address')} placeholder="Contoh: Jl. Melati No. 10, Surabaya" className={inputClass} />
                        <span className="block text-sm font-normal text-gray-600">
                            Tulis lengkap: jalan, nomor rumah, RT/RW, kelurahan, dan patokan agar driver tidak mengambil jalan yang salah.
                        </span>
                        {errors.address && <span className="block text-sm font-normal text-red-600">{errors.address.message}</span>}
                    </label>
                )}

                <label className="block font-semibold lg:text-xl">
                    Catatan (opsional)
                    <textarea rows={2} {...register('note')} placeholder="Contoh: Es Teh" className={inputClass} />
                    {errors.note && <span className="block text-sm font-normal text-red-600">{errors.note.message}</span>}
                </label>

                <fieldset className="space-y-3">
                    <legend className="mb-1 text-lg font-bold lg:text-2xl">Bayar Pakai</legend>
                    <p className="text-sm text-gray-600 lg:text-base">
                        Pembayaran lewat QRIS. Pilih aplikasi yang akan kamu pakai untuk scan.
                    </p>
                    {QRIS_PROVIDERS.map(({ value, label }) => (
                        <label key={value} className="flex items-center gap-4">
                            <input
                                type="radio"
                                value={value}
                                {...register('providerQris')}
                                className="h-5 w-5 accent-[#F97316]"
                            />
                            <span className="font-semibold lg:text-xl">{label}</span>
                        </label>
                    ))}
                    {errors.providerQris && <span className="block text-sm text-red-600">{errors.providerQris.message}</span>}

                    {isMBank && (
                        <label className="block font-semibold lg:text-xl">
                            Nama Bank
                            <input
                                {...register('namaBank')}
                                placeholder="Contoh: BCA, BRI, Mandiri, BNI"
                                className={inputClass}
                            />
                            <span className="block text-sm font-normal text-gray-600">
                                Tulis bank asal m-banking yang kamu pakai untuk membayar.
                            </span>
                            {errors.namaBank && <span className="block text-sm text-red-600">{errors.namaBank.message}</span>}
                        </label>
                    )}
                </fieldset>

                <div>
                    <div className="flex justify-between text-lg font-bold lg:text-2xl">
                        <span>Total Pembayaran:</span>
                        <span>{formatRupiah(totalPrice)}</span>
                    </div>
                </div>

                {isOjek && (
                    <div className="flex items-start gap-3 rounded-xl border-2 border-yellow-500 bg-yellow-100 p-4 text-yellow-900">
                        <Info className="h-6 w-6 shrink-0" />
                        <p className="text-sm lg:text-base">
                            <strong>Ongkos kirim belum termasuk total.</strong> Bayar tunai ke driver saat pesanan sampai.
                        </p>
                    </div>
                )}

                {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}

                <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#F97316] py-3 text-white disabled:bg-gray-300 md:py-4">
                    <span className="text-lg font-bold lg:text-2xl">
                        {isSubmitting ? 'Mengirim...' : 'Lanjut ke Pembayaran'}
                    </span>
                    <ArrowRight size={24} />
                </button>
            </form>
        </main>
    );
};

export default CheckoutPage;