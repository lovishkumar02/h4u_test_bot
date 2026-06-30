"use client";

import { useState, useRef, useEffect } from "react";

type Role = "user" | "assistant";
interface Message {
  role: Role;
  content: string;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi, I'm here with you. This is a safe space — no judgment, no rush. What's on your mind today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: `${data.error ?? "Something went wrong. Let's try again in a moment."}` },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I lost connection for a second. Could you send that again?" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="flex h-screen flex-col bg-cream">
      {/* Header — recreates the Hug4Yourself wordmark */}
      <header className="relative border-b border-clay/15 bg-cream px-6 pt-6 pb-5 sm:px-10">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Hug<span className="text-terracotta">4</span>Yourself
          </h1>

          <div className="mt-2 flex items-center gap-3">
            <span className="h-px w-8 bg-clay/40" />
            <p className="font-display text-sm font-semibold tracking-wide text-clay">
              <span className="text-clay">Mind.</span>{" "}
              <span className="text-terracotta">Heal.</span>{" "}
              <span className="text-peach">Grow.</span>
            </p>
            <span className="h-px w-8 bg-clay/40" />
          </div>

          <p className="mt-1.5 text-xs text-navy/60">
            <span className="text-heart">♥</span> A safe space for every mind{" "}
            <span className="text-heart">♥</span>
          </p>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "assistant" && (
                <span className="mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-terracotta/15 text-sm">
                  ♥
                </span>
              )}
              <div
                className={`max-w-[78%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  m.role === "user"
                    ? "rounded-br-md bg-navy text-cream"
                    : "rounded-bl-md border border-peach/40 bg-white text-navy"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-end gap-2 justify-start">
              <span className="mb-1 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-terracotta/15 text-sm">
                ♥
              </span>
              <div className="flex items-center gap-1 rounded-3xl rounded-bl-md border border-peach/40 bg-white px-4 py-3">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-terracotta" />
                <span
                  className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-terracotta"
                  style={{ animationDelay: "0.2s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-terracotta"
                  style={{ animationDelay: "0.4s" }}
                />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input — the "hands cupping" bar */}
      <div className="border-t border-clay/15 bg-cream px-4 py-4 sm:px-8">
        <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-3xl border border-peach/50 bg-white p-2 shadow-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Share what you're feeling…"
            className="flex-1 resize-none bg-transparent px-3 py-2 text-sm text-navy placeholder:text-navy/40 focus:outline-none"
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="rounded-full bg-terracotta px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-clay disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send
          </button>
        </div>
        <p className="mx-auto mt-2.5 max-w-2xl text-center text-xs text-navy/40">
          Hug4Yourself offers supportive conversation, not licensed therapy. In a crisis, please
          reach a local emergency line or mental health professional.
        </p>
      </div>
    </main>
  );
}
