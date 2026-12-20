import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bot, Send, UserRound } from 'lucide-react';
import { sendChat,loadChatHistory } from '../../services/chatApi';

const STATUS_NOTE = {
    escalated: 'Diteruskan ke pemilik/admin',
    fallback: 'Menunggu jawaban admin',
    refused: 'Di luar konteks layanan Abata',
};

const ChatWidget = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        { from: 'ai', text: 'Halo! Ada yang bisa dibantu seputar menu, harga, atau cara pemesanan Abata?' },
    ]);
    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, sending]);

    const handleSend = async (e) => {
        e.preventDefault();
        const text = input.trim();
        if (!text || sending) return;

        setMessages((prev) => [...prev, { from: 'user', text }]);
        setInput('');
        setSending(true);

        try {
            const result = await sendChat(text);
            setMessages((prev) => [
                ...prev,
                {
                    from: 'ai',
                    text: result.reply,
                    status: result.status,
                },
            ]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    from: 'ai',
                    text: err.message || 'Pesan gagal dikirim. Coba lagi ya.',
                    isError: true,
                },
            ]);
        } finally {
            setSending(false);
        }
    };

    useEffect(() => {
        loadChatHistory().then((riwayat) => {
            if (riwayat.length > 0) {
                setMessages((prev) => [prev[0], ...riwayat]);
            }
        });
    }, []);

    return (
        <main className="flex h-dvh flex-col bg-[#FFF0DF]">
            <header className="flex items-center gap-3 bg-white px-4 py-3 shadow-sm">
                <button onClick={() => navigate('/')} aria-label="Kembali">
                    <ArrowLeft size={26} />
                </button>
                <Bot size={34} className="text-sky-600" />
                <div>
                    <h1 className="text-lg font-bold">Asisten AI Abata</h1>
                    <p className="text-xs text-gray-500">
                        <span className="text-green-500">●</span> Online
                    </p>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto">
                <div className="mx-auto w-full max-w-3xl space-y-4 p-4">
                    {messages.map((m, i) => {
                        const isUser = m.from === 'user';
                        const Icon = isUser ? UserRound : Bot;
                        const statusNote = !isUser && m.status ? STATUS_NOTE[m.status] : '';

                        return (
                            <div key={i} className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
                                <Icon className={`h-8 w-8 shrink-0 ${isUser ? 'text-[#F36F21]' : 'text-sky-600'}`} />
                                <div className={`flex max-w-[75%] flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}>
                                    <p
                                        className={`whitespace-pre-wrap break-words rounded-xl px-4 py-3 md:text-lg ${
                                            isUser
                                                ? 'bg-[#F97316] text-white'
                                                : m.isError
                                                ? 'border border-red-200 bg-red-50 text-red-700'
                                                : 'bg-white text-[#3D251C] shadow-sm'
                                        }`}
                                    >
                                        {m.text}
                                    </p>
                                    {statusNote && (
                                        <span className="px-1 text-xs text-gray-500">{statusNote}</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    {sending && <p className="text-sm text-gray-500">Sedang mengetik...</p>}
                    <div ref={bottomRef} />
                </div>
            </div>

            <form onSubmit={handleSend} className="bg-white p-3">
                <div className="mx-auto flex w-full max-w-3xl gap-2">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        maxLength={500}
                        placeholder="Tulis pertanyaan (maks. 500 karakter)..."
                        aria-label="Tulis pesan"
                        className="min-w-0 flex-1 rounded-full border border-gray-300 bg-white px-4 py-3"
                    />
                    <button type="submit" disabled={sending || !input.trim()} aria-label="Kirim" className="rounded-full bg-[#F97316] p-3 text-white disabled:opacity-50">
                        <Send size={22} />
                    </button>
                </div>
            </form>
        </main>
    );
};

export default ChatWidget;