"use client";

import { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { saveMessage } from "../utils/api"; // Adjust path as needed

type Message = {
  mode: "chat" | "search" | "study";
  content: string;
  fileName?: string;
  sessionId: string;
};

const gradientStyle = "linear-gradient(90deg, #0c8cfd 0%, #978ffd 100%)";
const buttonStyle = {
  background: gradientStyle,
  color: "#fff",
  border: "none",
  minWidth: "40px",
  minHeight: "40px",
};

function getSessionId(): string {
  return "chat-" + Date.now();
}

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId] = useState(getSessionId());
  const [darkMode] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(224);
  const [resizing, setResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (resizing && sidebarRef.current) {
        const newWidth = Math.max(160, Math.min(400, e.clientX));
        setSidebarWidth(newWidth);
      }
    };
    const handleMouseUp = () => setResizing(false);

    if (resizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [resizing]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validFileTypes = ["application/pdf", "image/jpeg", "image/png"];
      if (!validFileTypes.includes(selectedFile.type)) {
        alert("Invalid file type. Please upload a PDF or an image.");
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessage: Message = {
      content: input,
      mode: "chat",
      fileName: file?.name,
      sessionId,
    };

    setMessages((prev) => [...prev, newMessage]);

    try {
      await saveMessage(sessionId, input, "chat", file);
    } catch (err) {
      console.error("Error saving message:", err);
    }

    setInput("");
    setFile(null);
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"} min-h-screen flex`}>
      {/* Sidebar */}
      <div
        ref={sidebarRef}
        style={{
          width: sidebarWidth,
          minWidth: 200,
          maxWidth: 400,
          transition: resizing ? "none" : "width 0.2s",
          position: "relative",
          zIndex: 50,
          height: "100vh",
        }}
      >
        <aside
          className={`${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-300"} h-full p-3 flex flex-col gap-2 overflow-y-auto border-r`}
          style={{
            boxShadow: "2px 0 8px rgba(0,0,0,0.08)",
            userSelect: resizing ? "none" : "auto",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "6px",
              height: "100%",
              cursor: "ew-resize",
              zIndex: 100,
              background: "transparent",
            }}
            onMouseDown={() => setResizing(true)}
            title="Resize sidebar"
          />
          <h2 className="text-xl font-bold mb-4">History</h2>
          {messages.map((msg, i) => (
            <div key={`${msg.sessionId}-${i}`} className="text-sm mb-2">
              <strong>{msg.mode.toUpperCase()}:</strong> {msg.content}
              {msg.fileName && <span className="ml-2 text-gray-400">📎 {msg.fileName}</span>}
            </div>
          ))}
        </aside>
      </div>

      {/* Main Chat UI */}
      <main className="flex-1 flex flex-col items-center justify-center" style={{ marginLeft: sidebarWidth }}>
        <h1 className="text-3xl mb-6 font-bold">CHATBOT1</h1>
        <form
          onSubmit={handleSubmit}
          className={`${darkMode ? "bg-gray-800" : "bg-white"} flex items-center px-4 py-4 rounded-lg shadow-lg w-full max-w-xl`}
        >
          <label
            className="cursor-pointer p-2 rounded-lg flex items-center justify-center transition"
            style={buttonStyle}
            title="Attach a file"
          >
            <span className="text-lg">📎</span>
            <input type="file" name="file" className="hidden" onChange={handleFileChange} />
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            className={`${darkMode
              ? "bg-gray-700 text-white border-gray-600 focus:border-blue-500"
              : "bg-gray-200 text-gray-900 border-gray-300 focus:border-blue-400"
            } outline-none px-3 py-2 rounded-lg border transition mx-2 flex-1`}
          />
          <button
            type="submit"
            className="p-2 rounded-lg text-sm font-medium transition flex items-center justify-center"
            style={buttonStyle}
          >
            ➤
          </button>
        </form>
        {file && <span className="text-xs text-gray-300 mt-2">📎 {file.name}</span>}
      </main>
    </div>
  );
}
