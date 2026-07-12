"use client";

import { useResearchStore } from "@/stores/researchStore";

export function ResearchTimeline({ tokenId }: { tokenId: string }) {
  const research = useResearchStore((s) => s.getResearch(tokenId));

  const entries = research?.timeline
    ? [...research.timeline].sort((a, b) => b.timestamp - a.timestamp)
    : [];

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="card">
      <div style={{ marginBottom: "1rem" }}>
        <h3
          className="font-display"
          style={{ fontSize: "1rem", color: "var(--gray-100)" }}
        >
          Research Timeline
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
          🔒 Private - your activity history
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0",
          maxHeight: "300px",
          overflowY: "auto",
        }}
      >
        {entries.length === 0 && (
          <p
            style={{
              color: "var(--gray-500)",
              fontSize: "0.875rem",
              fontStyle: "italic",
            }}
          >
            No activity yet
          </p>
        )}
        {entries.map((entry, i) => (
          <div
            key={entry.id}
            style={{
              display: "flex",
              gap: "0.75rem",
              padding: "0.75rem 0",
              borderBottom:
                i < entries.length - 1
                  ? "1px solid rgba(55,65,81,0.5)"
                  : "none",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "var(--accent-green)",
                marginTop: "0.375rem",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  gap: "0.5rem",
                }}
              >
                <span
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--gray-300)",
                    fontWeight: 500,
                  }}
                >
                  {entry.action}
                </span>
                <span
                  className="font-mono"
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--gray-600)",
                    flexShrink: 0,
                  }}
                >
                  {formatDate(entry.timestamp)}
                </span>
              </div>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--gray-500)",
                  marginTop: "0.125rem",
                }}
              >
                {entry.details}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
