"use client";

import { WalletSection } from "@/components/settings/WalletSection";
import { RitualConfig } from "@/components/settings/RitualConfig";

export default function SettingsPage() {
  return (
    <div
      style={{ maxWidth: "900px", margin: "0 auto", padding: "2rem 1.5rem" }}
    >
      <div style={{ marginBottom: "2rem" }}>
        <h1
          className="font-display"
          style={{
            fontSize: "clamp(1.75rem, 3vw, 2.5rem)",
            color: "var(--gray-100)",
            letterSpacing: "-0.01em",
          }}
        >
          Settings
        </h1>
        <p
          style={{
            color: "var(--gray-500)",
            fontSize: "0.875rem",
            marginTop: "0.25rem",
          }}
        >
          Manage your Ritual Chain connection and research data
        </p>
      </div>

      <div className="divider" style={{ marginBottom: "2rem" }} />

      <div
        style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
      >
        <WalletSection />
        <RitualConfig />
      </div>
    </div>
  );
}
