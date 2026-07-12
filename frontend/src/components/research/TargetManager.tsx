"use client";

import { useState } from "react";
import { useResearchStore } from "@/stores/researchStore";

interface Props {
  tokenId: string;
  type: "buy" | "sell";
}

export function TargetManager({ tokenId, type }: Props) {
  const research = useResearchStore((s) => s.getResearch(tokenId));
  const addBuyTarget = useResearchStore((s) => s.addBuyTarget);
  const removeBuyTarget = useResearchStore((s) => s.removeBuyTarget);
  const addSellTarget = useResearchStore((s) => s.addSellTarget);
  const removeSellTarget = useResearchStore((s) => s.removeSellTarget);

  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");

  const targets = type === "buy" ? research?.buyTargets : research?.sellTargets;
  const isBuy = type === "buy";

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/,/g, "");
    raw = raw.replace(/[^0-9.]/g, "");
    
    const parts = raw.split(".");
    if (parts.length > 2) {
      raw = parts[0] + "." + parts.slice(1).join("");
    }

    const p = raw.split(".");
    let intPart = p[0];
    if (intPart) {
      try {
        intPart = BigInt(intPart).toLocaleString();
      } catch {
        // Fallback for massive numbers just in case
      }
    }
    
    if (p.length > 1) {
      setPrice(intPart + "." + p[1]);
    } else {
      setPrice(intPart);
    }
  };

  const handleAdd = () => {
    const p = parseFloat(price.replace(/,/g, ""));
    if (isNaN(p) || p <= 0) return;
    if (isBuy) addBuyTarget(tokenId, p, note);
    else addSellTarget(tokenId, p, note);
    setPrice("");
    setNote("");
  };

  const handleRemove = (targetId: string) => {
    if (isBuy) removeBuyTarget(tokenId, targetId);
    else removeSellTarget(tokenId, targetId);
  };

  return (
    <div className="card">
      <div style={{ marginBottom: "1rem" }}>
        <h3
          className="font-display"
          style={{
            fontSize: "1rem",
            color: isBuy ? "var(--accent-green)" : "var(--accent-pink)",
          }}
        >
          {isBuy ? "▼ Buy Targets" : "▲ Sell Targets"}
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)", marginTop: "0.125rem" }}>
          🔒 Private - never exposed on-chain
        </p>
      </div>

      {/* Add form */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "1rem",
          flexWrap: "wrap",
        }}
      >
        <input
          className="input"
          type="text"
          placeholder="Price ($)"
          value={price}
          onChange={handlePriceChange}
          style={{ flex: "0 0 120px" }}
        />
        <input
          className="input"
          type="text"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          style={{ flex: 1, minWidth: "150px" }}
        />
        <button
          className={`btn ${isBuy ? "btn-primary" : "btn-secondary"}`}
          onClick={handleAdd}
          style={{ padding: "0.5rem 1rem", fontSize: "0.8rem" }}
        >
          Add
        </button>
      </div>

      {/* Target list */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {(!targets || targets.length === 0) && (
          <p style={{ color: "var(--gray-500)", fontSize: "0.875rem", fontStyle: "italic" }}>
            No {type} targets set
          </p>
        )}
        {targets?.map((target) => (
          <div
            key={target.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.625rem 0.875rem",
              background: "var(--bg-surface)",
              borderRadius: "8px",
              border: `1px solid ${isBuy ? "rgba(25,209,132,0.15)" : "rgba(255,29,206,0.15)"}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span
                className="font-mono"
                style={{
                  color: isBuy ? "var(--accent-green)" : "var(--accent-pink)",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                }}
              >
                ${target.price.toLocaleString()}
              </span>
              {target.note && (
                <span style={{ color: "var(--gray-400)", fontSize: "0.8rem" }}>
                  {target.note}
                </span>
              )}
            </div>
            <button
              onClick={() => handleRemove(target.id)}
              style={{
                background: "none",
                border: "none",
                color: "var(--gray-500)",
                cursor: "pointer",
                fontSize: "1rem",
                padding: "0.25rem",
              }}
            >
              ✗
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
