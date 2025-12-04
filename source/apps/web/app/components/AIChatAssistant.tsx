"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const SEED_REPLY =
  "Hi, I'm the RBJT helper placeholder. The real AI assistant will be online soon. For now, this is a static demo.";

export function AIChatAssistant() {
  const [open, setOpen] = useState(true);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: SEED_REPLY },
  ]);
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    const value = input.trim();
    if (!value) return;

    const userMsg: Message = { role: "user", content: value };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    // 这里未来可以接入真实 BFF / AI 服务
    setTimeout(() => {
      const reply: Message = {
        role: "assistant",
        content:
          "This is a demo reply from the RBJT assistant. In production, I will call the backend AI service.",
      };
      setMessages((prev) => [...prev, reply]);
      setSending(false);
    }, 500);
  };

  if (!open) {
    return (
      <button
        className="rounded-full bg-blue-600 text-white px-4 py-2 shadow-lg"
        onClick={() => setOpen(true)}
      >
        Open AI Assistant
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 rounded-2xl border border-slate-200 bg-white shadow-xl flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
        <span className="text-sm font-semibold text-slate-900">
          RBJT AI Assistant
        </span>
        <button
          className="text-xs text-slate-500 hover:text-slate-700"
          onClick={() => setOpen(false)}
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 text-sm">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={
              m.role === "user"
                ? "text-right"
                : "text-left"
            }
          >
            <div
              className={
                "inline-block rounded-2xl px-3 py-2 " +
                (m.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-800")
              }
            >
              {m.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="text-xs text-slate-400 mt-1">Assistant is thinking…</div>
        )}
      </div>

      <div className="border-t border-slate-100 p-2 flex gap-2">
        <input
          className="flex-1 rounded-xl border border-slate-200 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          placeholder="Ask something..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <button
          className="rounded-xl bg-blue-600 text-white px-3 text-sm disabled:opacity-50"
          onClick={handleSend}
          disabled={sending}
        >
          Send
        </button>
      </div>
    </div>
  );
}
