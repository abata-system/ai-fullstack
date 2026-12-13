import { prisma } from '../lib/prisma.js';

const rupiah = (n) => `Rp${n.toLocaleString('id-ID')}`;

function fallbackReply(message, menus) {
    const q = message.toLowerCase();

    // Menu yang disebut langsung. "Nasi Kebuli" tidak ikut kalau "Nasi Kebuli Dada" juga disebut.
    const hits = menus.filter((m) => q.includes(m.name.toLowerCase()));
    const exact = hits.filter(
        (h) => !hits.some((o) => o !== h && o.name.toLowerCase().includes(h.name.toLowerCase()))
    );
    if (exact.length > 0) {
        return exact
        .map((m) => `${m.name}: ${rupiah(m.price)}${m.isAvailable ? '' : ' (sedang habis)'}`)
        .join('\n');
    }

    if (/(menu|daftar|harga|jual|ada apa)/.test(q)) {
        const groups = new Map();
        menus.filter((m) => m.isAvailable).forEach((m) => {
        if (!groups.has(m.category)) groups.set(m.category, []);
        groups.get(m.category).push(`${m.name} (${rupiah(m.price)})`);
        });
        if (groups.size === 0) return 'Maaf, saat ini belum ada menu yang tersedia.';
        return [...groups].map(([cat, list]) => `${cat}:\n- ${list.join('\n- ')}`).join('\n\n');
    }

    if (/(bayar|qris|pembayaran)/.test(q)) {
        return 'Pembayaran lewat QRIS. Setelah memesan, scan QRIS dan masukkan nominal sesuai total. Pesananmu diproses setelah admin mengonfirmasi pembayaran.';
    }

    if (/(lacak|status|kode pesanan|pesananku)/.test(q)) {
        return 'Buka halaman Lacak Pesanan, lalu masukkan kode pesananmu (contoh: ABT-1312-482915).';
    }

    if (/(ongkir|antar|kirim|ojek|delivery)/.test(q)) {
        return 'Kamu bisa memilih Ambil Sendiri atau Ojek Online. Untuk ojek online, ongkir belum termasuk total dan dibayar tunai ke driver saat pesanan sampai.';
    }

    if (/(alamat|lokasi|dimana|di mana)/.test(q)) {
        return 'Abata Saudi Fried Chicken Surabaya: Jl. Medokan Asri Barat IX, Kec. Rungkut.';
    }

    return 'Maaf, aku belum bisa menjawab itu. Kamu bisa bertanya tentang menu, harga, cara pembayaran, pengiriman, atau cara melacak pesanan.';
}

export const chat = async (req, res) => {
    const { message } = req.validated;

    const rows = await prisma.menu.findMany({
        where: { aktif: true },
        include: { kategori: true },
        orderBy: [{ kategori: { urutan: 'asc' } }, { id: 'asc' }],
    });
    const menu = rows.map((m) => ({
        id: String(m.id),
        name: m.nama,
        category: m.kategori.nama,
        price: Number(m.harga),
        description: m.deskripsi,
        isAvailable: m.tersedia,
    }));

    if (process.env.AI_SERVICE_URL) {
        try {
        const response = await fetch(process.env.AI_SERVICE_URL, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            'x-api-key': process.env.AI_SERVICE_KEY || '',
            },
            body: JSON.stringify({ message, menu }),
            signal: AbortSignal.timeout(Number(process.env.AI_TIMEOUT_MS) || 8000),
        });
        if (response.ok) {
            const body = await response.json();
            if (typeof body.reply === 'string' && body.reply.trim()) {
            return res.json({ data: { reply: body.reply } });
            }
        }
        console.error('Layanan AI membalas status', response.status);
        } catch (err) {
            console.error('Layanan AI gagal:', err.message);
        }
    }

    res.json({ data: { reply: fallbackReply(message, menu) } });
};