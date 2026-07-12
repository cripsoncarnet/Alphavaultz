"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useResearchStore } from "@/stores/researchStore";
import { useTokenData } from "@/hooks/useTokenData";
import { useSenderLock } from "@/hooks/useSenderLock";

export function ResearchGrid() {
  const router = useRouter();
  const research = useResearchStore((s) => s.research);
  const allResearch = useMemo(
    () => Object.values(research).sort((a, b) => b.updatedAt - a.updatedAt),
    [research]
  );

  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  const [liveHashes, setLiveHashes] = useState<Record<string, string>>({});
  const [loadingPrices, setLoadingPrices] = useState<Record<string, boolean>>({});

  const { fetchTokenData } = useTokenData();
  const { isLocked } = useSenderLock();

  const fetchPriceTEE = async (tokenId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isLocked) {
      alert("Wallet is currently locked by a pending TEE job. Please wait.");
      return;
    }
    
    setLoadingPrices(prev => ({ ...prev, [tokenId]: true }));
    try {
      const { data, hash, error } = await fetchTokenData(tokenId);
      if (error) {
        alert(error);
      } else if (data && data.current_price) {
        setLivePrices(prev => ({ ...prev, [tokenId]: data.current_price as number }));
        if (hash) {
          setLiveHashes(prev => ({ ...prev, [tokenId]: hash }));
        }
      }
    } catch (err) {
      console.error("TEE Fetch failed:", err);
    } finally {
      setLoadingPrices(prev => ({ ...prev, [tokenId]: false }));
    }
  };

  const riskColor: Record<string, string> = {
    low: "var(--accent-green)",
    medium: "var(--accent-gold)",
    high: "var(--accent-pink)",
    extreme: "var(--accent-red)",
  };

  const convictionLabel: Record<number, string> = {
    1: "Very Low",
    2: "Low",
    3: "Medium",
    4: "High",
    5: "Very High",
  };

  if (allResearch.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "4rem 2rem",
        }}
      >
        <p
          style={{
            color: "var(--accent-green)",
            fontSize: "3rem",
            marginBottom: "1rem",
          }}
        >
          ◈
        </p>
        <h3
          className="font-display"
          style={{
            color: "var(--gray-300)",
            fontSize: "1.25rem",
            marginBottom: "0.5rem",
          }}
        >
          No Research Yet
        </h3>
        <p style={{ color: "var(--gray-500)", marginBottom: "1.5rem" }}>
          Search for a token on the home page to begin your private research.
        </p>
        <Link href="/" className="btn btn-primary">
          Start Researching
        </Link>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
        gap: "1rem",
      }}
    >
      {allResearch.map((r) => (
        <div
          key={r.tokenId}
          onClick={() => router.push(`/research/${r.tokenId}`)}
          className="card card-hover"
          style={{ cursor: "pointer", display: "block", transition: "all 0.3s" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              marginBottom: "1rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              {r.tokenImage && (
                <img
                  src={r.tokenImage}
                  alt={r.tokenName}
                  style={{ width: "32px", height: "32px", borderRadius: "50%" }}
                />
              )}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <h4
                    style={{
                      color: "var(--gray-100)",
                      fontSize: "1rem",
                      fontWeight: 600,
                    }}
                  >
                    {r.tokenName}
                  </h4>
                </div>
                
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span
                    className="font-mono"
                    style={{
                      color: "var(--gray-500)",
                      fontSize: "0.75rem",
                      textTransform: "uppercase",
                    }}
                  >
                    {r.tokenSymbol}
                  </span>
                  <span style={{ color: "var(--gray-600)" }}>•</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                    <span style={{ fontSize: "0.85rem", color: "var(--accent-green)", fontWeight: 600 }}>
                      {loadingPrices[r.tokenId] 
                        ? "Verifying via TEE..." 
                        : livePrices[r.tokenId] 
                          ? `$${livePrices[r.tokenId].toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}` 
                          : "—"}
                    </span>
                    <button 
                      onClick={(e) => fetchPriceTEE(r.tokenId, e)}
                      style={{ 
                        background: "var(--bg-surface)", 
                        border: "1px solid var(--gray-700)", 
                        borderRadius: "4px",
                        color: "var(--accent-green)", 
                        cursor: loadingPrices[r.tokenId] || isLocked ? "not-allowed" : "pointer", 
                        fontSize: "0.7rem", 
                        padding: "0.125rem 0.375rem", 
                        display: "flex", 
                        alignItems: "center",
                        marginLeft: "0.25rem",
                        opacity: loadingPrices[r.tokenId] || isLocked ? 0.5 : 1
                      }}
                      title="Fetch verified price via Ritual TEE"
                      disabled={loadingPrices[r.tokenId] || isLocked}
                    >
                      ⇄ Fetch TEE
                    </button>
                    {liveHashes[r.tokenId] && (
                      <a 
                        href={`https://explorer.ritualfoundation.org/tx/${liveHashes[r.tokenId]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: "var(--gray-400)", fontSize: "0.85rem", textDecoration: "none", marginLeft: "0.25rem", display: "flex", alignItems: "center" }}
                        title="View TEE verification on Ritual Explorer"
                      >
                        ↗
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <span
              className="badge"
              style={{
                background: `${riskColor[r.riskLevel]}15`,
                color: riskColor[r.riskLevel],
                border: `1px solid ${riskColor[r.riskLevel]}30`,
                fontSize: "0.7rem",
              }}
            >
              {r.riskLevel.toUpperCase()} RISK
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <div>
              <p className="data-label">Conviction</p>
              <p className="data-value" style={{ marginTop: "0.25rem" }}>
                {"◈".repeat(r.conviction)}{" "}
                <span style={{ color: "var(--gray-500)", fontSize: "0.75rem" }}>
                  {convictionLabel[r.conviction]}
                </span>
              </p>
            </div>
            <div>
              <p className="data-label">Targets</p>
              <div style={{ marginTop: "0.25rem", display: "flex", flexDirection: "column", gap: "0.125rem" }}>
                <span
                  style={{
                    color: "var(--accent-green)",
                    fontSize: "0.8rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "block",
                  }}
                >
                  Buy:{" "}
                  {r.buyTargets.length > 0
                    ? r.buyTargets.map((t) => "$" + t.price.toLocaleString()).join(", ")
                    : "None"}
                </span>
                <span
                  style={{
                    color: "var(--accent-pink)",
                    fontSize: "0.8rem",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "block",
                  }}
                >
                  Sell:{" "}
                  {r.sellTargets.length > 0
                    ? r.sellTargets.map((t) => "$" + t.price.toLocaleString()).join(", ")
                    : "None"}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {r.tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.25rem" }}>
              {r.tags.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="badge badge-gray"
                  style={{ fontSize: "0.65rem" }}
                >
                  {tag}
                </span>
              ))}
              {r.tags.length > 4 && (
                <span
                  className="badge badge-gray"
                  style={{ fontSize: "0.65rem" }}
                >
                  +{r.tags.length - 4}
                </span>
              )}
            </div>
          )}

          <div
            className="font-mono"
            style={{
              fontSize: "0.7rem",
              color: "var(--gray-600)",
              marginTop: "0.75rem",
            }}
          >
            Updated {new Date(r.updatedAt).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
}
