import { api } from './api.js';

const SESSION_KEY = "abata_chat_session";
const CONVERSATION_KEY = "abata_chat_conversation";

function getSessionId() {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(SESSION_KEY, id);
    }
    return id;
}

export async function sendChat(message) {
  const data = await api.post(
    "/chat",
    {
      message,
      sessionId: getSessionId(),
      conversationId: localStorage.getItem(CONVERSATION_KEY),
    },
    { auth: false }
  );

  if (data.conversationId) {
    localStorage.setItem(CONVERSATION_KEY, data.conversationId);
  }
  return {
    reply: data.reply,
    status: data.status || "answered",
    forwardToOwner: Boolean(data.forwardToOwner),
    fallbackReason: data.fallbackReason || null,
    intent: data.intent || null,
    fromAiService: Boolean(data.fromAiService),
  };
}

export async function loadChatHistory() {
  const id = localStorage.getItem(CONVERSATION_KEY);
  if (!id) return [];
  try {
    const rows = await api.get(
      `/chat/${id}?sessionId=${encodeURIComponent(getSessionId())}`,
      { auth: false }
    );
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => r && (typeof r.content === "string" || typeof r.text === "string"))
      .map((r) => ({
        from: r.role === "user" || r.from === "user" ? "user" : "ai",
        text: r.content ?? r.text,
      }));
  } catch {
    return [];
  }
}