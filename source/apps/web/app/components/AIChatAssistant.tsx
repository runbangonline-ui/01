"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Dictionary } from "../i18n/getDictionary";
import type { Locale } from "../i18n/languages";

// ✅ 修复关键错误：从 types 引用 AgentId
import type { AgentId } from "../lib/ai/types";
// 若需要 AGENTS，也只从 agents 引用，不从这里拿类型
import { AGENTS } from "../lib/ai/agents";

type Message = {
  role: "user" | "assistant";
  content: string;
  id: string;
  status?: "delivered" | "error";
  retryMessage?: string;
};

const gradientBg =
  "bg-gradient-to-r from-cyan-500 via-blue-500 to-violet-600 shadow-lg shadow-cyan-400/40 hover:shadow-cyan-400/60";

const MAX_RETRIES = 2;
const STORAGE_KEY_PREFIX = "rbjt_ai_chat_";
const OPEN_STORAGE_KEY = "rbjt_ai_chat_open";
const MAX_PERSISTED_MESSAGES = 30;

// 🔥 Agent 列表类型已与 AgentId 完全一致
const AGENT_OPTIONS: { id: AgentId; label: string; zh: string }[] = [
  { id: "product-expert", label: "Product Expert", zh: "产品专家" },
  { id: "tech-expert", label: "Technical Expert", zh: "技术专家" },
  { id: "seo-writer", label: "SEO Writer", zh: "SEO 文案" },
  { id: "logistics-expert", label: "Logistics & Trade", zh: "物流与贸易" },
  { id: "devops-assistant", label: "DevOps Assistant", zh: "运维助手" },
];

