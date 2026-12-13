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
    "/api/chat",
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
  return data.reply;
}

export async function loadChatHistory() {
  const id = localStorage.getItem(CONVERSATION_KEY);
  if (!id) return [];
  try {
    return await api.get(
      `/api/chat/${id}?sessionId=${encodeURIComponent(getSessionId())}`,
      { auth: false }
    );
  } catch {
    return [];
  }
}