"use client";

import { useResearchStore } from "@/stores/researchStore";
import type { ConvictionLevel } from "@/types/research";

export function ConvictionSelector({ tokenId }: { tokenId: string }) {
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const setConviction = useResearchStore((s) => s.setConviction);

  const levels: { value: ConvictionLevel; label: string; color: string }[] = [
    { value: 1, label: "Very Low", color: "var(--accent-red)" },
    { value: 2, label: "Low", color: "var(--accent-gold)" },
    { value: 3, label: "Medium", color: "var(--gray-400)" },
    { value: 4, label: "High", color: "var(--accent-lime)" },
    { value: 5, label: "Very High", color: "var(--accent-green)" },
  ];

  const current = research?.conviction ?? 3;

  return (
    <div className="card">
      <div style={{ marginBottom: "1rem" }}>
        <h3
          className="font-display"
          style={{ fontSize: "1rem", color: "var(--gray-100)" }}
        >
          Conviction Level
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
          🔒 Private - your investment confidence
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: "0.5rem" }}>
        {levels.map((level) => (
          <button
            key={level.value}
            onClick={() => setConviction(tokenId, level.value)}
            style={{
              padding: "0.75rem 0.25rem",
              background:
                current === level.value
                  ? `${level.color}15`
                  : "var(--bg-surface)",
              border: `1px solid ${current === level.value ? level.color : "var(--gray-700)"}`,
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.375rem",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "2px",
                justifyContent: "center",
                flexWrap: "wrap",
                color: current === level.value ? level.color : "var(--gray-500)",
                minHeight: "1rem"
              }}
            >
              {Array.from({ length: level.value }).map((_, i) => (
                <span key={i} style={{ fontSize: "0.9rem", lineHeight: 1 }}>
                  ◈
                </span>
              ))}
            </div>
            <div
              style={{
                fontSize: "0.65rem",
                color: current === level.value ? level.color : "var(--gray-500)",
                fontWeight: current === level.value ? 600 : 400,
                textAlign: "center",
                lineHeight: 1.2
              }}
            >
              {level.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