export function AIAssistant({
  locale,
  dict,
  initiallyOpen = false,
}: {
  locale: Locale;
  dict: Dictionary;
  initiallyOpen?: boolean;
}) {
  const initialOpenFromStorage =
    typeof window !== "undefined"
      ? window.localStorage.getItem(OPEN_STORAGE_KEY)
      : null;

  const [open, setOpen] = useState(
    initialOpenFromStorage === null
      ? initiallyOpen
      : initialOpenFromStorage === "1",
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [lastUserMessage, setLastUserMessage] = useState<string | null>(null);
  const [agentId, setAgentId] = useState<AgentId>("product-expert");

  const listRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement | null>(null);
  const hydratedRef = useRef(false);

  const title = useMemo(() => dict.assistant_title, [dict.assistant_title]);
  const storageKey = useMemo(
    () => `${STORAGE_KEY_PREFIX}${locale}`,
    [locale],
  );

  const isZh =
    String(locale) === "zh" ||
    String(locale) === "zh-CN" ||
    String(locale) === "zh_Hans";

  const suggestions = useMemo(() => {
    if (isZh) {
      return [
        "帮我梳理 RBJT Global 的产品线和目标客户。",
        "我想了解跨境电商的物流、清关、关税整体方案。",
        "请帮我写一段企业官网首页英雄横幅文案（中英双语）。",
        "如何向海外汽车线束客户介绍我们的优势？",
      ];
    }
    return [
      "Summarize RBJT Global's product lines and target customers.",
      "Explain cross-border e-commerce logistics, customs and duties in a practical way.",
      "Draft a bilingual (EN/zh) hero copy for our corporate homepage.",
      "How should we position RBJT Global to overseas automotive harness customers?",
    ];
  }, [isZh]);

  // 初始化消息
  useEffect(() => {
    try {
      const saved =
        typeof window !== "undefined"
          ? window.localStorage.getItem(storageKey)
          : null;
      if (saved) {
        setMessages(JSON.parse(saved));
        hydratedRef.current = true;
        return;
      }
    } catch (error) {
      console.warn("assistant_chat_restore_failed", error);
    }

    setMessages([
      {
        id: "assistant-intro",
        role: "assistant",
        content: dict.assistant_intro,
        status: "delivered",
      },
    ]);
    hydratedRef.current = true;
  }, [dict.assistant_intro, storageKey]);

  // 滚动到底
  useEffect(() => {
    if (lastMessageRef.current) {
      lastMessageRef.current.focus({ preventScroll: true });
      lastMessageRef.current.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages]);

  // 持久化消息
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      const payload = JSON.stringify(
        messages.slice(-MAX_PERSISTED_MESSAGES),
      );
      window.localStorage.setItem(storageKey, payload);
    } catch (error) {
      console.warn("assistant_chat_persist_failed", error);
    }
  }, [messages, storageKey]);

  // 持久化打开状态
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(OPEN_STORAGE_KEY, open ? "1" : "0");
    } catch {
      // ignore
    }
  }, [open]);

  const resetConversation = () => {
    setMessages([
      {
        id: `assistant-intro-${Date.now()}`,
        role: "assistant",
        content: dict.assistant_intro,
        status: "delivered",
      },
    ]);
    setErrorNotice(null);
    setLastUserMessage(null);
  };

  //
  // ★★★★★ DevOps Agent 请求 /api/assistant/devops ★★★★★
  //
  const requestDevOps = async (messageText: string) => {
    const res = await fetch("/api/assistant/devops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: messageText,
        locale,
      }),
    });

    const json = await res.json();
    return json.reply ?? "No response";
  };

  //
  // ★★★★★ 流式回复：非 DevOps Agent ★★★★★
  //
  const requestReplyStream = async (messageText: string) => {
    const res = await fetch("/api/assistant/stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: messageText,
        locale,
        agentId,
      }),
    });

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => "");
      throw new Error(
        text || `Stream request failed with status ${res.status}`,
      );
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");

    let done = false;
    let fullText = "";

    let assistantId = `assistant-${Date.now()}`;

    setMessages((prev) => [
      ...prev,
      {
        id: assistantId,
        role: "assistant",
        content: "",
        status: "delivered",
      },
    ]);

    while (!done) {
      const { value, done: readerDone } = await reader.read();
      if (readerDone) break;
      const chunk = decoder.decode(value, { stream: true });
      if (chunk) {
        fullText += chunk;
        const currentId = assistantId;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === currentId ? { ...m, content: fullText } : m,
          ),
        );
      }
    }

    return fullText;
  };

  //
  // ★★★★★ 统一发送消息逻辑 ★★★★★
  //
  const sendMessage = async (
    override?: string,
    options?: { replay?: boolean },
  ) => {
    const { replay = false } = options ?? {};
    const text = (override ?? input).trim();
    if (!text) return;
    setErrorNotice(null);

    if (!replay) {
      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: text,
      };
      setMessages((prev) => [...prev, userMessage]);
      setLastUserMessage(text);
      setInput("");
    }

    setLoading(true);

    try {
      //
      // DevOps 专属通道
      //
      if (agentId === "devops-assistant") {
        const reply = await requestDevOps(text);

        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}`,
            role: "assistant",
            content: reply,
            status: "delivered",
          },
        ]);
      } else {
        //
        // 其它 Agent 使用流式通道
        //
        await requestReplyStream(text);
      }
    } catch (error) {
      console.error("assistant_error", error);
      const friendlyError =
        error instanceof Error ? error.message : String(error);

      setErrorNotice(friendlyError || dict.assistant_error);
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-error-${Date.now()}`,
          role: "assistant",
          content: friendlyError || dict.assistant_error,
          status: "error",
          retryMessage: text,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[380px] max-w-[92vw] rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-800 shadow-2xl shadow-sky-100/60">

          {/* 头部 */}
          <div className="mb-3 flex items-start justify-between gap-2">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.2em] text-sky-500">
                {title}
              </p>
              <p className="text-[11px] text-slate-500">
                {dict.assistant_tagline}
              </p>
              <p className="flex items-center gap-2 text-[11px] text-emerald-600">
                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                {isZh
                  ? "AI 在线 · 企业级助手 v3.5 · 流式 + DevOps 工具调用"
                  : "AI Online · Enterprise Assistant v3.5 · Streaming + DevOps Tools"}
              </p>

              {/* Agent 下拉菜单 */}
              <div className="mt-1 flex items-center gap-2">
                <span className="text-[11px] text-slate-500">
                  {isZh ? "当前角色：" : "Active agent:"}
                </span>
                <select
                  value={agentId}
                  onChange={(e) =>
                    setAgentId(e.target.value as AgentId)
                  }
                  className="h-7 rounded-full border border-slate-200 bg-slate-50 px-2 text-[11px] text-slate-700 outline-none transition hover:border-sky-300 focus:border-sky-400 focus:ring-1 focus:ring-sky-200"
                >
                  {AGENT_OPTIONS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {isZh ? `${a.zh} (${a.label})` : a.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1">
              <button
                type="button"
                onClick={resetConversation}
                className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
              >
                {isZh ? "清空对话" : "Reset chat"}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="group mt-1 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                <span className="sr-only">{dict.assistant_close}</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-500 shadow-sm transition group-hover:translate-x-0.5 group-hover:text-slate-900">
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="h-4 w-4 transform transition group-hover:translate-x-0.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 5h8a3 3 0 0 1 3 3v1" />
                    <path d="M5 19h8a3 3 0 0 0 3-3v-1" />
                    <path d="M9 12h10l-3-3m3 3-3 3" />
                  </svg>
                </span>
                <span className="pr-1 text-[12px] font-semibold text-slate-700 group-hover:text-slate-900">
                  {dict.assistant_close}
                </span>
              </button>
            </div>
          </div>

          {/* 聊天列表 */}
          <div
            ref={listRef}
            className="mb-3 grid max-h-96 gap-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 text-[13px]"
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-busy={loading}
          >
            {messages.map((msg, index) => {
              const isLastMsg = index === messages.length - 1;
              return (
                <div
                  key={msg.id}
                  ref={isLastMsg ? lastMessageRef : null}
                  tabIndex={-1}
                  className={`rounded-lg px-3 py-2 shadow-sm ring-1 focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                    msg.role === "assistant"
                      ? "bg-white text-slate-800 ring-slate-200"
                      : "bg-sky-50 text-slate-800 ring-sky-100"
                  }`}
                >
                  <p className="text-[11px] uppercase tracking-[0.15em] text-slate-500">
                    {msg.role === "assistant"
                      ? dict.assistant_label
                      : dict.assistant_you}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap leading-relaxed text-slate-800">
                    {msg.content}
                  </p>
                  {msg.status === "error" && msg.retryMessage && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-amber-100 px-2 py-1 font-semibold text-amber-800">
                        {dict.assistant_error}
                      </span>
                      <button
                        type="button"
                        className="rounded-full bg-sky-600 px-3 py-1 font-semibold text-white transition hover:bg-sky-700"
                        onClick={() =>
                          void sendMessage(msg.retryMessage, {
                            replay: true,
                          })
                        }
                      >
                        {dict.assistant_retry ?? "Retry"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {loading && (
              <div className="rounded-lg bg-white px-3 py-2 text-slate-700 ring-1 ring-slate-200">
                <p className="text-[11px] uppercase tracking-[0.15em] text-slate-500">
                  {dict.assistant_label}
                </p>
                <p className="mt-1 animate-pulse text-slate-600">
                  {dict.assistant_thinking}
                </p>
              </div>
            )}
          </div>

          {/* 建议按钮 */}
          {suggestions.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void sendMessage(item)}
                  className="max-w-full truncate rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
                  title={item}
                >
                  {item}
                </button>
              ))}
            </div>
          )}

          {/* 输入区 */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={dict.assistant_placeholder}
                className="h-10 flex-1 rounded-full border border-slate-200 bg-white px-3 text-[13px] text-slate-900 outline-none transition focus:border-sky-400 focus:ring-1 focus:ring-sky-200"
              />
              <button
                type="button"
                onClick={() => void sendMessage()}
                disabled={loading || !input.trim()}
                className={`h-10 rounded-full px-4 text-[12px] font-semibold text-white transition ${gradientBg} disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {loading ? dict.assistant_sending : dict.assistant_send}
              </button>
            </div>

            {errorNotice && (
              <p
                className="mt-1 text-xs font-semibold text-amber-700"
                role="status"
              >
                {errorNotice}
                {lastUserMessage && (
                  <button
                    type="button"
                    className="ml-3 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-800"
                    onClick={() =>
                      void sendMessage(lastUserMessage, { replay: true })
                    }
                  >
                    {dict.assistant_retry ?? "Retry"}
                  </button>
                )}
              </p>
            )}

            <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
              <span>
                {isZh
                  ? "提示：选择不同角色，获得产品/技术/SEO/物流/运维的专属回答。"
                  : "Tip: Switch agents for product, tech, SEO, logistics, or DevOps focused answers."}
              </span>
              <span>RBJT · AI</span>
            </div>
          </div>
        </div>
      )}

      {/* 入口按钮 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-white transition ${gradientBg}`}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-300" aria-hidden />
        {open ? dict.assistant_close : dict.assistant_cta}
      </button>
    </div>
  );
}
