"use client";

import { HistoryItem } from "../../app/lib/types";
import { Clock, Trash2, X } from "lucide-react";

interface Props {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function HistorySidebar({
  history,
  onSelect,
  onDelete,
  onClearAll,
  isOpen,
  onClose,
}: Props) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        style={{
          background: "var(--bg-card)",
          borderLeft: "1px solid var(--border)",
          color: "var(--text-primary)",
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="fixed right-0 top-0 bottom-0 z-30 w-80 flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div
          style={{ borderBottom: "1px solid var(--border)" }}
          className="flex items-center justify-between px-5 py-4"
        >
          <div className="flex items-center gap-2">
            <Clock size={16} style={{ color: "var(--accent)" }} />
            <span className="font-semibold text-sm" style={{ fontFamily: "var(--font-display)" }}>
              History
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full"
              style={{
                background: "var(--accent-light)",
                color: "var(--accent)",
                fontWeight: 600,
              }}
            >
              {history.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {history.length > 0 && (
              <button
                onClick={onClearAll}
                className="text-xs px-2 py-1 rounded-lg transition-colors"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "#e05252")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--text-muted)")
                }
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "var(--bg-muted)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto py-3">
          {history.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center h-full text-center px-6 gap-3"
              style={{ color: "var(--text-muted)" }}
            >
              <Clock size={32} strokeWidth={1.5} />
              <p className="text-sm">Your expansion history will appear here.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1 px-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="group flex items-start gap-2 p-3 rounded-xl cursor-pointer transition-all"
                  style={{ borderRadius: 12 }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--bg-muted)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                  onClick={() => { onSelect(item); onClose(); }}
                >
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {item.prompt}
                    </p>
                    <p
                      className="text-xs mt-0.5 truncate"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {new Date(item.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg transition-all flex-shrink-0"
                    style={{ color: "var(--text-muted)" }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = "#e05252";
                      e.currentTarget.style.background = "rgba(224,82,82,0.1)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = "var(--text-muted)";
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
