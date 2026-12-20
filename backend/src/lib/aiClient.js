import { AppError } from '../middlewares/errorHandler.js';

const MAX_MENU_ITEMS = 100;

function resolveBaseUrl(rawUrl) {
    const cleaned = String(rawUrl || '').trim().replace(/\/+$/, '');
    if (!cleaned) return '';
    // Dukung baik URL dasar (http://127.0.0.1:8000) maupun URL endpoint penuh (/api/v1/chat)
    return cleaned.replace(/\/api\/v1\/chat$/i, '');
}

function getApiKey() {
    return (process.env.AI_SERVICE_API_KEY || process.env.AI_SERVICE_KEY || '').trim();
}

function getTimeoutMs() {
    const parsed = Number(process.env.AI_TIMEOUT_MS);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 25000;
}

export function mapMenuForAi(rows) {
    return rows.slice(0, MAX_MENU_ITEMS).map((m) => ({
        id: String(m.id),
        name: String(m.nama ?? m.name ?? '').slice(0, 100),
        price: Math.max(0, Math.round(Number(m.harga ?? m.price ?? 0))),
        is_available: typeof m.tersedia === 'boolean'
            ? m.tersedia
            : (typeof m.isAvailable === 'boolean' ? m.isAvailable : null),
        category: m.kategori?.nama
            ? String(m.kategori.nama).slice(0, 50)
            : (m.category ? String(m.category).slice(0, 50) : null),
        description: m.deskripsi
            ? String(m.deskripsi).slice(0, 300)
            : (m.description ? String(m.description).slice(0, 300) : null),
    }));
}

export function sanitizeSessionId(sessionId) {
    const cleaned = String(sessionId || '')
        .trim()
        .replace(/[^A-Za-z0-9_\-:.]/g, '_')
        .slice(0, 64);
    return cleaned || 'anon-session';
}

export async function callAiChat({ question, sessionId, menuRows }) {
    const baseUrl = resolveBaseUrl(process.env.AI_SERVICE_URL);
    if (!baseUrl) return null;

    const apiKey = getApiKey();
    const headers = {
        'Content-Type': 'application/json',
        ...(apiKey ? { 'X-API-Key': apiKey } : {}),
    };

    const payload = {
        question: String(question || '').trim().slice(0, 500),
        session_id: sanitizeSessionId(sessionId),
        menu: mapMenuForAi(menuRows),
    };

    let response;
    try {
        response = await fetch(`${baseUrl}/api/v1/chat`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(getTimeoutMs()),
        });
    } catch (err) {
        console.error('Layanan AI tidak dapat dihubungi:', err.message);
        return null;
    }

    const body = await response.json().catch(() => null);

    if (response.status === 429) {
        throw new AppError(429, body?.error?.message || 'Terlalu banyak pertanyaan. Coba lagi sebentar ya.');
    }

    if (response.status === 422) {
        throw new AppError(400, body?.error?.message || 'Pertanyaan tidak valid.');
    }

    if (!response.ok || !body) {
        console.error('Layanan AI membalas status', response.status, body?.error?.code || '');
        return null;
    }

    const answer = typeof body.answer === 'string' && body.answer.trim()
        ? body.answer.trim()
        : (typeof body.reply === 'string' && body.reply.trim() ? body.reply.trim() : '');

    if (!answer) {
        console.error('Layanan AI mengembalikan respons kosong');
        return null;
    }

    return {
        reply: answer,
        status: body.status || 'answered',
        route: body.route || null,
        intent: body.intent || null,
        forwardToOwner: Boolean(body.forward_to_owner),
        fallbackReason: body.fallback_reason || null,
        sources: Array.isArray(body.sources) ? body.sources : [],
        warnings: Array.isArray(body.warnings) ? body.warnings : [],
        requestId: body.request_id || null,
        latencyMs: typeof body.latency_ms === 'number' ? body.latency_ms : null,
        fromAiService: true,
    };
}

export async function syncAiKnowledge(menuRows) {
    const baseUrl = resolveBaseUrl(process.env.AI_SERVICE_URL);
    if (!baseUrl || !Array.isArray(menuRows) || menuRows.length === 0) return false;

    const apiKey = getApiKey();
    try {
        const response = await fetch(`${baseUrl}/api/v1/knowledge/sync`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(apiKey ? { 'X-API-Key': apiKey } : {}),
            },
            body: JSON.stringify({ menu: mapMenuForAi(menuRows) }),
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            console.warn('Sinkronisasi pengetahuan AI gagal dengan status', response.status);
            return false;
        }
        return true;
    } catch (err) {
        console.warn('Sinkronisasi pengetahuan AI dilewati:', err.message);
        return false;
    }
}

export async function getAiHistory({ forwardToOwner, limit = 50, offset = 0 } = {}) {
    const baseUrl = resolveBaseUrl(process.env.AI_SERVICE_URL);
    if (!baseUrl) {
        return { configured: false, items: [], count: 0 };
    }
    const apiKey = getApiKey();
    const params = new URLSearchParams();
    if (typeof forwardToOwner === 'boolean') params.set('forward_to_owner', String(forwardToOwner));
    params.set('limit', String(Math.min(200, Math.max(1, Number(limit) || 50))));
    params.set('offset', String(Math.max(0, Number(offset) || 0)));

    try {
        const response = await fetch(`${baseUrl}/api/v1/history?${params.toString()}`, {
            headers: apiKey ? { 'X-API-Key': apiKey } : {},
            signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) {
            return { configured: true, reachable: false, items: [], count: 0, status: response.status };
        }
        const body = await response.json();
        return {
            configured: true,
            reachable: true,
            items: Array.isArray(body.items) ? body.items : [],
            count: Number(body.count) || 0,
        };
    } catch (err) {
        return { configured: true, reachable: false, items: [], count: 0, error: err.message };
    }
}

export async function analyzeSentiment(text) {
    const baseUrl = resolveBaseUrl(process.env.AI_SERVICE_URL);
    if (!baseUrl) {
        throw new AppError(503, 'Layanan AI belum dikonfigurasi.');
    }
    const apiKey = getApiKey();
    let response;
    try {
        response = await fetch(`${baseUrl}/api/v1/sentiment`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(apiKey ? { 'X-API-Key': apiKey } : {}),
            },
            body: JSON.stringify({ text: String(text || '').trim().slice(0, 500) }),
            signal: AbortSignal.timeout(5000),
        });
    } catch {
        throw new AppError(503, 'Layanan analisis sentimen sedang tidak dapat dihubungi.');
    }
    const body = await response.json().catch(() => null);
    if (response.status === 422) {
        throw new AppError(400, body?.error?.message || 'Teks ulasan tidak valid.');
    }
    if (!response.ok || !body?.sentiment) {
        throw new AppError(503, body?.error?.message || 'Gagal menganalisis sentimen.');
    }
    return {
        label: body.sentiment.label,
        confidence: body.sentiment.confidence,
        probabilities: body.probabilities,
        dataOrigin: body.data_origin || 'synthetic',
    };
}

export async function getAiHealth() {
    const baseUrl = resolveBaseUrl(process.env.AI_SERVICE_URL);
    if (!baseUrl) return { configured: false, reachable: false };
    try {
        const response = await fetch(`${baseUrl}/health`, {
            signal: AbortSignal.timeout(3000),
        });
        const body = await response.json().catch(() => null);
        return { configured: true, reachable: response.ok, status: response.status, detail: body };
    } catch (err) {
        return { configured: true, reachable: false, error: err.message };
    }
}
