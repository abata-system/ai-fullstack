import { AppError } from '../middlewares/errorHandler.js';

export const toMenuDto = (m) => ({
  id: String(m.id),
  name: m.nama,
  category: m.kategori.nama,
  price: Number(m.harga),
  description: m.deskripsi,
  image: m.gambarUrl,
  isAvailable: m.tersedia,
});

export const parseId = (value, label = 'Data') => {
    if (!/^\d+$/.test(String(value))) throw new AppError(404, `${label} tidak ditemukan.`);
    return Number(value);
};
export const buildHistory = (order) => {
    const history = { diterima: order.createdAt.toISOString() };
    for (const r of [...order.riwayat].sort((a, b) => a.createdAt - b.createdAt)) {
        if (r.statusBaru !== 'menunggu_pembayaran') {
            history[r.statusBaru] = r.createdAt.toISOString();
        }
    }
    return history;
};

export const orderTotal = (order) =>
    order.item.reduce((sum, i) => sum + Number(i.hargaSatuan) * i.jumlah, 0);