"use client";

import { useState } from "react";
import { useProgress } from "@/lib/progress";
import { Sparkles, X, Send, Settings as SettingsIcon } from "lucide-react";
import Link from "next/link";

interface Props {
  lessonTitle: string;
  lessonBody: string;
  onClose: () => void;
}

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export function TutorPanel({ lessonTitle, lessonBody, onClose }: Props) {
  const tutorEnabled = useProgress((s) => s.tutorEnabled);
  const apiKey = useProgress((s) => s.apiKey);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    if (!input.trim() || loading) return;
    if (!tutorEnabled || !apiKey) {
      setError("Enable the tutor and add your API key in Settings.");
      return;
    }
    const userMsg: Msg = { role: "user", content: input.trim() };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey,
          lessonTitle,
          lessonBody: lessonBody.slice(0, 4000),
          messages: [...messages, userMsg],
        }),
      });
      if (!resp.ok) {
        const t = await resp.text();
        throw new Error(t || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (e: any) {
      setError(e.message ?? "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="absolute right-0 top-0 bottom-0 w-full sm:w-[380px] z-20 border-l border-cyber-blue/30 bg-bg-surface flex flex-col">
      <div className="flex items-center justify-between border-b border-border bg-bg-elevated px-3 py-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyber-blue" />
          <span className="text-sm font-medium">AI Tutor</span>
        </div>
        <button onClick={onClose} className="text-ink-muted hover:text-ink">
          <X className="h-4 w-4" />
        </button>
      </div>
      {!tutorEnabled || !apiKey ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <p className="text-sm text-ink-muted mb-3">
              The tutor is opt-in. Enable it and add your Anthropic API key in Settings to ask
              questions scoped to the current lesson.
            </p>
            <Link
              href="/settings"
              className="inline-flex items-center gap-1 rounded border border-cyber-blue/40 bg-cyber-blue/10 px-3 py-1.5 text-sm text-cyber-blue hover:bg-cyber-blue/20"
            >
              <SettingsIcon className="h-3.5 w-3.5" /> Open Settings
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 text-sm">
            {messages.length === 0 && (
              <div className="text-xs text-ink-muted text-center py-4">
                Ask a question scoped to <span className="text-cyber-blue">{lessonTitle}</span>.
                The tutor will hint, not solve.
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={
                  m.role === "user"
                    ? "ml-6 rounded border border-cyber-blue/30 bg-cyber-blue/10 p-2.5 text-ink"
                    : "mr-6 rounded border border-border bg-bg-base p-2.5 text-ink-muted"
                }
              >
                <div className="text-[10px] uppercase tracking-ops mb-1 opacity-60">
                  {m.role === "user" ? "You" : "Tutor"}
                </div>
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            ))}
            {loading && <div className="text-xs text-ink-muted">Thinking…</div>}
            {error && <div className="text-xs text-cyber-red">{error}</div>}
          </div>
          <div className="border-t border-border p-2 flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Ask a question…"
              className="flex-1 rounded border border-border bg-bg-base px-2 py-1.5 text-sm text-ink resize-none h-12 outline-none focus:border-cyber-blue/50"
            />
            <button
              onClick={send}
              disabled={loading}
              className="self-stretch flex items-center justify-center rounded border border-cyber-blue/40 bg-cyber-blue/10 px-3 text-cyber-blue hover:bg-cyber-blue/20"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
