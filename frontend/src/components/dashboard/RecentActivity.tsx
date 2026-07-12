"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useResearchStore } from "@/stores/researchStore";

export function RecentActivity() {
  const research = useResearchStore((s) => s.research);

  // Gather all timeline entries across all research, sorted by timestamp
  const allEntries = useMemo(
    () =>
      Object.values(research)
        .flatMap((r) =>
          r.timeline.map((entry) => ({
            ...entry,
            tokenId: r.tokenId,
            tokenName: r.tokenName,
            tokenSymbol: r.tokenSymbol,
          }))
        )
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 10),
    [research]
  );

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
      <h3
        className="font-display"
        style={{
          fontSize: "1rem",
          color: "var(--gray-100)",
          marginBottom: "1rem",
        }}
      >
        Recent Activity
      </h3>

      {allEntries.length === 0 && (
        <p style={{ color: "var(--gray-500)", fontSize: "0.875rem", fontStyle: "italic" }}>
          No activity yet - start researching tokens!
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
        {allEntries.map((entry, i) => (
          <Link
            href={`/research/${entry.tokenId}`}
            key={entry.id}
            style={{
              display: "flex",
              gap: "0.75rem",
              padding: "0.625rem 0",
              borderBottom:
                i < allEntries.length - 1
                  ? "1px solid rgba(55,65,81,0.5)"
                  : "none",
              textDecoration: "none",
              transition: "background 0.2s",
            }}
          >
            <div
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "var(--accent-green)",
                marginTop: "0.5rem",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <span
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--gray-300)",
                    fontWeight: 500,
                  }}
                >
                  {entry.action}
                </span>
                <span
                  className="font-mono"
                  style={{ fontSize: "0.65rem", color: "var(--gray-600)" }}
                >
                  {formatDate(entry.timestamp)}
                </span>
              </div>
              <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
                <span style={{ color: "var(--accent-lime)" }}>
                  {entry.tokenSymbol}
                </span>{" "}
                - {entry.details}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
