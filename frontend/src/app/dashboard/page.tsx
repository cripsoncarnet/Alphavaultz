"use client";

import { ResearchGrid } from "@/components/dashboard/ResearchGrid";
import { RecentActivity } from "@/components/dashboard/RecentActivity";

export default function DashboardPage() {
  return (
    <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "2rem 1.5rem" }}>
      {/* Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1
          className="font-display"
          style={{
            fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
            color: "var(--gray-100)",
            letterSpacing: "-0.01em",
          }}
        >
          🔒 Personal Research Vault
        </h1>
        <p style={{ color: "var(--gray-500)", fontSize: "0.875rem", marginTop: "0.25rem" }}>
          Track notes, targets, conviction, and risk assessments in an encrypted workspace under your control.
        </p>
      </div>

      <div className="divider" style={{ marginBottom: "2rem" }} />

      {/* Two-column layout */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        <div>
          <h2
            style={{
              fontSize: "1rem",
              color: "var(--gray-300)",
              fontWeight: 600,
              marginBottom: "1rem",
            }}
          >
            Research Portfolio
          </h2>
          <ResearchGrid />
        </div>

        <div>
          <RecentActivity />
        </div>
      </div>
    </div>
  );
}
