import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { callAiChat, mapMenuForAi, sanitizeSessionId, syncAiKnowledge } from '../src/lib/aiClient.js';
import { createMenuSchema, updateMenuSchema, chatSchema } from '../src/validators/menu.validator.js';
import { createOrderSchema } from '../src/validators/order.validator.js';

test('mapMenuForAi converts Prisma rows to FastAPI snake_case contract', () => {
    const mapped = mapMenuForAi([
        {
            id: 7,
            nama: 'Nasi Kebuli Dada',
            harga: 23000,
            tersedia: true,
            deskripsi: 'Ayam goreng rempah',
            kategori: { nama: 'Paket Nasi Kebuli' },
        },
    ]);
    assert.deepEqual(mapped, [
        {
            id: '7',
            name: 'Nasi Kebuli Dada',
            price: 23000,
            is_available: true,
            category: 'Paket Nasi Kebuli',
            description: 'Ayam goreng rempah',
        },
    ]);
});

test('sanitizeSessionId enforces FastAPI regex and length', () => {
    assert.equal(sanitizeSessionId('sess-123_abc:1.2'), 'sess-123_abc:1.2');
    assert.equal(sanitizeSessionId('bad session!@#'), 'bad_session___');
    assert.equal(sanitizeSessionId('').length > 0, true);
    assert.equal(sanitizeSessionId('a'.repeat(100)).length, 64);
});

test('validators accept existing HTTP/HTTPS image URLs and require address for ojek_online', () => {
    const okHttps = updateMenuSchema.safeParse({
        name: 'Nasi Kebuli Dada',
        image: 'https://res.cloudinary.com/demo/image/upload/v1/menu/kebuli.jpg',
    });
    assert.equal(okHttps.success, true);

    const okLocal = updateMenuSchema.safeParse({
        image: 'http://localhost:5000/uploads/menu/abc.jpg',
    });
    assert.equal(okLocal.success, true);

    const badImg = createMenuSchema.safeParse({
        name: 'Test',
        price: 10000,
        category: 'Add On',
        image: 'javascript:alert(1)',
    });
    assert.equal(badImg.success, false);

    const ojekNoAddr = createOrderSchema.safeParse({
        customerName: 'Budi',
        phone: '081234567890',
        pickupMethod: 'ojek_online',
        address: '   ',
        note: '',
        providerQris: 'DANA',
        items: [{ menuId: '1', qty: 1 }],
    });
    assert.equal(ojekNoAddr.success, false);

    const ojekWithAddr = createOrderSchema.safeParse({
        customerName: 'Budi',
        phone: '081234567890',
        pickupMethod: 'ojek_online',
        address: 'Jl. Rungkut No. 5',
        note: '',
        providerQris: 'DANA',
        items: [{ menuId: '1', qty: 1 }],
    });
    assert.equal(ojekWithAddr.success, true);

    assert.equal(chatSchema.safeParse({ message: '   ', sessionId: 's1' }).success, false);
    assert.equal(chatSchema.safeParse({ message: 'a'.repeat(501), sessionId: 's1' }).success, false);
    assert.equal(chatSchema.safeParse({ message: 'Halo', sessionId: 'sess-123' }).success, true);
});

test('callAiChat and syncAiKnowledge talk to FastAPI contract and map errors properly', async () => {
    const received = [];
    let mode = 'ok';

    const mockServer = http.createServer((req, res) => {
        let raw = '';
        req.on('data', (c) => (raw += c));
        req.on('end', () => {
            received.push({ method: req.method, url: req.url, headers: req.headers, body: raw ? JSON.parse(raw) : null });
            res.setHeader('Content-Type', 'application/json');
            if (req.url === '/api/v1/knowledge/sync') {
                res.statusCode = 200;
                return res.end(JSON.stringify({ documents: 11, menu_items: 1, faqs: 0, embedding_provider: 'local-tfidf', request_id: 'req-sync' }));
            }
            if (mode === '429') {
                res.statusCode = 429;
                return res.end(JSON.stringify({ error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' } }));
            }
            if (mode === '500') {
                res.statusCode = 500;
                return res.end(JSON.stringify({ error: { code: 'INTERNAL_ERROR', message: 'err' } }));
            }
            res.statusCode = 200;
            return res.end(JSON.stringify({
                status: 'answered',
                answer: 'Halo Kak! Nasi Kebuli Dada Rp23.000.',
                route: 'rag_answer',
                intent: { label: 'tanya_produk', confidence: 0.99, final_label: 'tanya_produk', threshold: 0.5, low_confidence: false },
                forward_to_owner: false,
                fallback_reason: null,
                sources: [],
                warnings: [],
                request_id: 'req-chat',
                latency_ms: 12,
            }));
        });
    });

    await new Promise((r) => mockServer.listen(0, '127.0.0.1', r));
    const { port } = mockServer.address();
    const prevUrl = process.env.AI_SERVICE_URL;
    const prevKey = process.env.AI_SERVICE_API_KEY;
    process.env.AI_SERVICE_URL = `http://127.0.0.1:${port}/api/v1/chat`; //uji normalisasi URL penuh juga
    process.env.AI_SERVICE_API_KEY = 'secret-test-key';

    try {
        const menuRows = [{ id: 1, nama: 'Nasi Kebuli Dada', harga: 23000, tersedia: true, deskripsi: '', kategori: { nama: 'Paket Nasi Kebuli' } }];
        const res = await callAiChat({ question: 'Berapa harga kebuli dada?', sessionId: 'sess-1', menuRows });
        assert.equal(res.reply, 'Halo Kak! Nasi Kebuli Dada Rp23.000.');
        assert.equal(res.status, 'answered');
        assert.equal(res.fromAiService, true);
        assert.equal(received[0].url, '/api/v1/chat');
        assert.equal(received[0].headers['x-api-key'], 'secret-test-key');
        assert.equal(received[0].body.question, 'Berapa harga kebuli dada?');
        assert.equal(received[0].body.session_id, 'sess-1');
        assert.equal(received[0].body.menu[0].is_available, true);

        const synced = await syncAiKnowledge(menuRows);
        assert.equal(synced, true);
        assert.equal(received[1].url, '/api/v1/knowledge/sync');

        mode = '429';
        await assert.rejects(() => callAiChat({ question: 'spam', sessionId: 'sess-1', menuRows }), (err) => err.status === 429);

        mode = '500';
        const fallback = await callAiChat({ question: 'halo', sessionId: 'sess-1', menuRows });
        assert.equal(fallback, null);
    } finally {
        process.env.AI_SERVICE_URL = prevUrl;
        process.env.AI_SERVICE_API_KEY = prevKey;
        await new Promise((r) => mockServer.close(r));
    }
});
