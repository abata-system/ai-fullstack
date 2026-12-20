import { prisma } from '../lib/prisma.js';
import { callAiChat } from '../lib/aiClient.js';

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
        return 'Abata Saudi Fried Chicken Surabaya: Jl. Medokan Asri Barat IV, Kec. Rungkut.';
    }

    return 'Maaf Kak, asisten AI sedang tidak tersedia untuk menjawab pertanyaan ini. Pertanyaan Kakak akan dibantu langsung oleh admin kami.';
}

export const chat = async (req, res) => {
    const { message, sessionId, conversationId } = req.validated;

    // 1. Ambil menu terbaru dari database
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

    // 2. Panggil layanan AI terlebih dahulu (error 429/422 diteruskan tanpa membuat percakapan kosong)
    const aiResult = await callAiChat({
        question: message,
        sessionId,
        menuRows: rows,
    });

    // 3. Pakai percakapan yang ada, atau buat baru
    let percakapan = conversationId
        ? await prisma.percakapanChat.findFirst({ where: { id: conversationId, sessionId } })
        : null;

    if (!percakapan) {
        percakapan = await prisma.percakapanChat.create({
            data: { sessionId, judul: message.slice(0, 50) },
        });
    }

    // 4. Simpan pesan user
    await prisma.pesanChat.create({
        data: { percakapanId: percakapan.id, peran: 'user', isi: message },
    });

    // 5. Gunakan respons AI atau fallback lokal bila layanan AI tidak terjangkau
    const result = aiResult ?? {
        reply: fallbackReply(message, menu),
        status: 'fallback',
        route: 'fallback_admin',
        intent: null,
        forwardToOwner: true,
        fallbackReason: 'AI_SERVICE_UNAVAILABLE',
        sources: [],
        warnings: ['ai_service_unavailable'],
        requestId: null,
        latencyMs: null,
        fromAiService: false,
    };

    // 6. Simpan balasan asisten
    await prisma.pesanChat.create({
        data: { percakapanId: percakapan.id, peran: 'assistant', isi: result.reply },
    });

    res.json({
        data: {
            reply: result.reply,
            conversationId: percakapan.id,
            status: result.status,
            route: result.route,
            intent: result.intent,
            forwardToOwner: result.forwardToOwner,
            fallbackReason: result.fallbackReason,
            sources: result.sources,
            warnings: result.warnings,
            fromAiService: result.fromAiService,
        },
    });
};

export const getRiwayat = async (req, res) => {
    const sessionId = String(req.query.sessionId || '').trim();
    if (!sessionId) {
        return res.json({ data: [] });
    }
    const pesan = await prisma.pesanChat.findMany({
        where: {
            percakapanId: req.params.conversationId,
            percakapan: { sessionId },
        },
        orderBy: { createdAt: 'asc' },
    });
    res.json({ data: pesan.map((m) => ({ role: m.peran, content: m.isi })) });
};
