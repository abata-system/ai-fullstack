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

// Masking ringan agar pelanggan tetap mengenali pesanannya tanpa membuka data pribadi lengkap (sesuai Project Plan)
export const maskCustomerName = (name) => {
    const clean = String(name || '').trim().replace(/\s+/g, ' ');
    if (!clean) return '-';
    const parts = clean.split(' ');
    if (parts.length > 1) {
        return `${parts[0]} ${parts[1][0]}***`;
    }
    if (clean.length <= 2) return `${clean[0]}*`;
    return `${clean.slice(0, Math.min(3, clean.length - 1))}***`;
};

export const maskPhone = (phone) => {
    const clean = String(phone || '').trim();
    if (!clean) return '-';
    if (clean.length <= 6) return '***';
    return `${clean.slice(0, 4)}****${clean.slice(-3)}`;
};

export const maskAddress = (address) => {
    const clean = String(address || '').trim().replace(/\s+/g, ' ');
    if (!clean) return '';
    const words = clean.split(' ');
    if (words.length <= 2) return `${words[0]} ***`;
    return `${words.slice(0, 2).join(' ')} ***`;
};