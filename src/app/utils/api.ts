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
  const res = await fetch(`https://django-backend-777268942678.asia-south1.run.app/api/chat/save`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to save message");
  return await res.json();
};