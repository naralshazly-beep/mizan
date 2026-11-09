"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { MAX_MESSAGE_CHARS, QUICK_PROMPTS, type ChatMessage } from "@/lib/assistant/config";

const STORAGE_KEY = "mizan.assistant.chat";

function loadSaved(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function AssistantClient() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore after hydration
    setMessages(loadSaved());
  }, []);

  useEffect(() => {
    if (streaming) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // storage unavailable — chat still works for this visit
    }
  }, [messages, streaming]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming) return;

    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const append = (chunk: string) =>
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, content: last.content + chunk };
        return next;
      });

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        append(`⚠️ ${(await res.text().catch(() => "")) || "حصلت مشكلة، جرّب تاني."}`);
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        append(decoder.decode(value, { stream: true }));
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        append("⚠️ حصلت مشكلة في الاتصال، جرّب تاني.");
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  }

  function clearChat() {
    abortRef.current?.abort();
    setMessages([]);
  }

  return (
    <main
      dir="rtl"
      lang="ar"
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-6 font-arabic sm:px-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-page-title font-bold text-text">المساعد</h1>
          <p className="text-body text-text-muted">
            اسألني في أي حاجة محتار فيها، وهقترح عليك أفكار ترندي مبنية على اللي الناس بتتكلم عنه النهارده.
          </p>
        </div>
        {messages.length > 0 && (
          <Button variant="secondary" onClick={clearChat} className="py-2">
            محادثة جديدة
          </Button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5">
            <p className="text-body font-semibold text-text">ابدأ بسؤال من دول أو اكتب سؤالك:</p>
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void send(prompt)}
                  className="rounded-pill border border-border px-3 py-1.5 text-caption font-semibold text-text-muted transition-colors duration-150 hover:border-accent hover:text-text"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] whitespace-pre-wrap break-words rounded-card px-4 py-3 text-body leading-relaxed ${
                m.role === "user"
                  ? "self-start bg-accent text-white"
                  : "self-end border border-border bg-surface text-text"
              }`}
            >
              {m.content ||
                (streaming && i === messages.length - 1 ? (
                  <span className="text-text-muted">بفكّر…</span>
                ) : null)}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={onSubmit}
        className="sticky bottom-0 flex items-end gap-2 border-t border-border bg-bg pt-3 pb-1"
      >
        <textarea
          aria-label="رسالتك"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={MAX_MESSAGE_CHARS}
          rows={2}
          placeholder="اكتب اللي محتار فيه…"
          className="min-h-12 flex-1 resize-none rounded-control border border-border bg-surface px-4 py-3 text-body text-text outline-none transition-colors duration-150 ease-out focus:border-accent"
        />
        {streaming ? (
          <Button type="button" variant="secondary" onClick={() => abortRef.current?.abort()}>
            إيقاف
          </Button>
        ) : (
          <Button type="submit" disabled={!input.trim()}>
            إرسال
          </Button>
        )}
      </form>
    </main>
  );
}
