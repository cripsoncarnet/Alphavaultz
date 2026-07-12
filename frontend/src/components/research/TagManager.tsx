"use client";

import { useState } from "react";
import { useResearchStore } from "@/stores/researchStore";

export function TagManager({ tokenId }: { tokenId: string }) {
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const addTag = useResearchStore((s) => s.addTag);
  const removeTag = useResearchStore((s) => s.removeTag);
  const [newTag, setNewTag] = useState("");

  const presets = [
    "DeFi", "Layer1", "Layer2", "NFT", "GameFi", "AI",
    "Privacy", "Stablecoin", "Meme", "Infrastructure",
    "RWA", "Liquid Staking", "ZK",
  ];

  const handleAdd = () => {
    const tag = newTag.trim();
    if (!tag) return;
    addTag(tokenId, tag);
    setNewTag("");
  };

  return (
    <div className="card">
      <div style={{ marginBottom: "1rem" }}>
        <h3
          className="font-display"
          style={{ fontSize: "1rem", color: "var(--gray-100)" }}
        >
          Tags
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
          🔒 Private - categorize your research
        </p>
      </div>

      {/* Active tags */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.375rem",
          marginBottom: "1rem",
          minHeight: "32px",
        }}
      >
        {(!research?.tags || research.tags.length === 0) && (
          <span style={{ color: "var(--gray-500)", fontSize: "0.875rem", fontStyle: "italic" }}>
            No tags yet
          </span>
        )}
        {research?.tags.map((tag) => (
          <span
            key={tag}
            className="badge badge-green"
            style={{
              cursor: "pointer",
              transition: "all 0.2s",
            }}
            onClick={() => removeTag(tokenId, tag)}
            title="Click to remove"
          >
            {tag} ✗
          </span>
        ))}
      </div>

      {/* Add custom tag */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <input
          className="input"
          type="text"
          placeholder="Custom tag..."
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          style={{ flex: 1 }}
        />
        <button
          className="btn btn-primary"
          onClick={handleAdd}
          style={{ fontSize: "0.8rem", padding: "0.5rem 0.75rem" }}
        >
          Add
        </button>
      </div>

      {/* Preset tags */}
      <div>
        <p className="data-label" style={{ marginBottom: "0.5rem" }}>
          Quick Add
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
          {presets
            .filter((p) => !research?.tags.includes(p))
            .map((preset) => (
              <button
                key={preset}
                className="badge badge-gray"
                style={{
                  cursor: "pointer",
                  transition: "all 0.2s",
                  border: "1px solid var(--gray-700)",
                }}
                onClick={() => addTag(tokenId, preset)}
              >
                + {preset}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
