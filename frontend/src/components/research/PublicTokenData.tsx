"use client";

import type { TokenPublicData } from "@/types/research";
import { useAccount } from "wagmi";
import { useRitualWallet } from "@/hooks/useRitualWallet";

interface Props {
  data: TokenPublicData | null;
  loading: boolean;
  error: string | null;
  onFetch: () => void;
  hasExecutor: boolean;
  txHash?: `0x${string}` | null;
}

function formatNum(n?: number): string {
  if (n == null) return "-";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(2)}K`;
  return `$${n.toFixed(2)}`;
}

function formatPrice(n?: number): string {
  if (n == null) return "-";
  if (n < 0.01) return `$${n.toFixed(6)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  return `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PublicTokenData({ data, loading, error, onFetch, hasExecutor, txHash }: Props) {
  const { chain, isConnected } = useAccount();
  const { balanceFormatted } = useRitualWallet();
  return (
    <div className="card" style={{ position: "relative", overflow: "hidden" }}>
      {/* TEE Badge & Proof */}
      <div
        style={{
          position: "absolute",
          top: "1rem",
          right: "1rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "0.5rem"
        }}
      >
        <span className="badge badge-green" style={{ fontSize: "0.7rem" }}>
          ⇄ TEE Verified Data
        </span>
        {txHash && data && (
          <a
            href={`https://explorer.ritualfoundation.org/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: "0.7rem",
              color: "var(--accent-green)",
              textDecoration: "underline",
              display: "flex",
              alignItems: "center",
              gap: "0.25rem"
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            On-Chain Proof
          </a>
        )}
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <h3
          className="font-display"
          style={{
            fontSize: "1.125rem",
            color: "var(--gray-100)",
            marginBottom: "0.25rem",
          }}
        >
          Public Market Data
        </h3>
        <p style={{ fontSize: "0.75rem", color: "var(--gray-500)" }}>
          Fetched via Ritual HTTP precompile (0x0801) with TEE attestation
        </p>
      </div>

      {!data && !loading && (
        <div style={{ textAlign: "center", padding: "2rem 0" }}>
          <p style={{ color: "var(--gray-400)", marginBottom: "1rem", fontSize: "0.875rem" }} suppressHydrationWarning>
            {!hasExecutor && isConnected && chain?.id !== 1979
              ? "⚠️ Wrong network - switch MetaMask to Ritual Chain (ID 1979)"
              : !hasExecutor && isConnected
              ? "No TEE executors found on Ritual Chain - network may have no active HTTP executors"
              : !hasExecutor
              ? "Connect wallet to Ritual Chain first"
              : "Click below to fetch verified market data from CoinGecko via TEE"}
          </p>

          {isConnected && hasExecutor && (
            <div style={{ marginBottom: "1.5rem", fontSize: "0.85rem", color: "var(--gray-400)" }}>
              RitualWallet Deposit: <span style={{ color: "var(--accent-green)", fontWeight: 600 }}>{balanceFormatted || "0"} RITUAL</span>
              <div style={{ fontSize: "0.75rem", opacity: 0.7, marginTop: "0.25rem" }}>
                (Minimum ~0.005 RITUAL required for HTTP fees)
              </div>
            </div>
          )}

          <button
            className="btn btn-primary"
            onClick={onFetch}
            disabled={loading || !hasExecutor}
            style={{ opacity: !hasExecutor ? 0.5 : 1 }}
          >
            ⇄ Fetch via TEE
          </button>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "2rem 0" }}>
          <div className="animate-pulse-green" style={{ marginBottom: "0.75rem" }}>
            <span style={{ color: "var(--accent-green)", fontSize: "1.5rem" }}>⟳</span>
          </div>
          <p style={{ color: "var(--accent-green)", fontSize: "0.875rem" }}>
            Processing via TEE executor...
          </p>
          <p style={{ color: "var(--gray-500)", fontSize: "0.75rem", marginTop: "0.25rem" }}>
            HTTP request executing inside secure enclave
          </p>
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "1rem",
            background: "rgba(239,68,68,0.08)",
            borderRadius: "8px",
            border: "1px solid rgba(239,68,68,0.2)",
            marginBottom: "1rem",
          }}
        >
          <p style={{ color: "var(--accent-red)", fontSize: "0.875rem" }}>
            ✗ {error}
          </p>
          <button
            className="btn btn-ghost"
            onClick={onFetch}
            style={{ marginTop: "0.75rem", fontSize: "0.75rem" }}
          >
            Retry
          </button>
        </div>
      )}

      {data && (
        <div>
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1.5rem",
            }}
          >
            {data.image && (
              <img
                src={data.image}
                alt={data.name}
                style={{ width: "40px", height: "40px", borderRadius: "50%" }}
              />
            )}
            <div>
              <h4 style={{ color: "var(--gray-100)", fontSize: "1.125rem", fontWeight: 600 }}>
                {data.name}
              </h4>
              <span
                className="font-mono"
                style={{ color: "var(--gray-500)", fontSize: "0.75rem", textTransform: "uppercase" }}
              >
                {data.symbol}
                {data.market_cap_rank && (
                  <span style={{ marginLeft: "0.5rem", color: "var(--gray-600)" }}>
                    #{data.market_cap_rank}
                  </span>
                )}
              </span>
            </div>
          </div>

          {/* Price */}
          <div style={{ marginBottom: "1.5rem" }}>
            <span
              className="font-mono"
              style={{
                fontSize: "2rem",
                fontWeight: 600,
                color: "var(--accent-lime)",
              }}
            >
              {formatPrice(data.current_price)}
            </span>
            {data.price_change_percentage_24h != null && (
              <span
                className="font-mono"
                style={{
                  marginLeft: "0.75rem",
                  fontSize: "0.875rem",
                  color:
                    data.price_change_percentage_24h >= 0
                      ? "var(--accent-green)"
                      : "var(--accent-red)",
                }}
              >
                {data.price_change_percentage_24h >= 0 ? "▲" : "▼"}{" "}
                {Math.abs(data.price_change_percentage_24h).toFixed(2)}%
              </span>
            )}
          </div>

          {/* Stats Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "1rem",
            }}
          >
            {[
              { label: "Market Cap", value: formatNum(data.market_cap) },
              { label: "24H Volume", value: formatNum(data.total_volume) },
              { label: "24H High", value: formatPrice(data.high_24h) },
              { label: "24H Low", value: formatPrice(data.low_24h) },
              { label: "All-Time High", value: formatPrice(data.ath) },
              { label: "All-Time Low", value: formatPrice(data.atl) },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="data-label">{stat.label}</p>
                <p className="data-value" style={{ marginTop: "0.25rem" }}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "1rem" }}>
            <button
              className="btn btn-ghost"
              onClick={onFetch}
              disabled={loading}
              style={{ fontSize: "0.75rem" }}
            >
              ⟳ Refresh
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
