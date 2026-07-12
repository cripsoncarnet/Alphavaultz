"use client";

import { useState } from "react";
import { useResearchStore } from "@/stores/researchStore";

export function NotesEditor({ tokenId }: { tokenId: string }) {
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const updateNotes = useResearchStore((s) => s.updateNotes);
  const [localNotes, setLocalNotes] = useState(research?.notes ?? "");
  const [saved, setSaved] = useState(true);

  const handleSave = () => {
    updateNotes(tokenId, localNotes);
    setSaved(true);
    setTimeout(() => setSaved(true), 2000);
  };

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}
      >
        <div>
          <h3
            className="font-display"
            style={{ fontSize: "1rem", color: "var(--gray-100)" }}
          >
            Research Notes
          </h3>
          <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
            🔒 Your research remains encrypted, private, and under your control
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {!saved && (
            <span style={{ fontSize: "0.75rem", color: "var(--accent-gold)" }}>
              Unsaved changes
            </span>
          )}
          <button
            className="btn btn-primary"
            onClick={handleSave}
            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
          >
            Save
          </button>
        </div>
      </div>
      <textarea
        className="input"
        value={localNotes}
        onChange={(e) => {
          setLocalNotes(e.target.value);
          setSaved(false);
        }}
        placeholder="Write your investment thesis, key findings, or any research notes here..."
        style={{
          minHeight: "200px",
          fontFamily: "var(--font-body)",
          lineHeight: 1.75,
        }}
      />
    </div>
  );
}
