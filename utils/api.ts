export const API_BASE = "http://localhost:8000/api";
export const saveMessage = async (
  sessionId: string,
  content: string,
  mode: "chat" | "search" | "study",
  file?: File
) => {
  const formData = new FormData();
  formData.append("sessionId", sessionId);
  formData.append("content", content);
  formData.append("mode", mode);
  if (file) formData.append("file", file);
 const res = await fetch(`${API_BASE}/chat/save`, {
    method: "POST",
    body: formData,
  });
  return await res.json();
};
export const clearHistory = async (sessionId: string) => {
  const res = await fetch(`${API_BASE}/chat/clear`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  return await res.json();
};
