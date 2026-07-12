"use client";

import { useState } from "react";
import { useResearchStore } from "@/stores/researchStore";
import type { RiskLevel } from "@/types/research";

export function RiskAssessment({ tokenId }: { tokenId: string }) {
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const setRiskLevel = useResearchStore((s) => s.setRiskLevel);
  const setRiskNotes = useResearchStore((s) => s.setRiskNotes);
  const [localNotes, setLocalNotes] = useState(research?.riskNotes ?? "");

  const levels: { value: RiskLevel; label: string; color: string; icon: string }[] = [
    { value: "low", label: "Low", color: "var(--accent-green)", icon: "◉" },
    { value: "medium", label: "Medium", color: "var(--accent-gold)", icon: "◎" },
    { value: "high", label: "High", color: "var(--accent-pink)", icon: "◈" },
    { value: "extreme", label: "Extreme", color: "var(--accent-red)", icon: "✗" },
  ];

  const current = research?.riskLevel ?? "medium";

  return (
    <div className="card">
      <div style={{ marginBottom: "1rem" }}>
        <h3
          className="font-display"
          style={{ fontSize: "1rem", color: "var(--gray-100)" }}
        >
          Risk Assessment
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
          🔒 Private - your risk analysis
        </p>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        {levels.map((level) => (
          <button
            key={level.value}
            onClick={() => setRiskLevel(tokenId, level.value)}
            style={{
              flex: 1,
              padding: "0.625rem",
              background:
                current === level.value
                  ? `${level.color}15`
                  : "var(--bg-surface)",
              border: `1px solid ${current === level.value ? level.color : "var(--gray-700)"}`,
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              textAlign: "center",
            }}
          >
            <span style={{ color: level.color, marginRight: "0.375rem" }}>
              {level.icon}
            </span>
            <span
              style={{
                fontSize: "0.8rem",
                color: current === level.value ? level.color : "var(--gray-500)",
                fontWeight: current === level.value ? 600 : 400,
              }}
            >
              {level.label}
            </span>
          </button>
        ))}
      </div>

      <textarea
        className="input"
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value)}
        onBlur={() => setRiskNotes(tokenId, localNotes)}
        placeholder="Note key risk factors: liquidity, team, smart contract audit status, regulatory concerns..."
        style={{ minHeight: "100px", fontSize: "0.875rem" }}
      />
    </div>
  );
}
