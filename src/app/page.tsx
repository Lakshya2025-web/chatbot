"use client";

import { useState, ChangeEvent, FormEvent, useRef, useEffect } from "react";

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
  minHeight: "40px"
};

function getSessionId() {
  return "chat" + Date.now();
}

export default function ChatUI() {
  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [mode] = useState<"chat" | "search" | "study">("chat");
  const [darkMode, setDarkMode] = useState(true);
  const [sessionId, setSessionId] = useState(getSessionId());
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
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      const validFileTypes = ['application/pdf', 'image/jpeg', 'image/png'];
      if (!validFileTypes.includes(selectedFile.type)) {
        alert('Invalid file type. Please upload a PDF or an image.');
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    let content = input;
    let fileName = file?.name;

    await fetch("/api/save-message", {
      method: "POST",
      body: JSON.stringify({
        mode: "chat",
        content,
        fileName,
        sessionId,
      }),
      headers: {
        "Content-Type": "application/json"
      }
    });

    setInput("");
    setFile(null);
  };

  const handleClearHistory = async () => {
    await fetch("/api/clear-history", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
      headers: {
        "Content-Type": "application/json"
      }
    });
    setSessionId(getSessionId());
  };

  return (
    <div className={`${darkMode ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"} min-h-screen flex`}>
      {/* Movable/Resizable Sidebar */}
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
            userSelect: resizing ? "none" : "auto"
          }}
        >
          {/* Drag handle for resizing */}
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "6px",
              height: "100%",
              cursor: "ew-resize",
              zIndex: 100,
              background: "transparent"
            }}
            onMouseDown={() => setResizing(true)}
            title="Resize sidebar"
          />
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">History</h2>
            <button
              className={`px-3 py-1 rounded-lg text-xs font-medium transition`}
              style={buttonStyle}
              onClick={handleClearHistory}
              aria-label="Clear history"
            >
              Clear
            </button>
          </div>
        </aside>
      </div>

      {/* Main chat UI */}
      <main className="flex-1 flex flex-col items-center justify-center" style={{ marginLeft: sidebarWidth }}>
        <h1 className="text-3xl mb-6 font-bold">CHATBOT1</h1>
        <form
          onSubmit={handleSubmit}
          className={`${darkMode ? "bg-gray-800" : "bg-white"} flex items-center px-4 py-4 rounded-lg shadow-lg w-full max-w-xl`}
          style={{
            margin: darkMode ? "0" : "2rem 0 0 0",
            boxShadow: darkMode
              ? "0 4px 24px 0 rgba(0,0,0,0.4)"
              : "0 4px 24px 0 rgba(156, 163, 175, 0.15)"
          }}
        >
          {/* Attach Button (icon only, left side) */}
          <label
            className={`cursor-pointer p-2 rounded-lg flex items-center justify-center transition`}
            style={buttonStyle}
            title="Attach a file"
          >
            <span className="text-lg">📎</span>
            <input type="file" className="hidden" onChange={handleFileChange} />
          </label>
          {/* Input bar, stretched */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            className={`${darkMode
              ? "bg-gray-700 text-white border-gray-600 focus:border-blue-500"
              : "bg-gray-200 text-gray-900 border-gray-300 focus:border-blue-400"
            } outline-none px-3 py-2 rounded-lg border transition mx-2 flex-1`}
            style={{
              marginLeft: darkMode ? "0.5rem" : "1rem",
              marginRight: darkMode ? "0.5rem" : "1rem"
            }}
          />
          {/* Go Button, right side, smaller */}
          <button
            type="submit"
            className={`p-2 rounded-lg text-sm font-medium transition flex items-center justify-center`}
            style={buttonStyle}
          >
            ➤
          </button>
        </form>
        {/* Show file name below input if attached */}
        {file && <span className="text-xs text-gray-300 mt-2">📎 {file.name}</span>}
      </main>
    </div>
  );
}