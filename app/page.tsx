"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Copy,
  RotateCcw,
  Check,
  Pencil,
  X,
  Sparkles,
  Zap,
} from "lucide-react";
import { Header } from "./components/Header";
import { HistorySidebar } from "./components/HistorySidebar";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { LoadingSkeleton } from "./components/LoadingSkeleton";
import { HistoryItem } from "./lib/types";

const MAX_CHARS = 500;

const EXAMPLE_PROMPTS = [
  "Build a habit tracker app",
  "The water cycle",
  "Why sleep is important",
  "How blockchain works",
  "Starting a morning routine",
];

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [editedResult, setEditedResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const editRef = useRef<HTMLTextAreaElement>(null);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("expando-history");
      if (stored) setHistory(JSON.parse(stored));
    } catch {}
  }, []);

  const saveHistory = (items: HistoryItem[]) => {
    setHistory(items);
    localStorage.setItem("expando-history", JSON.stringify(items));
  };

  const handleExpand = useCallback(async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setResult("");
    setEditedResult("");
    setIsEditing(false);

    try {
      const res = await fetch("/api/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Something went wrong.");
        return;
      }

      setResult(data.result);
      setEditedResult(data.result);

      // Save to history
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        prompt: prompt.trim(),
        expanded: data.result,
        createdAt: Date.now(),
      };
      saveHistory([newItem, ...history].slice(0, 20)); // keep latest 20
      toast.success("Expansion complete!");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading, history]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleExpand();
  };

  const handleCopy = async () => {
    const text = isEditing ? editedResult : result;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setPrompt("");
    setResult("");
    setEditedResult("");
    setIsEditing(false);
    textareaRef.current?.focus();
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setPrompt(item.prompt);
    setResult(item.expanded);
    setEditedResult(item.expanded);
    setIsEditing(false);
  };

  const handleDeleteHistory = (id: string) => {
    saveHistory(history.filter((h) => h.id !== id));
  };

  const displayResult = isEditing ? editedResult : result;
  const charsLeft = MAX_CHARS - prompt.length;
  const isNearLimit = charsLeft <= 50;
  const isOverLimit = charsLeft < 0;

  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh" }}>
      <Header
        historyCount={history.length}
        onHistoryToggle={() => setHistoryOpen((o) => !o)}
      />

      <HistorySidebar
        history={history}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
        onClearAll={() => saveHistory([])}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      <main className="max-w-3xl mx-auto px-4 py-12 pb-24">
        {/* Hero */}
        <div className="text-center mb-12 animate-fade-in">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-6 tracking-wide uppercase"
            style={{
              background: "var(--accent-light)",
              color: "var(--accent)",
              border: "1px solid",
              borderColor: "var(--accent)",
              opacity: 0.9,
            }}
          >
            <Zap size={12} />
            AI-Powered Prompt Expansion
          </div>
          <h1
            className="text-4xl sm:text-5xl font-bold leading-tight mb-4"
            style={{ fontFamily: "var(--font-display)", color: "var(--text-primary)" }}
          >
            Turn short ideas into{" "}
            <span style={{ color: "var(--accent)" }}>rich explanations</span>
          </h1>
          <p
            className="text-lg max-w-xl mx-auto"
            style={{ color: "var(--text-secondary)", lineHeight: 1.65 }}
          >
            Type a brief prompt — Expando transforms it into a detailed,
            structured description in seconds.
          </p>
        </div>

        {/* Input Card */}
        <div
          className="rounded-2xl p-6 mb-6 animate-fade-in"
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            boxShadow:
              "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
            animationDelay: "0.1s",
            opacity: 0,
          }}
        >
          {/* Example prompts */}
          <div className="flex flex-wrap gap-2 mb-4">
            {EXAMPLE_PROMPTS.map((ex) => (
              <button
                key={ex}
                onClick={() => setPrompt(ex)}
                className="text-xs px-3 py-1.5 rounded-full transition-all font-medium"
                style={{
                  background: "var(--bg-muted)",
                  color: "var(--text-secondary)",
                  border: "1px solid var(--border)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--accent)";
                  e.currentTarget.style.color = "var(--accent)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="relative">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value.slice(0, MAX_CHARS + 10))}
              onKeyDown={handleKeyDown}
              placeholder="Enter your short idea or prompt here…"
              rows={3}
              className="w-full resize-none rounded-xl px-4 py-3 text-base transition-all outline-none"
              style={{
                background: "var(--bg-muted)",
                border: `1.5px solid ${isOverLimit ? "#e05252" : "var(--border)"}`,
                color: "var(--text-primary)",
                fontFamily: "var(--font-body)",
                lineHeight: 1.65,
              }}
              onFocus={(e) => {
                if (!isOverLimit)
                  e.currentTarget.style.borderColor = "var(--accent)";
              }}
              onBlur={(e) => {
                if (!isOverLimit)
                  e.currentTarget.style.borderColor = "var(--border)";
              }}
            />
            <div
              className="text-xs mt-1.5 text-right"
              style={{ color: isOverLimit ? "#e05252" : isNearLimit ? "var(--accent)" : "var(--text-muted)" }}
            >
              {prompt.length}/{MAX_CHARS}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between mt-4 gap-3">
            <button
              onClick={handleClear}
              disabled={!prompt && !result}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-30"
              style={{
                background: "var(--bg-muted)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border)",
              }}
              onMouseEnter={(e) => {
                if (!e.currentTarget.disabled) {
                  e.currentTarget.style.borderColor = "var(--accent)";
                  e.currentTarget.style.color = "var(--accent)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              <RotateCcw size={14} />
              Clear
            </button>

            <div className="flex items-center gap-2">
              <p className="text-xs hidden sm:block" style={{ color: "var(--text-muted)" }}>
                ⌘ + Enter to expand
              </p>
              <button
                onClick={handleExpand}
                disabled={!prompt.trim() || isLoading || isOverLimit}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: "var(--accent)",
                  color: "#fff",
                  boxShadow: "0 2px 12px rgba(200,134,10,0.35)",
                }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.disabled) {
                    e.currentTarget.style.background = "var(--accent-hover)";
                    e.currentTarget.style.transform = "translateY(-1px)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 20px rgba(200,134,10,0.45)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--accent)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 2px 12px rgba(200,134,10,0.35)";
                }}
              >
                {isLoading ? (
                  <>
                    <span
                      className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin-slow"
                      style={{ display: "inline-block" }}
                    />
                    Expanding…
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Expand
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Output Card */}
        {(isLoading || result) && (
          <div
            className="rounded-2xl p-6 animate-fade-in"
            style={{
              background: "var(--bg-card)",
              border: "1px solid var(--border)",
              boxShadow:
                "0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)",
            }}
          >
            {/* Output header */}
            <div
              className="flex items-center justify-between mb-5 pb-4"
              style={{ borderBottom: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: isLoading ? "var(--accent)" : "var(--success)" }}
                />
                <span
                  className="text-sm font-semibold"
                  style={{
                    fontFamily: "var(--font-display)",
                    color: "var(--text-primary)",
                  }}
                >
                  {isLoading ? "Generating…" : "Expanded Result"}
                </span>
              </div>

              {!isLoading && result && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setIsEditing((e) => !e);
                      if (!isEditing) setTimeout(() => editRef.current?.focus(), 50);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: "var(--bg-muted)",
                      color: "var(--text-secondary)",
                      border: "1px solid var(--border)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--accent)";
                      e.currentTarget.style.color = "var(--accent)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.color = "var(--text-secondary)";
                    }}
                  >
                    {isEditing ? <X size={13} /> : <Pencil size={13} />}
                    {isEditing ? "Done" : "Edit"}
                  </button>

                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                    style={{
                      background: copied ? "var(--success)" : "var(--bg-muted)",
                      color: copied ? "#fff" : "var(--text-secondary)",
                      border: `1px solid ${copied ? "var(--success)" : "var(--border)"}`,
                    }}
                    onMouseEnter={(e) => {
                      if (!copied) {
                        e.currentTarget.style.borderColor = "var(--accent)";
                        e.currentTarget.style.color = "var(--accent)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!copied) {
                        e.currentTarget.style.borderColor = "var(--border)";
                        e.currentTarget.style.color = "var(--text-secondary)";
                      }
                    }}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              )}
            </div>

            {/* Content */}
            {isLoading ? (
              <LoadingSkeleton />
            ) : isEditing ? (
              <textarea
                ref={editRef}
                value={editedResult}
                onChange={(e) => setEditedResult(e.target.value)}
                rows={18}
                className="w-full resize-y rounded-xl px-4 py-3 text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-muted)",
                  border: "1.5px solid var(--border)",
                  color: "var(--text-primary)",
                  fontFamily: "var(--font-body)",
                  lineHeight: 1.7,
                }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = "var(--accent)")
                }
                onBlur={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border)")
                }
              />
            ) : (
              <div className="animate-fade-in">
                <MarkdownRenderer content={displayResult} />
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !result && (
          <div
            className="text-center py-16 animate-fade-in"
            style={{ color: "var(--text-muted)", animationDelay: "0.2s", opacity: 0 }}
          >
            <Sparkles
              size={40}
              strokeWidth={1.5}
              className="mx-auto mb-4"
              style={{ color: "var(--border)" }}
            />
            <p className="text-sm">Your expanded result will appear here.</p>
          </div>
        )}
      </main>
    </div>
  );
}
