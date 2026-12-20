import { api } from "./api";

export function getAiHistory({ forwardToOwner = false, limit = 50 } = {}) {
  const params = new URLSearchParams();
  if (forwardToOwner) params.set("forwardToOwner", "true");
  params.set("limit", String(limit));
  return api.get(`/admin/ai/history?${params.toString()}`);
}

export function analyzeReviewSentiment(text) {
  return api.post("/admin/ai/sentiment", { text });
}
